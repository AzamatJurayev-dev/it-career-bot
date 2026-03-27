import { supabase } from '../supabase.js'
import { getRoadmapLines } from '../services/roadmap.js'

function buildMiniAppUrl() {
    const base = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const separator = base.includes('?') ? '&' : '?'
    return `${base}${separator}v=${encodeURIComponent(version)}`
}

export async function handleRoadmap(ctx) {
    const { data: user, error } = await supabase
        .from('users')
        .select('recommended_direction')
        .eq('telegram_id', ctx.from.id)
        .maybeSingle()

    if (error) {
        await ctx.reply(`Roadmapni olishda xato: ${error.message}`)
        return
    }

    if (!user) {
        await ctx.reply("Profil topilmadi. Avval /start ni bosing.")
        return
    }

    if (!user.recommended_direction) {
        await ctx.reply("Yo'nalish hali aniqlanmagan. Avval testni yakunlang: /start")
        return
    }

    const lines = getRoadmapLines(user.recommended_direction)
    await ctx.reply(
        `Siz uchun 4 haftalik roadmap:\n\n${lines.map((line) => `- ${line}`).join('\n')}`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: 'Mini-appni ochish', web_app: { url: buildMiniAppUrl() } }
                ]]
            }
        }
    )
}
