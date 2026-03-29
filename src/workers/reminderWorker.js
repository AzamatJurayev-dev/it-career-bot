import 'dotenv/config'
import { Bot } from 'grammy'
import { supabase } from '../supabase.js'
import { buttonLabels } from '../messages/labels.js'

const bot = new Bot(process.env.BOT_TOKEN)
const CHECK_INTERVAL_MS = Number.parseInt(process.env.REMINDER_CHECK_INTERVAL_MS ?? '60000', 10)
const RUN_ONCE = process.env.REMINDER_RUN_ONCE === 'true'

function getLocalTimeParts(timeZone, date = new Date()) {
    try {
        const formatter = new Intl.DateTimeFormat('en-CA', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            hour12: false
        })

        const parts = formatter.formatToParts(date)
        const map = Object.fromEntries(parts.map((part) => [part.type, part.value]))
        return {
            date: `${map.year}-${map.month}-${map.day}`,
            hour: Number.parseInt(map.hour, 10)
        }
    } catch {
        if (timeZone === 'Asia/Tashkent') {
            const fallback = new Date()
            return {
                date: fallback.toISOString().slice(0, 10),
                hour: Number.parseInt(fallback.toISOString().slice(11, 13), 10)
            }
        }

        return getLocalTimeParts('Asia/Tashkent', date)
    }
}

function buildMiniAppUrl() {
    const baseMiniAppUrl = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const separator = baseMiniAppUrl.includes('?') ? '&' : '?'
    return `${baseMiniAppUrl}${separator}v=${encodeURIComponent(version)}`
}

async function fetchReminderUsers() {
    const { data, error } = await supabase
        .from('reminder_preferences')
        .select('id, user_id, enabled, reminder_hour, timezone, last_sent_date, users!inner(telegram_id, full_name)')
        .eq('enabled', true)

    if (error) {
        if (error.message?.includes("Could not find the table 'public.reminder_preferences'")) {
            console.warn('[ReminderWorker] reminder_preferences table not found. Run DB migrations first.')
            return []
        }

        throw new Error(`Reminder users fetch failed: ${error.message}`)
    }

    return data ?? []
}

async function sendReminder(preference, miniAppUrl) {
    const user = preference.users
    if (!user?.telegram_id) return false

    const text =
        `Salom, ${user.full_name ?? 'dost'}!\n` +
        `Bugungi mini-maqsad: kamida 1 ta darsni tugatamiz.\n` +
        `Streakni saqlab qolish uchun hozir davom eting.`

    await bot.api.sendMessage(user.telegram_id, text, {
        reply_markup: {
            inline_keyboard: [[
                {
                    text: buttonLabels.reminderContinueLesson,
                    web_app: { url: miniAppUrl }
                }
            ]]
        }
    })

    return true
}

async function markAsSent(preferenceId, localDate) {
    const { error } = await supabase
        .from('reminder_preferences')
        .update({
            last_sent_date: localDate,
            last_sent_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        })
        .eq('id', preferenceId)

    if (error) {
        console.error(`[ReminderWorker] markAsSent failed for id=${preferenceId}: ${error.message}`)
    }
}

async function runCycle() {
    let preferences = []

    try {
        preferences = await fetchReminderUsers()
    } catch (err) {
        console.error('[ReminderWorker] Cycle fetch error:', err.message)
        return
    }

    const miniAppUrl = buildMiniAppUrl()
    let sent = 0

    for (const preference of preferences) {
        const zone = preference.timezone || 'Asia/Tashkent'
        const { date: localDate, hour: localHour } = getLocalTimeParts(zone)

        const alreadySentToday = preference.last_sent_date === localDate
        const isReminderHour = localHour === preference.reminder_hour
        if (!isReminderHour || alreadySentToday) continue

        try {
            const ok = await sendReminder(preference, miniAppUrl)
            if (ok) {
                await markAsSent(preference.id, localDate)
                sent += 1
            }
        } catch (err) {
            console.error(`[ReminderWorker] send failed for preference ${preference.id}:`, err.message)
        }
    }

    console.log(`[ReminderWorker] Cycle done. Checked=${preferences.length}, sent=${sent}`)
}

async function main() {
    console.log(`[ReminderWorker] Started. Interval=${CHECK_INTERVAL_MS}ms, runOnce=${RUN_ONCE}`)

    await runCycle()
    if (RUN_ONCE) return

    setInterval(() => {
        runCycle().catch((err) => {
            console.error('[ReminderWorker] Interval cycle failed:', err.message)
        })
    }, CHECK_INTERVAL_MS)
}

main().catch((err) => {
    console.error('[ReminderWorker] Startup error:', err.message)
})
