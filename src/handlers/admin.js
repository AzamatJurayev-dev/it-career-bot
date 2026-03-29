import { createMiniAppLaunchUrl, getAdminSummary, isAdminTelegram, upsertTelegramUser } from '../services/platform.js'

export async function handleAdmin(ctx) {
    const telegramId = ctx.from?.id
    const allowed = await isAdminTelegram(telegramId)

    if (!allowed) {
        await ctx.reply("Bu buyruq faqat adminlar uchun.")
        return
    }

    const summary = await getAdminSummary()
    const user = await upsertTelegramUser(ctx)
    const adminUrl = await createMiniAppLaunchUrl(user, 'admin')

    const leaders = summary.topUsers.length
        ? summary.topUsers.map((item) => `#${item.rank} ${item.full_name ?? 'User'} - ${item.total_xp} XP (${item.current_level_title ?? 'Level'})`).join('\n')
        : 'Leaderboard hali bo`sh.'

    await ctx.reply(
        `Admin panel:\n\n` +
        `Open ticketlar: ${summary.openTickets}\n` +
        `Review ticketlar: ${summary.reviewTickets}\n\n` +
        `Top foydalanuvchilar:\n${leaders}`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: 'Mini-app admin panel', web_app: { url: adminUrl } }
                ]]
            }
        }
    )
}
