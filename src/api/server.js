import 'dotenv/config'
import http from 'node:http'
import { isAdminTelegram, resolveMiniAppSession } from '../services/platform.js'

const PORT = Number.parseInt(process.env.API_PORT ?? '8787', 10)
const ALLOWED_ORIGIN = process.env.MINI_APP_ORIGIN ?? '*'

function sendJson(res, statusCode, payload) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST,OPTIONS'
    })
    res.end(JSON.stringify(payload))
}

function sanitizeUser(user) {
    return {
        id: user.id,
        telegram_id: user.telegram_id,
        full_name: user.full_name,
        username: user.username,
        recommended_direction: user.recommended_direction,
        second_direction: user.second_direction,
        recommendation_confidence: user.recommendation_confidence,
        recommendation_breakdown: user.recommendation_breakdown,
        total_xp: user.total_xp,
        streak_days: user.streak_days,
        badges: user.badges,
        last_active_date: user.last_active_date,
        current_level: user.current_level,
        current_level_title: user.current_level_title,
        learning_style: user.learning_style,
        preferred_format: user.preferred_format,
        available_minutes_per_day: user.available_minutes_per_day,
        career_goal: user.career_goal,
        target_job_timeline_weeks: user.target_job_timeline_weeks,
        experience_level: user.experience_level,
        onboarding_profile: user.onboarding_profile,
        weekly_focus: user.weekly_focus,
        richer_profile_completed_at: user.richer_profile_completed_at
    }
}

async function parseJsonBody(req) {
    return new Promise((resolve, reject) => {
        let raw = ''
        req.on('data', (chunk) => {
            raw += chunk
            if (raw.length > 1_000_000) {
                reject(new Error('Payload too large'))
            }
        })
        req.on('end', () => {
            try {
                resolve(raw ? JSON.parse(raw) : {})
            } catch (error) {
                reject(error)
            }
        })
        req.on('error', reject)
    })
}

const server = http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST,OPTIONS'
        })
        res.end()
        return
    }

    if (req.method === 'POST' && req.url === '/api/session/resolve') {
        try {
            const body = await parseJsonBody(req)
            const accessToken = body?.accessToken ?? ''
            const resolved = await resolveMiniAppSession(accessToken)

            if (!resolved?.user) {
                sendJson(res, 401, { error: 'Invalid or expired session' })
                return
            }

            const isAdmin = resolved.user.telegram_id
                ? await isAdminTelegram(resolved.user.telegram_id)
                : false

            sendJson(res, 200, {
                user: sanitizeUser(resolved.user),
                viewer: {
                    telegramId: resolved.user.telegram_id ?? null,
                    isAdmin
                }
            })
            return
        } catch (error) {
            sendJson(res, 500, { error: error.message ?? 'Session resolve failed' })
            return
        }
    }

    sendJson(res, 404, { error: 'Not found' })
})

server.listen(PORT, () => {
    console.log(`[api] Mini-app session API running on port ${PORT}`)
})
