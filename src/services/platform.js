import crypto from 'node:crypto'
import { supabase } from '../supabase.js'

function buildMiniAppUrl(page = '', token = '') {
    const base = process.env.MINI_APP_URL ?? 'https://example.com'
    const version = process.env.MINI_APP_VERSION ?? Date.now().toString()
    const url = new URL(base)

    if (page) url.searchParams.set('page', page)
    if (token) url.searchParams.set('access_token', token)
    url.searchParams.set('v', version)

    return url.toString()
}

function generateMiniAppToken() {
    return crypto.randomBytes(24).toString('hex')
}

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex')
}

export function getMiniAppUrl(page = '', token = '') {
    return buildMiniAppUrl(page, token)
}

export async function upsertTelegramUser(ctx) {
    const telegramId = ctx.from?.id
    const username = ctx.from?.username ? `@${ctx.from.username}` : null
    const fullName = [ctx.from?.first_name, ctx.from?.last_name].filter(Boolean).join(' ') || 'Telegram user'

    if (!telegramId) return null

    const existingUser = await getUserByTelegramId(telegramId)
    const payload = {
        telegram_id: telegramId,
        full_name: fullName,
        username,
        mini_app_token: existingUser?.mini_app_token ?? generateMiniAppToken(),
        updated_at: new Date().toISOString()
    }

    const { data, error } = await supabase
        .from('users')
        .upsert(payload, { onConflict: 'telegram_id' })
        .select('*')
        .maybeSingle()

    if (error) {
        console.warn(`User upsert warning: ${error.message}`)
        return null
    }

    return data
}

export async function getUserByTelegramId(telegramId) {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramId)
        .maybeSingle()

    if (error) {
        console.warn(`User fetch warning: ${error.message}`)
        return null
    }

    return data
}

export async function getUserById(userId) {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

    if (error) {
        console.warn(`User fetch by id warning: ${error.message}`)
        return null
    }

    return data
}

export async function createMiniAppLaunchUrl(user, page = '') {
    if (!user?.id) return getMiniAppUrl(page)

    const accessToken = generateMiniAppToken()
    const tokenHash = hashToken(accessToken)
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString()

    const { error } = await supabase.from('mini_app_sessions').insert({
        user_id: String(user.id),
        telegram_id: user.telegram_id ?? null,
        token_hash: tokenHash,
        expires_at: expiresAt
    })

    if (error) {
        console.warn(`Mini-app session create warning: ${error.message}`)
        return getMiniAppUrl(page, user.mini_app_token ?? '')
    }

    return getMiniAppUrl(page, accessToken)
}

export async function resolveMiniAppSession(accessToken) {
    if (!accessToken) return null

    const tokenHash = hashToken(accessToken)
    const nowIso = new Date().toISOString()

    const { data: session, error } = await supabase
        .from('mini_app_sessions')
        .select('*')
        .eq('token_hash', tokenHash)
        .gt('expires_at', nowIso)
        .maybeSingle()

    if (error || !session) {
        if (error) console.warn(`Mini-app session resolve warning: ${error.message}`)
        return null
    }

    await supabase
        .from('mini_app_sessions')
        .update({ last_used_at: nowIso })
        .eq('id', session.id)

    const user = await getUserById(session.user_id)
    if (!user) return null

    return { session, user }
}

export async function trackAnalyticsEvent({
    userId,
    telegramId,
    lessonId = null,
    courseDirection = null,
    eventType,
    eventName,
    points = 0,
    durationSeconds = null,
    metadata = {}
}) {
    if (!userId || !eventType || !eventName) return

    const { error } = await supabase.from('learning_analytics_events').insert({
        user_id: String(userId),
        telegram_id: telegramId ?? null,
        lesson_id: lessonId ? String(lessonId) : null,
        course_direction: courseDirection,
        event_type: eventType,
        event_name: eventName,
        points,
        duration_seconds: durationSeconds,
        metadata
    })

    if (error) {
        console.warn(`Analytics event skipped: ${error.message}`)
    }
}

export async function createSupportTicket({
    user,
    telegramId,
    subject,
    message,
    source = 'bot',
    category = 'general'
}) {
    if (!user?.id || !message?.trim()) return null

    const { data: ticket, error: ticketError } = await supabase
        .from('support_tickets')
        .insert({
            user_id: String(user.id),
            telegram_id: telegramId ?? null,
            subject,
            category,
            source,
            last_message_at: new Date().toISOString(),
            metadata: {
                recommended_direction: user.recommended_direction ?? null
            }
        })
        .select('*')
        .single()

    if (ticketError) {
        console.warn(`Support ticket create warning: ${ticketError.message}`)
        return null
    }

    const { error: messageError } = await supabase.from('support_ticket_messages').insert({
        ticket_id: ticket.id,
        author_type: 'student',
        author_user_id: String(user.id),
        author_telegram_id: telegramId ?? null,
        message: message.trim()
    })

    if (messageError) {
        console.warn(`Support ticket message warning: ${messageError.message}`)
    }

    return ticket
}

export async function isAdminTelegram(telegramId) {
    const { data, error } = await supabase
        .from('admin_users')
        .select('telegram_id')
        .eq('telegram_id', telegramId)
        .eq('is_active', true)
        .maybeSingle()

    if (error) {
        console.warn(`Admin check warning: ${error.message}`)
        return false
    }

    return Boolean(data?.telegram_id)
}

export async function getAdminSummary() {
    const [{ count: openTickets = 0 }, { count: reviewTickets = 0 }, { data: topUsers = [] }] = await Promise.all([
        supabase.from('support_tickets').select('*', { count: 'exact', head: true }).eq('status', 'open'),
        supabase.from('support_tickets').select('*', { count: 'exact', head: true }).eq('status', 'in_review'),
        supabase.from('leaderboard_overview').select('rank,full_name,total_xp,current_level_title').limit(3)
    ])

    return {
        openTickets,
        reviewTickets,
        topUsers: topUsers ?? []
    }
}
