import { supabase } from '../supabase.js'
import { createMiniAppLaunchUrl } from './platform.js'

function getTodayIso() {
    return new Date().toISOString().slice(0, 10)
}

export async function buildDailyPlan(telegramId) {
    const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramId)
        .maybeSingle()

    if (userError) throw userError
    if (!user) return { kind: 'missing-user' }
    if (!user.recommended_direction) return { kind: 'missing-direction' }

    const miniAppUrl = await createMiniAppLaunchUrl(user, '')

    const { data: course, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('direction', user.recommended_direction)
        .maybeSingle()

    if (courseError) throw courseError
    if (!course) {
        return {
            kind: 'ok',
            directionLabel: user.recommended_direction,
            totalLessons: 0,
            completedLessons: 0,
            nextLesson: null,
            activeToday: user.last_active_date === getTodayIso(),
            miniAppUrl
        }
    }

    const [{ data: lessons, error: lessonsError }, { data: progressRows, error: progressError }] = await Promise.all([
        supabase
            .from('lessons')
            .select('id, title, order_num')
            .eq('course_id', course.id)
            .order('order_num'),
        supabase
            .from('user_progress')
            .select('lesson_id')
            .eq('user_id', user.id)
            .eq('completed', true)
    ])

    if (lessonsError) throw lessonsError
    if (progressError) throw progressError

    const completedLessonIds = (progressRows ?? []).map((row) => row.lesson_id)
    const nextLesson = (lessons ?? []).find((lesson, index) => {
        const done = completedLessonIds.includes(lesson.id)
        const prevDone = index === 0 || completedLessonIds.includes(lessons[index - 1]?.id)
        return !done && prevDone
    }) ?? null

    return {
        kind: 'ok',
        directionLabel: course.title ?? course.name ?? user.recommended_direction,
        totalLessons: lessons?.length ?? 0,
        completedLessons: completedLessonIds.length,
        nextLesson,
        activeToday: user.last_active_date === getTodayIso(),
        miniAppUrl
    }
}
