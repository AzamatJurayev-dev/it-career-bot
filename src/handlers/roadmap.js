import { supabase } from '../supabase.js'
import { getRoadmapLines } from '../services/roadmap.js'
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

export async function handleRoadmap(ctx) {
    const { data: user, error } = await supabase
        .from('users')
        .select('recommended_direction')
        .eq('telegram_id', ctx.from.id)
        .maybeSingle()

    if (error) {
        await ctx.reply(getFailedToLoadMessage("Yo'l xaritasini", error.message))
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

    const lines = getRoadmapLines(user.recommended_direction)
    await ctx.reply(
        formatBulletSection("Siz uchun 4 haftalik yo'l xaritasi", lines),
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: getMiniAppOpenLabel(), web_app: { url: buildMiniAppUrl() } }
                ]]
            }
        }
    )
}
