export function calcResult(scores) {
    const entries = Object.entries(scores ?? {})
    if (!entries.length) {
        throw new Error('No scores to calculate result')
    }

    // Eng baland ballik yo'nalishni topish
    const sorted = entries.sort((a, b) => b[1] - a[1])
    const topKey = sorted[0][0]
    const topScore = sorted[0][1]
    const secondKey = sorted[1]?.[0] ?? null
    const secondScore = sorted[1]?.[1] ?? null

    const confidence = topScore > 0
        ? Math.round(((topScore - (secondScore ?? 0)) / topScore) * 100)
        : 0

    return {
        key: topKey,
        topScore,
        secondKey,
        secondScore,
        confidence,
        sorted,
        scores
    }
}
