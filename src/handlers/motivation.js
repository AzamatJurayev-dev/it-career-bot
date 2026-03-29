import { supabase } from '../supabase.js'
import {
    getFailedToLoadMessage,
    getMiniAppOpenLabel,
    getProfileMissingMessage
} from '../messages/common.js'

function buildMiniAppUrl() {
    const base = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const separator = base.includes('?') ? '&' : '?'
    return `${base}${separator}v=${encodeURIComponent(version)}`
}

function getMessage(user) {
    const streakDays = user.streak_days ?? 0
    const totalXp = user.total_xp ?? 0
    const badges = Array.isArray(user.badges) ? user.badges.length : 0

    let note = "Bugun kamida 1 ta vazifa bajaring. Barqarorlik tezlikdan muhim."
    if (streakDays >= 7) note = "Ritm juda yaxshi. Endi yo'l xaritasi va portfolio ustida chuqurroq ishlash vaqti."
    else if (streakDays >= 3) note = "Ketma-ketlik yaxshi ketmoqda. Bugun ham shu ritmni saqlab qolish muhim."
    else if (streakDays >= 1) note = "Boshlanish bor. Endi shu ritmni kundalik odatga aylantirish kerak."

    return `Bugungi motivatsiya holati:\n\nKetma-ketlik: ${streakDays} kun\nXP: ${totalXp}\nNishonlar: ${badges}\n\n${note}`
}

export async function handleMotivation(ctx) {
    const { data: user, error } = await supabase
        .from('users')
        .select('streak_days, total_xp, badges')
        .eq('telegram_id', ctx.from.id)
        .maybeSingle()

    if (error) {
        await ctx.reply(getFailedToLoadMessage("Motivatsiya ma'lumotini", error.message))
        return
    }

    if (!user) {
        await ctx.reply(getProfileMissingMessage())
        return
    }

    await ctx.reply(getMessage(user), {
        reply_markup: {
            inline_keyboard: [[
                { text: getMiniAppOpenLabel(), web_app: { url: buildMiniAppUrl() } }
            ]]
        }
    })
}
