import { supabase } from '../supabase.js'

function normalizeOption(option) {
    if (!option || typeof option !== 'object') return null
    const text = option.text ?? option.label ?? option.option ?? null
    if (!text) return null

    const scores =
        option.scores ??
        option.weights ??
        option.points ??
        option.score_map ??
        option.direction_scores ??
        {}

    return { text, scores }
}

function normalizeQuestion(row) {
    const text = row.question ?? row.question_text ?? row.text ?? null
    if (!text) return null

    const rawOptions = Array.isArray(row.options) ? row.options : []
    const options = rawOptions.map(normalizeOption).filter(Boolean)
    if (!options.length) return null

    return { text, options }
}

export async function loadOnboardingQuestions() {
    const { data, error } = await supabase
        .from('onboarding_questions')
        .select('*')
        .order('order_num', { ascending: true })

    if (error) {
        throw new Error(`Onboarding questions load failed: ${error.message}`)
    }

    const questions = (data ?? []).map(normalizeQuestion).filter(Boolean)
    if (!questions.length) {
        throw new Error('Onboarding questions are empty or invalid in database')
    }

    return questions
}

