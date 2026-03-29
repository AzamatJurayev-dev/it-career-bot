import { buildDailyPlan } from '../services/dailyPlan.js'
import { getDirectionMissingMessage, getMiniAppContinueLabel, getProfileMissingMessage } from '../messages/common.js'

export async function handleDaily(ctx) {
    const plan = await buildDailyPlan(ctx.from.id)

    if (plan.kind === 'missing-user') {
        await ctx.reply(getProfileMissingMessage())
        return
    }

    if (plan.kind === 'missing-direction') {
        await ctx.reply(getDirectionMissingMessage())
        return
    }

    const percent = plan.totalLessons > 0
        ? Math.round((plan.completedLessons / plan.totalLessons) * 100)
        : 0

    const lessonLine = plan.nextLesson
        ? `1. Keyingi dars: ${plan.nextLesson.title}`
        : '1. Hozircha barcha ochiq darslar yakunlangan'

    const quizLine = plan.nextLesson
        ? `2. Shu dars bo'yicha testni ishlab, XP oling`
        : "2. Yangi dars ochilganda test ham shu yerda ko'rinadi"

    const streakLine = plan.activeToday
        ? '3. Bugungi ketma-ketlik allaqachon saqlandi'
        : '3. Bugun kamida 1 ta dars yoki testni yakunlang'

    await ctx.reply(
        `Bugungi reja:\n\n` +
        `Yo'nalish: ${plan.directionLabel}\n` +
        `O'zlashtirish: ${plan.completedLessons}/${plan.totalLessons} (${percent}%)\n\n` +
        `${lessonLine}\n` +
        `${quizLine}\n` +
        `${streakLine}`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: getMiniAppContinueLabel(), web_app: { url: plan.miniAppUrl } }
                ]]
            }
        }
    )
}
