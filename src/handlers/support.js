function getSupportKeyboard() {
    return {
        inline_keyboard: [
            [{ text: 'FAQ', callback_data: 'support_faq' }],
            [{ text: 'Mentor bilan bog\'lanish', callback_data: 'support_mentor' }],
            [{ text: 'Hamjamiyatga qo\'shilish', callback_data: 'support_community' }],
            [{ text: 'Savol yuborish', callback_data: 'support_send_question' }]
        ]
    }
}

export async function handleSupport(ctx) {
    await ctx.reply(
        `Yordam markazi:\n` +
        `- O'qish jarayoni bo'yicha savollar\n` +
        `- Mentor bilan bog'lanish\n` +
        `- Hamjamiyatga ulanish\n` +
        `- Admin/mentor uchun savol yuborish`,
        { reply_markup: getSupportKeyboard() }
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
        `2) Qanday boshlayman? - /start -> test -> kurs.\n` +
        `3) Darslar ketma-ketmi? - Ha, oldingi dars tugasa keyingisi ochiladi.\n` +
        `4) Eslatma yoqish: /remind\n` +
        `5) Eslatma o'chirish: /remind_off`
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

    if (!supportAdminChatId) {
        await ctx.reply(
            `Savolingiz qabul qilindi, tez orada javob beramiz.\n` +
            `Admin: SUPPORT_ADMIN_CHAT_ID sozlanmagani uchun xabar ichki navbatga olindi.`
        )
        return true
    }

    const fullName = [ctx.from?.first_name, ctx.from?.last_name].filter(Boolean).join(' ') || 'No name'
    const username = ctx.from?.username ? `@${ctx.from.username}` : '-'
    const text =
        `Yangi support savol:\n` +
        `Foydalanuvchi: ${fullName}\n` +
        `Telegram ID: ${ctx.from?.id}\n` +
        `Username: ${username}\n\n` +
        `${message}`

    try {
        await ctx.api.sendMessage(supportAdminChatId, text)
        await ctx.reply("Savolingiz yuborildi. Tez orada javob beramiz.")
    } catch {
        await ctx.reply("Savol yuborishda xatolik bo'ldi. Iltimos, keyinroq yana urinib ko'ring.")
    }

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
