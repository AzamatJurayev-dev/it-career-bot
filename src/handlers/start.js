import { supabase } from '../supabase.js'

function buildMiniAppUrl() {
    const base = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const separator = base.includes('?') ? '&' : '?'

    return `${base}${separator}v=${encodeURIComponent(version)}`
}

export async function handleStart(ctx) {
    const telegramId = ctx.from.id
    const fullName = ctx.from.first_name + (ctx.from.last_name ? ` ${ctx.from.last_name}` : '')

    await supabase.from('users').upsert(
        { telegram_id: telegramId, full_name: fullName },
        { onConflict: 'telegram_id' }
    )

    const miniAppUrl = buildMiniAppUrl()

    await ctx.reply(
        `Assalomu alaykum, ${fullName}.\n\n` +
        `Siz uchun eng mos IT yo'nalishni aniqlab beraman.\n\n` +
        `Jarayon:\n` +
        `1) 10 ta qisqa savol (3-4 daqiqa)\n` +
        `2) Mos yo'nalish + qisqa izoh\n` +
        `3) Shaxsiy kurs va progress paneli\n\n` +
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
