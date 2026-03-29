import { createMiniAppLaunchUrl, getAdminSummary, isAdminTelegram, upsertTelegramUser } from '../services/platform.js'
import { getAdminMiniAppLabel } from '../messages/labels.js'

export async function handleAdmin(ctx) {
    const telegramId = ctx.from?.id
    const allowed = await isAdminTelegram(telegramId)

    if (!allowed) {
        await ctx.reply("Bu buyruq faqat administratorlar uchun.")
        return
    }

    const summary = await getAdminSummary()
    const user = await upsertTelegramUser(ctx)
    const adminUrl = await createMiniAppLaunchUrl(user, 'admin')

    const leaders = summary.topUsers.length
        ? summary.topUsers.map((item) => `#${item.rank} ${item.full_name ?? 'Foydalanuvchi'} - ${item.total_xp} XP (${item.current_level_title ?? 'Daraja'})`).join('\n')
        : 'Reyting hali bo`sh.'

    await ctx.reply(
        `Administrator paneli:\n\n` +
        `Ochiq murojaatlar: ${summary.openTickets}\n` +
        `Ko'rib chiqilayotgan murojaatlar: ${summary.reviewTickets}\n\n` +
        `Top foydalanuvchilar:\n${leaders}`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: getAdminMiniAppLabel(), web_app: { url: adminUrl } }
                ]]
            }
        }
    )
}
