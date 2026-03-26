import 'dotenv/config'
import {Bot, session} from 'grammy'
import {handleStart} from './handlers/start.js'
import {applyAnswer, handleQuiz} from './handlers/quiz.js'
import {handleResult} from './handlers/result.js'
import {questions} from './questions.js'

const bot = new Bot(process.env.BOT_TOKEN)

// Session boshlang'ich holati
bot.use(session({
    initial: () => ({questionIndex: 0, scores: {}})
}))

// /start komandasi
bot.command('start', handleStart)

// Quiz boshlash
bot.callbackQuery('start_quiz', async (ctx) => {
    await ctx.answerCallbackQuery()
    ctx.session.questionIndex = 0
    ctx.session.scores = {}
    await handleQuiz(ctx)
})

// Javob tanlash
bot.callbackQuery(/^answer_(\d)$/, async (ctx) => {
    await ctx.answerCallbackQuery()
    const answerIndex = parseInt(ctx.match[1])

    applyAnswer(ctx.session, answerIndex)

    if (ctx.session.questionIndex >= questions.length) {
        await handleResult(ctx)
    } else {
        await handleQuiz(ctx)
    }
})

bot.start()
console.log("Bot ishga tushdi ✅")
