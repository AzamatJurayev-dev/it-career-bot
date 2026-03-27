import { buildDailyPlan } from '../services/dailyPlan.js'

export async function handleDaily(ctx) {
    const plan = await buildDailyPlan(ctx.from.id)

    if (plan.kind === 'missing-user') {
        await ctx.reply("Profil topilmadi. Avval /start ni bosing.")
        return
    }

    if (plan.kind === 'missing-direction') {
        await ctx.reply("Siz uchun yo'nalish hali aniqlanmagan. Avval testni tugating: /start")
        return
    }

    const percent = plan.totalLessons > 0
        ? Math.round((plan.completedLessons / plan.totalLessons) * 100)
        : 0

    const lessonLine = plan.nextLesson
        ? `1) Keyingi dars: ${plan.nextLesson.title}`
        : '1) Hozircha barcha ochiq darslar tugatilgan'

    const quizLine = plan.nextLesson
        ? `2) Shu dars testini ishlang va XP oling`
        : '2) Yangi dars qo‘shilganda test shu yerda chiqadi'

    const streakLine = plan.activeToday
        ? '3) Bugungi streak allaqachon saqlandi'
        : '3) Bugun kamida 1 ta dars yoki test tugating'

    await ctx.reply(
        `Bugungi plan:\n\n` +
        `Yo'nalish: ${plan.directionLabel}\n` +
        `Progress: ${plan.completedLessons}/${plan.totalLessons} (${percent}%)\n\n` +
        `${lessonLine}\n` +
        `${quizLine}\n` +
        `${streakLine}`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: 'Mini-appda davom etish', web_app: { url: plan.miniAppUrl } }
                ]]
            }
        }
    )
}
