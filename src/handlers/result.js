import { supabase } from '../supabase.js'
import { calcResult } from '../algorithm.js'

async function getDirectionLabel(directionKey) {
    const { data } = await supabase
        .from('courses')
        .select('*')
        .eq('direction', directionKey)
        .maybeSingle()

    return data?.title ?? data?.name ?? directionKey
}

function getStrengths(sortedScores = []) {
    return sortedScores
        .slice(0, 3)
        .map(([key, score]) => `- ${key.toUpperCase()}: ${score} ball`)
        .join('\n')
}

function getRecommendationText(result) {
    if (result.confidence >= 40) {
        return "Sizning javoblaringiz juda aniq moslik korsatdi."
    }

    if (result.confidence >= 20) {
        return "Moslik yaxshi, lekin 2-yonalish ham sizga yaqin."
    }

    return "Sizda bir nechta yonalish yaqin chiqdi, kurslardan boshlab sinab koring."
}

function buildMiniAppUrl() {
    const base = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const separator = base.includes('?') ? '&' : '?'

    return `${base}${separator}v=${encodeURIComponent(version)}`
}

export async function handleResult(ctx) {
    const session = ctx.session
    const result = calcResult(session.scores)
    const telegramId = ctx.from.id

    await supabase
        .from('users')
        .update({
            recommended_direction: result.key,
            quiz_score: result.topScore
        })
        .eq('telegram_id', telegramId)

    const directionLabel = await getDirectionLabel(result.key)
    const strengths = getStrengths(result.sorted)
    const recommendationText = getRecommendationText(result)
    const miniAppUrl = buildMiniAppUrl()

    await ctx.reply(
        `Natija tayyor!\n\n` +
        `Sizga eng mos yonalish:\n` +
        `*${directionLabel}*\n\n` +
        `${recommendationText}\n\n` +
        `Kuchli mosliklar:\n${strengths}\n\n` +
        `Endi kursga otib, 1-darsdan boshlang.\n` +
        `Kundalik eslatma uchun: /remind`,
        {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [[
                    {
                        text: 'Kursni boshlash',
                        web_app: { url: miniAppUrl }
                    }
                ]]
            }
        }
    )

    session.questionIndex = 0
    session.scores = {}
    session.questions = []
}
