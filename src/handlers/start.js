import { createMiniAppLaunchUrl, trackAnalyticsEvent, upsertTelegramUser } from '../services/platform.js'

export async function handleStart(ctx) {
    const user = await upsertTelegramUser(ctx)
    const telegramId = ctx.from.id
    const fullName = user?.full_name ?? ctx.from.first_name + (ctx.from.last_name ? ` ${ctx.from.last_name}` : '')
    const miniAppUrl = await createMiniAppLaunchUrl(user, '')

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

    await ctx.reply(
        `Assalomu alaykum, ${fullName}.\n\n` +
        `Siz uchun eng mos IT yo'nalishni aniqlab beraman.\n\n` +
        `Jarayon:\n` +
        `1) 12 ta qisqa savol (4-5 daqiqa)\n` +
        `2) Mos yo'nalish + ikkilamchi tavsiya\n` +
        `3) Shaxsiy kurs, level, analytics va karyera paneli\n\n` +
        `Boshlashga tayyormisiz?`,
        {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'Testni boshlash', callback_data: 'start_quiz' }],
                    [{ text: 'Mini-appni ochish', web_app: { url: miniAppUrl } }],
                    [{ text: 'Yordam va mentor', callback_data: 'support_menu' }]
                ]
            }
        }
    )
}
