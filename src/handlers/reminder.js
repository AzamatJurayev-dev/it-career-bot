import { supabase } from '../supabase.js'

async function ensureUser(telegramId, fullName) {
    const { data } = await supabase
        .from('users')
        .upsert({ telegram_id: telegramId, full_name: fullName }, { onConflict: 'telegram_id' })
        .select('id')
        .single()

    return data?.id ?? null
}

export async function handleReminderOn(ctx) {
    const telegramId = ctx.from.id
    const fullName = ctx.from.first_name + (ctx.from.last_name ? ` ${ctx.from.last_name}` : '')
    const userId = await ensureUser(telegramId, fullName)

    if (!userId) {
        await ctx.reply("Profilni topib bo'lmadi. /start ni qayta bosing.")
        return
    }

    await supabase
        .from('reminder_preferences')
        .upsert(
            {
                user_id: userId,
                enabled: true,
                reminder_hour: 20,
                timezone: 'Asia/Tashkent',
                updated_at: new Date().toISOString()
            },
            { onConflict: 'user_id' }
        )

    await ctx.reply("Eslatma yoqildi. Har kuni soat 20:00 da dars eslatmasi yuboriladi.")
}

export async function handleReminderOff(ctx) {
    const telegramId = ctx.from.id
    const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('telegram_id', telegramId)
        .maybeSingle()

    if (!user?.id) {
        await ctx.reply("Profil topilmadi. Avval /start ni bosing.")
        return
    }

    await supabase
        .from('reminder_preferences')
        .upsert(
            {
                user_id: user.id,
                enabled: false,
                updated_at: new Date().toISOString()
            },
            { onConflict: 'user_id' }
        )

    await ctx.reply("Eslatma o'chirildi.")
}

