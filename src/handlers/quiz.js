import { loadOnboardingQuestions } from '../data/onboarding.js'
import { getQuestionIntro, getQuestionReassurance } from '../messages/onboarding.js'
import { buildProgressBar } from '../utils/progress.js'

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

    const total = questions.length
    const currentStep = index + 1
    const left = Math.max(total - currentStep, 0)
    const { percent, bar } = buildProgressBar(currentStep, total)
    const intro = getQuestionIntro(index, total)
    const reassurance = getQuestionReassurance(index)

    await ctx.reply(
        `Savol ${currentStep}/${total}\n` +
        `${bar} ${percent}%\n` +
        `Taxminiy qolgan vaqt: ~${Math.max(left * 20, 20)} soniya\n\n` +
        `${intro}\n` +
        `${reassurance ? `${reassurance}\n\n` : '\n'}` +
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
