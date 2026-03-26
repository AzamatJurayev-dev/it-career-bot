import 'dotenv/config'
import { Bot, session } from 'grammy'
import { handleStart } from './handlers/start.js'
import { applyAnswer, handleQuiz, startQuizSession } from './handlers/quiz.js'
import { handleResult } from './handlers/result.js'
import { handleReminderOff, handleReminderOn } from './handlers/reminder.js'
import {
    handleSupport,
    handleSupportCommunity,
    handleSupportFaq,
    handleSupportMenu,
    handleSupportMentor
} from './handlers/support.js'

const bot = new Bot(process.env.BOT_TOKEN)

// Session boshlang'ich holati
bot.use(session({
    initial: () => ({ questionIndex: 0, scores: {}, questions: [] })
}))

// /start komandasi
bot.command('start', handleStart)
bot.command('remind', handleReminderOn)
bot.command('remind_off', handleReminderOff)
bot.command('support', handleSupport)
bot.command('help', async (ctx) => {
    await ctx.reply(
        `Buyruqlar:\n` +
        `/start - test va kursni boshlash\n` +
        `/remind - kundalik eslatmani yoqish\n` +
        `/remind_off - eslatmani o'chirish\n` +
        `/support - yordam markazi\n` +
        `/help - yordam`
    )
})

// Quiz boshlash
bot.callbackQuery('start_quiz', async (ctx) => {
    await ctx.answerCallbackQuery()

    try {
        await startQuizSession(ctx.session)
        await handleQuiz(ctx)
    } catch (err) {
        await ctx.reply("Savollarni yuklab bo'lmadi. Keyinroq qayta urinib ko'ring.")
        console.error(err)
    }
})

// Javob tanlash
bot.callbackQuery(/^answer_(\d+)$/, async (ctx) => {
    await ctx.answerCallbackQuery()
    const answerIndex = parseInt(ctx.match[1], 10)

    applyAnswer(ctx.session, answerIndex)

    const totalQuestions = Array.isArray(ctx.session.questions) ? ctx.session.questions.length : 0
    if (ctx.session.questionIndex >= totalQuestions) {
        await handleResult(ctx)
    } else {
        await handleQuiz(ctx)
    }
})

bot.callbackQuery('support_faq', handleSupportFaq)
bot.callbackQuery('support_mentor', handleSupportMentor)
bot.callbackQuery('support_community', handleSupportCommunity)
bot.callbackQuery('support_menu', handleSupportMenu)

bot.start()
console.log('Bot ishga tushdi')
