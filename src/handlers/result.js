import { supabase } from '../supabase.js'
import { calcResult } from '../algorithm.js'
import { createMiniAppLaunchUrl, getUserByTelegramId, trackAnalyticsEvent } from '../services/platform.js'
import { buildResultActionsKeyboard } from '../keyboards/resultActions.js'
import {
    buildResultMessage,
    buildWeakAreasMessage,
    getDirectionFallbackLabel,
    getResultNextActionText,
    getResultRecommendationText,
    getRetakeOnboardingMessage,
    getWeakAreasEmptyMessage
} from '../messages/result.js'

async function getDirectionLabel(directionKey) {
    const { data } = await supabase
        .from('courses')
        .select('*')
        .eq('direction', directionKey)
        .maybeSingle()

    return data?.title ?? data?.name ?? getDirectionFallbackLabel(directionKey)
}

async function buildDirectionPercentLines(sorted = []) {
    if (!sorted.length) return []

    const maxScore = sorted[0][1] || 1
    const topThree = sorted.slice(0, 3)

    return Promise.all(topThree.map(async ([key, score]) => {
        const label = await getDirectionLabel(key)
        const percent = Math.max(1, Math.round((score / maxScore) * 100))
        return `- ${label} — ${percent}%`
    }))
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
        recommendation_breakdown: result.scores ?? {},
        onboarding_profile: {
            sorted_scores: result.sorted ?? [],
            top_direction: result.key,
            second_direction: result.secondKey,
            confidence: result.confidence
        },
        richer_profile_completed_at: new Date().toISOString()
    }

    const { error: advancedError } = await supabase
        .from('users')
        .update(advancedPayload)
        .eq('telegram_id', telegramId)

    if (advancedError) {
        console.warn(`Recommendation meta skipped: ${advancedError.message}`)
    }
}

async function getStrengths(sortedScores = []) {
    const topItems = sortedScores.slice(0, 3)
    const lines = await Promise.all(topItems.map(async ([key, score]) => {
        const label = await getDirectionLabel(key)
        return `- ${label}: ${score} ball`
    }))

    return lines.length
        ? lines.join('\n')
        : `- Sizda bir nechta yo'nalishga qiziqish bor. Savollar ko'paygani sayin bu yanada aniq ko'rinadi.`
}

async function getWeakAreas(sortedScores = []) {
    const weaker = sortedScores.slice(-2).reverse()
    if (!weaker.length) {
        return `- Hozircha asosiy signal yetarli. Amaliyot davomida yanada aniqroq ko'rinadi.`
    }

    const lines = await Promise.all(weaker.map(async ([key]) => {
        const label = await getDirectionLabel(key)
        return `- ${label} tomondagi ko'nikmalarni hali ko'proq mashq qilish kerak.`
    }))

    return lines.join('\n')
}

function buildResultSessionData(result) {
    return {
        key: result.key,
        secondKey: result.secondKey,
        confidence: result.confidence,
        sorted: result.sorted ?? []
    }
}

export async function handleWeakAreas(ctx) {
    await ctx.answerCallbackQuery()
    const result = ctx.session.lastResult
    if (!result?.sorted?.length) {
        await ctx.reply(getWeakAreasEmptyMessage())
        return
    }

    const weakAreas = await getWeakAreas(result.sorted)
    await ctx.reply(buildWeakAreasMessage(weakAreas), {
        parse_mode: 'Markdown'
    })
}

export async function handleRetakeOnboarding(ctx) {
    await ctx.answerCallbackQuery()
    ctx.session.questionIndex = 0
    ctx.session.scores = {}
    ctx.session.questions = []
    ctx.session.lastResult = null
    await ctx.reply(getRetakeOnboardingMessage())
}

export async function handleResult(ctx) {
    const session = ctx.session
    const result = calcResult(session.scores)
    const telegramId = ctx.from.id

    await updateUserRecommendation(telegramId, result)

    const user = await getUserByTelegramId(telegramId)
    if (user?.id) {
        await trackAnalyticsEvent({
            userId: user.id,
            telegramId,
            courseDirection: result.key,
            eventType: 'onboarding',
            eventName: 'onboarding_completed',
            points: 15,
            metadata: {
                confidence: result.confidence,
                second_direction: result.secondKey
            }
        })
    }

    const directionLabel = await getDirectionLabel(result.key)
    const secondDirectionLabel = result.secondKey ? await getDirectionLabel(result.secondKey) : null
    const strengths = await getStrengths(result.sorted)
    const weakAreas = await getWeakAreas(result.sorted)
    const recommendationText = getResultRecommendationText(result)
    const topMatches = await buildDirectionPercentLines(result.sorted)
    const nextActionText = getResultNextActionText(result.key)
    const miniAppUrl = await createMiniAppLaunchUrl(user, 'career')

    session.lastResult = buildResultSessionData(result)

    await ctx.reply(
        buildResultMessage({
            directionLabel,
            secondDirectionLabel,
            recommendationText,
            topMatches,
            strengths,
            weakAreas,
            nextActionText
        }),
        {
            parse_mode: 'Markdown',
            reply_markup: buildResultActionsKeyboard(miniAppUrl)
        }
    )

    session.questionIndex = 0
    session.scores = {}
    session.questions = []
}
