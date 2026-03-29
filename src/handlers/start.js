import { trackAnalyticsEvent, upsertTelegramUser } from '../services/platform.js'
import { buildIntroBackKeyboard, buildOnboardingReadyKeyboard, buildStartMenuKeyboard } from '../keyboards/startMenu.js'
import {
    getDemoResultMessage,
    getHowItWorksMessages,
    getOnboardingReadyMessage,
    getOnboardingTransitionMessages,
    getStartReadyMessage,
    getWelcomeDetailsMessage,
    getWelcomeMessage,
    getWhatYouGetClosingMessage,
    getWhatYouGetMessages
} from '../messages/welcome.js'

export async function handleStart(ctx) {
    const user = await upsertTelegramUser(ctx)
    const telegramId = ctx.from.id
    const fullName = user?.full_name ?? ctx.from.first_name + (ctx.from.last_name ? ` ${ctx.from.last_name}` : '')

    if (user?.id) {
        await trackAnalyticsEvent({
            userId: user.id,
            telegramId,
            courseDirection: user.recommended_direction ?? null,
            eventType: 'session',
            eventName: 'bot_start',
            metadata: {
                source: 'telegram_bot'
            }
        })
    }

    await sendStartMenu(ctx, { fullName })
}

export async function sendStartMenu(ctx, { fullName } = {}) {
    const name = fullName ?? ctx.from?.first_name ?? 'do`st'
    await ctx.reply(getWelcomeMessage(name), {
        reply_markup: buildStartMenuKeyboard()
    })
    await ctx.reply(getWelcomeDetailsMessage())
}

export async function handleStartMenuCallback(ctx) {
    await ctx.answerCallbackQuery()
    await sendStartMenu(ctx)
}

export async function handleHowItWorks(ctx) {
    await ctx.answerCallbackQuery()
    for (const message of getHowItWorksMessages()) {
        await ctx.reply(message)
    }
    await ctx.reply(getStartReadyMessage(), { reply_markup: buildIntroBackKeyboard() })
}

export async function handleWhatYouGet(ctx) {
    await ctx.answerCallbackQuery()
    for (const message of getWhatYouGetMessages()) {
        await ctx.reply(message)
    }
    await ctx.reply(getWhatYouGetClosingMessage(), { reply_markup: buildIntroBackKeyboard() })
}

export async function handleDemoResult(ctx) {
    await ctx.answerCallbackQuery()
    await ctx.reply(getDemoResultMessage(), {
        parse_mode: 'Markdown',
        reply_markup: buildIntroBackKeyboard()
    })
}

export async function handleOnboardingIntro(ctx) {
    await ctx.answerCallbackQuery()
    for (const message of getOnboardingTransitionMessages()) {
        await ctx.reply(message)
    }
    await ctx.reply(getOnboardingReadyMessage(), { reply_markup: buildOnboardingReadyKeyboard() })
}
