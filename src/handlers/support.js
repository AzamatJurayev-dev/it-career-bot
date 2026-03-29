import { createMiniAppLaunchUrl, createSupportTicket, getUserByTelegramId, trackAnalyticsEvent, upsertTelegramUser } from '../services/platform.js'

function getSupportKeyboard(supportUrl = '') {
    return {
        inline_keyboard: [
            [{ text: 'FAQ', callback_data: 'support_faq' }],
            [{ text: 'Mentor bilan bog\'lanish', callback_data: 'support_mentor' }],
            [{ text: 'Hamjamiyatga qo\'shilish', callback_data: 'support_community' }],
            [{ text: 'Savol yuborish', callback_data: 'support_send_question' }],
            [{ text: 'Ticketlarim', web_app: { url: supportUrl } }]
        ]
    }
}

export async function handleSupport(ctx) {
    const user = await upsertTelegramUser(ctx)
    const supportUrl = await createMiniAppLaunchUrl(user, 'support')

    if (user?.id) {
        await trackAnalyticsEvent({
            userId: user.id,
            telegramId: ctx.from?.id,
            courseDirection: user.recommended_direction ?? null,
            eventType: 'support',
            eventName: 'support_menu_opened'
        })
    }

    await ctx.reply(
        `Yordam markazi:\n` +
        `- O'qish jarayoni bo'yicha savollar\n` +
        `- Mentor bilan bog'lanish\n` +
        `- Hamjamiyatga ulanish\n` +
        `- Ticket orqali admin/mentor javobi`,
        { reply_markup: getSupportKeyboard(supportUrl) }
    )
}

export async function handleSupportMenu(ctx) {
    await ctx.answerCallbackQuery()
    await handleSupport(ctx)
}

export async function handleSupportFaq(ctx) {
    await ctx.answerCallbackQuery()
    await ctx.reply(
        `Tez-tez beriladigan savollar:\n` +
        `1) Kurslar bepulmi? - Ha, bepul.\n` +
        `2) Qanday boshlayman? - /start -> onboarding -> mini-app.\n` +
        `3) Darslar ketma-ketmi? - Ha, oldingi dars tugasa keyingisi ochiladi.\n` +
        `4) Eslatma yoqish: /remind\n` +
        `5) Ticket holatini mini-app Support bo'limidan ko'rishingiz mumkin.`
    )
}

export async function handleSupportMentor(ctx) {
    await ctx.answerCallbackQuery()
    const mentorUsername = process.env.SUPPORT_MENTOR_USERNAME ?? ''

    if (!mentorUsername) {
        await ctx.reply(
            `Mentor aloqasi hozircha sozlanmagan.\n` +
            `Admin: SUPPORT_MENTOR_USERNAME ni .env ga qo'shing.`
        )
        return
    }

    const username = mentorUsername.replace('@', '')
    await ctx.reply(`Mentor bilan bog'lanish: https://t.me/${username}`)
}

export async function handleSupportCommunity(ctx) {
    await ctx.answerCallbackQuery()
    const communityUrl = process.env.SUPPORT_COMMUNITY_URL ?? ''

    if (!communityUrl) {
        await ctx.reply(
            `Hamjamiyat havolasi hozircha sozlanmagan.\n` +
            `Admin: SUPPORT_COMMUNITY_URL ni .env ga qo'shing.`
        )
        return
    }

    await ctx.reply(`Hamjamiyatga qo'shilish: ${communityUrl}`)
}

export async function handleSupportSendQuestion(ctx) {
    await ctx.answerCallbackQuery()
    ctx.session.awaitingSupportMessage = true

    await ctx.reply(
        `Savolingizni bitta xabar qilib yuboring.\n` +
        `Bekor qilish uchun /cancel buyrug'ini bosing.`
    )
}

export async function handleSupportText(ctx) {
    if (!ctx.session.awaitingSupportMessage) return false

    const supportAdminChatId = process.env.SUPPORT_ADMIN_CHAT_ID ?? ''
    const message = ctx.message?.text?.trim()

    if (!message) {
        await ctx.reply('Iltimos, matnli savol yuboring.')
        return true
    }

    ctx.session.awaitingSupportMessage = false

    const user = await getUserByTelegramId(ctx.from?.id)
    const ticket = await createSupportTicket({
        user,
        telegramId: ctx.from?.id,
        subject: 'Bot support request',
        message,
        source: 'bot',
        category: 'general'
    })

    if (user?.id) {
        await trackAnalyticsEvent({
            userId: user.id,
            telegramId: ctx.from?.id,
            courseDirection: user.recommended_direction ?? null,
            eventType: 'support',
            eventName: 'support_ticket_created',
            metadata: {
                ticket_id: ticket?.id ?? null
            }
        })
    }

    const fullName = [ctx.from?.first_name, ctx.from?.last_name].filter(Boolean).join(' ') || 'No name'
    const username = ctx.from?.username ? `@${ctx.from.username}` : '-'
    const text =
        `Yangi support savol:\n` +
        `Foydalanuvchi: ${fullName}\n` +
        `Telegram ID: ${ctx.from?.id}\n` +
        `Username: ${username}\n` +
        `${ticket?.id ? `Ticket: ${ticket.id}\n` : ''}\n` +
        `${message}`

    if (supportAdminChatId) {
        try {
            await ctx.api.sendMessage(supportAdminChatId, text)
        } catch {
            // Keep DB ticket as the source of truth.
        }
    }

    await ctx.reply(
        ticket?.id
            ? `Savolingiz ticketga yozildi.\nTicket ID: ${ticket.id}\nHolatini mini-app Support bo'limidan kuzatishingiz mumkin.`
            : `Savolingiz qabul qilindi, tez orada javob beramiz.`
    )

    return true
}

export async function cancelSupportFlow(ctx) {
    if (!ctx.session.awaitingSupportMessage) {
        await ctx.reply("Faol support yuborish jarayoni yo'q.")
        return
    }

    ctx.session.awaitingSupportMessage = false
    await ctx.reply('Support yuborish bekor qilindi.')
}
