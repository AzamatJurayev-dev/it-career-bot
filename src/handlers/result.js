import { supabase } from '../supabase.js'
import { calcResult } from '../algorithm.js'

export async function handleResult(ctx) {
    const session  = ctx.session
    const result   = calcResult(session.scores)
    const telegramId = ctx.from.id

    // Bazani yangilash
    await supabase.from('users')
        .update({
            recommended_direction: result.key,
            quiz_score: Math.max(...Object.values(session.scores))
        })
        .eq('telegram_id', telegramId)

    await ctx.reply(
        `🎉 Natija tayyor!\n\n` +
        `Sizga eng mos yo'nalish:\n` +
        `💼 *${result.name}*\n\n` +
        `O'rganishni boshlash uchun quyidagi tugmani bosing 👇`,
        {
            parse_mode: 'Markdown',
            reply_markup: {
                inline_keyboard: [[
                    {
                        text: "📚 Kursni boshlash",
                        web_app: { url: process.env.MINI_APP_URL ?? "https://example.com" }
                    }
                ]]
            }
        }
    )

    // Sessionni tozalash
    session.questionIndex = 0
    session.scores        = {}
}