import { supabase } from '../supabase.js'
import { getPortfolioLines } from '../services/portfolio.js'
import {
    formatBulletSection,
    getDirectionMissingMessage,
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

export async function handlePortfolio(ctx) {
    const { data: user, error } = await supabase
        .from('users')
        .select('recommended_direction')
        .eq('telegram_id', ctx.from.id)
        .maybeSingle()

    if (error) {
        await ctx.reply(getFailedToLoadMessage('Portfolio vazifalarini', error.message))
        return
    }

    if (!user) {
        await ctx.reply(getProfileMissingMessage())
        return
    }

    if (!user.recommended_direction) {
        await ctx.reply(getDirectionMissingMessage())
        return
    }

    const lines = getPortfolioLines(user.recommended_direction)
    await ctx.reply(
        formatBulletSection('Portfolio uchun tavsiya etiladigan ishlar', lines),
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: getMiniAppOpenLabel(), web_app: { url: buildMiniAppUrl() } }
                ]]
            }
        }
    )
}
