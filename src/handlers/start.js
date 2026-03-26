import { supabase } from '../supabase.js'

export async function handleStart(ctx) {
    const telegramId = ctx.from.id
    const fullName   = ctx.from.first_name + (ctx.from.last_name ? ' ' + ctx.from.last_name : '')

    // Foydalanuvchini bazaga saqlash (agar mavjud bo'lsa, o'zgartirmaydi)
    await supabase.from('users').upsert(
        { telegram_id: telegramId, full_name: fullName },
        { onConflict: 'telegram_id' }
    )

    await ctx.reply(
        `Assalomu alaykum, ${fullName}! 👋\n\n` +
        `Men sizga IT sohasida mos yo'nalishni topishga yordam beraman.\n\n` +
        `7 ta savol asosida sizga eng mos IT kasbi aniqlanadi. ✨\n\n` +
        `Boshlashga tayyormisiz?`,
        {
            reply_markup: {
                inline_keyboard: [[
                    { text: "✅ Ha, boshlaymiz!", callback_data: "start_quiz" }
                ]]
            }
        }
    )
}