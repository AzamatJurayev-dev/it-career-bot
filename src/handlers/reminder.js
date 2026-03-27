import { supabase } from '../supabase.js'

async function ensureUser(telegramId, fullName) {
    const { data } = await supabase
        .from('users')
        .upsert({ telegram_id: telegramId, full_name: fullName }, { onConflict: 'telegram_id' })
        .select('id')
        .single()

    return data?.id ?? null
}

async function upsertReminderPreference(userId, payload) {
    await supabase
        .from('reminder_preferences')
        .upsert(
            {
                user_id: userId,
                updated_at: new Date().toISOString(),
                ...payload
            },
            { onConflict: 'user_id' }
        )
}

export async function handleReminderOn(ctx) {
    const telegramId = ctx.from.id
    const fullName = ctx.from.first_name + (ctx.from.last_name ? ` ${ctx.from.last_name}` : '')
    const userId = await ensureUser(telegramId, fullName)

    if (!userId) {
        await ctx.reply("Profilni topib bo'lmadi. /start ni qayta bosing.")
        return
    }

    await upsertReminderPreference(userId, {
        enabled: true,
        reminder_hour: 20,
        timezone: 'Asia/Tashkent'
    })

    await ctx.reply(
        `Eslatma yoqildi.\n` +
        `Har kuni soat 20:00 da dars eslatmasi yuboriladi.\n` +
        `Soatni o'zgartirish: /remind_time 19`
    )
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

    await upsertReminderPreference(user.id, { enabled: false })

    await ctx.reply("Eslatma o'chirildi. Qayta yoqish: /remind")
}

export async function handleReminderTime(ctx) {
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

    const raw = ctx.match?.[1]
    const hour = Number.parseInt(raw, 10)

    if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
        await ctx.reply("To'g'ri format: /remind_time 0..23 (masalan: /remind_time 19)")
        return
    }

    await upsertReminderPreference(user.id, {
        enabled: true,
        reminder_hour: hour,
        timezone: 'Asia/Tashkent'
    })

    await ctx.reply(`Yangi eslatma vaqti saqlandi: har kuni ${String(hour).padStart(2, '0')}:00`)
}
