import { supabase } from '../supabase.js'
import { getPortfolioLines } from '../services/portfolio.js'

function buildMiniAppUrl() {
    const base = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const separator = base.includes('?') ? '&' : '?'
    return `${base}${separator}v=${encodeURIComponent(version)}`
}

export async function handlePortfolio(ctx) {
    const { data: user, error } = await supabase
        .from('users')
        .select('recommended_direction')
        .eq('telegram_id', ctx.from.id)
        .maybeSingle()

    if (error) {
        await ctx.reply(`Portfolio tasklarni olishda xato: ${error.message}`)
        return
    }

    if (!user) {
        await ctx.reply("Profil topilmadi. Avval /start ni bosing.")
        return
    }

    if (!user.recommended_direction) {
        await ctx.reply("Yo'nalish hali aniqlanmagan. Avval testni tugating: /start")
        return
    }

    const lines = getPortfolioLines(user.recommended_direction)
    await ctx.reply(
        `Portfolio uchun tavsiya qilinadigan ishlar:\n\n${lines.map((line) => `- ${line}`).join('\n')}`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: 'Mini-appni ochish', web_app: { url: buildMiniAppUrl() } }
                ]]
            }
        }
    )
}
