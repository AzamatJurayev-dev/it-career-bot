import 'dotenv/config'
import { Bot, session } from 'grammy'
import { handleStart } from './handlers/start.js'
import { applyAnswer, handleQuiz, startQuizSession } from './handlers/quiz.js'
import { handleResult } from './handlers/result.js'
import { handleDaily } from './handlers/daily.js'
import { handleAdmin } from './handlers/admin.js'
import { handleMotivation } from './handlers/motivation.js'
import { handlePortfolio } from './handlers/portfolio.js'
import { handleRoadmap } from './handlers/roadmap.js'
import { handleReminderOff, handleReminderOn, handleReminderTime } from './handlers/reminder.js'
import {
    cancelSupportFlow,
    handleSupport,
    handleSupportCommunity,
    handleSupportFaq,
    handleSupportMenu,
    handleSupportMentor,
    handleSupportSendQuestion,
    handleSupportText
} from './handlers/support.js'

const bot = new Bot(process.env.BOT_TOKEN)

bot.use(async (ctx, next) => {
    const fromId = ctx.from?.id ?? 'unknown'
    const username = ctx.from?.username ? `@${ctx.from.username}` : '-'
    const text = ctx.message?.text ?? ''
    const callback = ctx.callbackQuery?.data ?? ''
    const updateType = text ? 'message' : callback ? 'callback' : 'other'

    console.log(`[update] type=${updateType} user=${fromId} username=${username} text="${text}" cb="${callback}"`)
    await next()
})

bot.use(session({
    initial: () => ({
        questionIndex: 0,
        scores: {},
        questions: [],
        awaitingSupportMessage: false
    })
}))

bot.command('start', handleStart)
bot.command('daily', handleDaily)
bot.command('admin', handleAdmin)
bot.command('motivation', handleMotivation)
bot.command('portfolio', handlePortfolio)
bot.command('roadmap', handleRoadmap)
bot.command('remind', handleReminderOn)
bot.command('remind_off', handleReminderOff)
bot.command('support', handleSupport)
bot.command('cancel', cancelSupportFlow)
bot.hears(/^\/remind_time\s+(\d{1,2})$/, handleReminderTime)

bot.command('help', async (ctx) => {
    await ctx.reply(
        `Buyruqlar:\n` +
        `/start - test va kursni boshlash\n` +
        `/daily - bugungi plan\n` +
        `/admin - admin panel (faqat admin)\n` +
        `/motivation - qisqa motivatsiya holati\n` +
        `/portfolio - portfolio tasklar\n` +
        `/roadmap - 4 haftalik plan\n` +
        `/remind - kundalik eslatmani yoqish\n` +
        `/remind_off - eslatmani o'chirish\n` +
        `/remind_time 19 - eslatma soatini belgilash\n` +
        `/support - yordam markazi\n` +
        `/cancel - support yuborishni bekor qilish\n` +
        `/help - yordam`
    )
})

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
bot.callbackQuery('support_send_question', handleSupportSendQuestion)

bot.on('message:text', async (ctx, next) => {
    const handled = await handleSupportText(ctx)
    if (!handled) {
        await next()
    }
})

bot.catch((err) => {
    console.error('Bot update xatosi:', err?.error ?? err)
})

async function startBot() {
    try {
        await bot.api.deleteWebhook({ drop_pending_updates: false })
    } catch (err) {
        console.warn('Webhook o`chirishda ogohlantirish:', err?.message ?? err)
    }

    await bot.start()
    console.log('Bot ishga tushdi')
}

startBot().catch((err) => {
    console.error('Botni ishga tushirishda xato:', err?.message ?? err)
    process.exit(1)
})
