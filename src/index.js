import 'dotenv/config'
import { Bot, session } from 'grammy'
import {
    handleDemoResult,
    handleHowItWorks,
    handleOnboardingIntro,
    handleStart,
    handleStartMenuCallback,
    handleWhatYouGet
} from './handlers/start.js'
import { applyAnswer, handleQuiz, startQuizSession } from './handlers/quiz.js'
import { handleResult, handleRetakeOnboarding, handleWeakAreas } from './handlers/result.js'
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
        lastResult: null,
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
        `Yordam bo'limi:\n\n` +
        `/start - onboarding va yo'nalish tavsiyasini boshlash\n` +
        `/daily - bugungi qisqa reja\n` +
        `/roadmap - 4 haftalik yo'l xaritasi\n` +
        `/motivation - qisqa motivatsiya holati\n` +
        `/portfolio - portfolio vazifalari\n` +
        `/support - yordam markazi\n` +
        `/remind - kundalik eslatmani yoqish\n` +
        `/remind_off - eslatmani o'chirish\n` +
        `/remind_time 19 - eslatma vaqtini belgilash\n` +
        `/cancel - joriy yuborishni bekor qilish\n` +
        `/help - shu yordam oynasi\n\n` +
        `Administratorlar uchun:\n` +
        `/admin - admin panel`
    )
})

async function beginOnboarding(ctx) {
    await ctx.answerCallbackQuery()

    try {
        await startQuizSession(ctx.session)
        await handleQuiz(ctx)
    } catch (err) {
        await ctx.reply("Savollarni yuklab bo'lmadi. Keyinroq qayta urinib ko'ring.")
        console.error(err)
    }
}

bot.callbackQuery('start_menu', handleStartMenuCallback)
bot.callbackQuery('start_how_it_works', handleHowItWorks)
bot.callbackQuery('start_what_you_get', handleWhatYouGet)
bot.callbackQuery('start_demo_result', handleDemoResult)
bot.callbackQuery('start_onboarding', handleOnboardingIntro)
bot.callbackQuery('start_onboarding_now', beginOnboarding)
bot.callbackQuery('start_quiz', beginOnboarding)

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

bot.callbackQuery('result_roadmap', async (ctx) => {
    await ctx.answerCallbackQuery()
    await handleRoadmap(ctx)
})
bot.callbackQuery('result_daily_plan', async (ctx) => {
    await ctx.answerCallbackQuery()
    await handleDaily(ctx)
})
bot.callbackQuery('result_weak_areas', handleWeakAreas)
bot.callbackQuery('result_retake', async (ctx) => {
    await handleRetakeOnboarding(ctx)

    try {
        await startQuizSession(ctx.session)
        await handleQuiz(ctx)
    } catch (err) {
        await ctx.reply("Savollarni yuklab bo'lmadi. Keyinroq qayta urinib ko'ring.")
        console.error(err)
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
