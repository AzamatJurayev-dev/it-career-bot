export function buildProgressBar(currentIndex, total) {
    const safeTotal = Math.max(total, 1)
    const percent = Math.round((currentIndex / safeTotal) * 100)
    const blocks = 8
    const filled = Math.round((percent / 100) * blocks)
    const bar = `${'█'.repeat(filled)}${'░'.repeat(blocks - filled)}`

    return {
        percent,
        bar
    }
}
