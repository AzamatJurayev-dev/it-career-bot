import { supabase } from '../supabase.js'

function buildMiniAppUrl() {
    const base = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const separator = base.includes('?') ? '&' : '?'
    return `${base}${separator}v=${encodeURIComponent(version)}`
}

function getMessage(user) {
    const streakDays = user.streak_days ?? 0
    const totalXp = user.total_xp ?? 0
    const badges = Array.isArray(user.badges) ? user.badges.length : 0

    let note = "Bugun kamida 1 ta vazifa qiling. Barqarorlik tezlikdan muhim."
    if (streakDays >= 7) note = "Juda yaxshi ritm. Endi roadmap va portfolio ustida chuqurlashing."
    else if (streakDays >= 3) note = "Streak yaxshi ketmoqda. Bugun uni buzmaslik muhim."
    else if (streakDays >= 1) note = "Boshlanish bor. Endi shu ritmni kundalik qilish kerak."

    return `Motivatsiya holati:\n\nStreak: ${streakDays} kun\nXP: ${totalXp}\nBadge: ${badges}\n\n${note}`
}

export async function handleMotivation(ctx) {
    const { data: user, error } = await supabase
        .from('users')
        .select('streak_days, total_xp, badges')
        .eq('telegram_id', ctx.from.id)
        .maybeSingle()

    if (error) {
        await ctx.reply(`Motivatsiya ma'lumotini olishda xato: ${error.message}`)
        return
    }

    if (!user) {
        await ctx.reply("Profil topilmadi. Avval /start ni bosing.")
        return
    }

    await ctx.reply(getMessage(user), {
        reply_markup: {
            inline_keyboard: [[
                { text: 'Mini-appni ochish', web_app: { url: buildMiniAppUrl() } }
            ]]
        }
    })
}
