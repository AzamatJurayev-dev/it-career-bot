function getSupportKeyboard() {
    return {
        inline_keyboard: [
            [{ text: 'FAQ', callback_data: 'support_faq' }],
            [{ text: 'Mentor bilan boglanish', callback_data: 'support_mentor' }],
            [{ text: 'Hamjamiyatga qoshilish', callback_data: 'support_community' }]
        ]
    }
}

export async function handleSupport(ctx) {
    await ctx.reply(
        `Yordam markazi:\n` +
        `- Oqish jarayoni bo'yicha savollar\n` +
        `- Mentor bilan boglanish\n` +
        `- Hamjamiyatga ulanish`,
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
        `3) Darslar ketma-ketmi? - Ha, oldingi dars tugasa keyingisi ochiladi.`
    )
}

export async function handleSupportMentor(ctx) {
    await ctx.answerCallbackQuery()
    const mentorUsername = process.env.SUPPORT_MENTOR_USERNAME ?? ''

    if (!mentorUsername) {
        await ctx.reply(
            `Mentor aloqasi hozircha sozlanmagan.\n` +
            `Admin: SUPPORT_MENTOR_USERNAME ni .env ga qoshing.`
        )
        return
    }

    const username = mentorUsername.replace('@', '')
    await ctx.reply(`Mentor bilan boglanish: https://t.me/${username}`)
}

export async function handleSupportCommunity(ctx) {
    await ctx.answerCallbackQuery()
    const communityUrl = process.env.SUPPORT_COMMUNITY_URL ?? ''

    if (!communityUrl) {
        await ctx.reply(
            `Hamjamiyat havolasi hozircha sozlanmagan.\n` +
            `Admin: SUPPORT_COMMUNITY_URL ni .env ga qoshing.`
        )
        return
    }

    await ctx.reply(`Hamjamiyatga qoshilish: ${communityUrl}`)
}
