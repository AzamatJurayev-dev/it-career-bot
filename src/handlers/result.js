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

async function updateUserRecommendation(telegramId, result) {
    const basePayload = {
        recommended_direction: result.key,
        quiz_score: result.topScore,
        onboarding_completed_at: new Date().toISOString()
    }

    const { error: baseError } = await supabase
        .from('users')
        .update(basePayload)
        .eq('telegram_id', telegramId)

    if (baseError) {
        throw new Error(`User update failed: ${baseError.message}`)
    }

    const advancedPayload = {
        second_direction: result.secondKey,
        recommendation_confidence: result.confidence,
        recommendation_breakdown: result.scores ?? {}
    }

    const { error: advancedError } = await supabase
        .from('users')
        .update(advancedPayload)
        .eq('telegram_id', telegramId)

    if (advancedError) {
        console.warn(`Recommendation meta skipped: ${advancedError.message}`)
    }
}

function getStrengths(sortedScores = []) {
    return sortedScores
        .slice(0, 3)
        .map(([key, score]) => `- ${key.toUpperCase()}: ${score} ball`)
        .join('\n')
}

function getRecommendationText(result) {
    if (result.confidence >= 40) {
        return "Javoblaringiz aniq moslik ko'rsatdi."
    }

    if (result.confidence >= 20) {
        return "Moslik yaxshi, ikkinchi yo'nalish ham sizga yaqin."
    }

    return "Sizga bir nechta yo'nalish yaqin chiqdi. Kursni boshlab, amalda sinab ko'ring."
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

    await updateUserRecommendation(telegramId, result)

    const directionLabel = await getDirectionLabel(result.key)
    const secondDirectionLabel = result.secondKey ? await getDirectionLabel(result.secondKey) : null
    const strengths = getStrengths(result.sorted)
    const recommendationText = getRecommendationText(result)
    const miniAppUrl = buildMiniAppUrl()

    await ctx.reply(
        `Natija tayyor.\n\n` +
        `Sizga eng mos yo'nalish:\n` +
        `*${directionLabel}*\n\n` +
        `${secondDirectionLabel ? `Yaqin ikkinchi yo'nalish: *${secondDirectionLabel}*\n\n` : ''}` +
        `${recommendationText}\n\n` +
        `Kuchli mosliklar:\n${strengths}\n\n` +
        `Endi kursga o'tib, 1-darsdan boshlang.\n` +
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
