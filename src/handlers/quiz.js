import { loadOnboardingQuestions } from '../data/onboarding.js'

function getSessionQuestions(session) {
    return Array.isArray(session.questions) ? session.questions : []
}

export async function startQuizSession(session) {
    const questions = await loadOnboardingQuestions()
    session.questionIndex = 0
    session.scores = {}
    session.questions = questions
}

export async function handleQuiz(ctx) {
    const session = ctx.session
    const index = session.questionIndex ?? 0
    const questions = getSessionQuestions(session)
    const q = questions[index]

    if (!q) {
        await ctx.reply("Savollar topilmadi. Iltimos, qayta urinib ko'ring: /start")
        return
    }

    const doneCount = index
    const total = questions.length
    const percent = Math.round((doneCount / total) * 100)
    const left = Math.max(total - doneCount, 0)
    const blocks = 10
    const filled = Math.round((percent / 100) * blocks)
    const bar = `${'#'.repeat(filled)}${'-'.repeat(blocks - filled)}`
    const encouragement =
        percent >= 80
            ? "Zo'r, yakuniga juda yaqin qoldingiz."
            : percent >= 50
                ? "Ajoyib, yarmidan o'tdingiz."
                : 'Boshlanishi yaxshi, davom etamiz.'

    await ctx.reply(
        `Savol ${index + 1}/${questions.length}\n` +
        `${bar} ${percent}%\n` +
        `Qolgan taxminiy vaqt: ~${Math.max(left * 20, 20)} soniya\n\n` +
        `${encouragement}\n\n` +
        `${q.text}`,
        {
            reply_markup: {
                inline_keyboard: q.options.map((opt, i) => ([
                    { text: opt.text, callback_data: `answer_${i}` }
                ]))
            }
        }
    )
}

export function applyAnswer(session, answerIndex) {
    const questions = getSessionQuestions(session)
    const q = questions[session.questionIndex]
    if (!q) return

    const opt = q.options[answerIndex]
    if (!opt) return

    if (!session.scores) session.scores = {}
    for (const [key, val] of Object.entries(opt.scores ?? {})) {
        session.scores[key] = (session.scores[key] ?? 0) + val
    }

    session.questionIndex = (session.questionIndex ?? 0) + 1
}
