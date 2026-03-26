import { directions } from './questions.js'

export function calcResult(scores) {
    // Eng baland ballik yo'nalishni topish
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1])
    const topKey  = sorted[0][0]
    const topName = directions[topKey]

    return { key: topKey, name: topName, scores }
}