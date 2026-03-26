import { questions } from '../questions.js'

export async function handleQuiz(ctx) {
    const session = ctx.session
    const index   = session.questionIndex ?? 0
    const q       = questions[index]

    await ctx.reply(`❓ Savol ${index + 1}/${questions.length}\n\n${q.text}`, {
        reply_markup: {
            inline_keyboard: q.options.map((opt, i) => ([
                { text: opt.text, callback_data: `answer_${i}` }
            ]))
        }
    })
}

export function applyAnswer(session, answerIndex) {
    const q   = questions[session.questionIndex]
    const opt = q.options[answerIndex]

    // Ballarni yig'ish
    if (!session.scores) session.scores = {}
    for (const [key, val] of Object.entries(opt.scores)) {
        session.scores[key] = (session.scores[key] ?? 0) + val
    }

    session.questionIndex = (session.questionIndex ?? 0) + 1
}