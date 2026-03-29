export function getProfileMissingMessage() {
    return "Profil topilmadi. Avval /start ni bosing."
}

export function getProfileReloadMessage() {
    return "Profilni topib bo'lmadi. /start ni qayta bosing."
}

export function getDirectionMissingMessage() {
    return "Siz uchun yo'nalish hali aniqlanmagan. Avval testni tugating: /start"
}

export function getMiniAppOpenLabel() {
    return 'Mini-appni ochish'
}

export function getMiniAppContinueLabel() {
    return 'Mini-appda davom etish'
}

export function formatBulletSection(title, lines = []) {
    return `${title}:\n\n${lines.map((line) => `- ${line}`).join('\n')}`
}

export function formatKeyValueSection(title, pairs = []) {
    const body = pairs
        .filter(([, value]) => value !== undefined && value !== null && value !== '')
        .map(([label, value]) => `${label}: ${value}`)
        .join('\n')

    return `${title}:\n\n${body}`
}

export function getFailedToLoadMessage(subject, errorMessage) {
    return `${subject} olishda xato: ${errorMessage}`
}

export function getReminderTimeFormatMessage() {
    return "To'g'ri format: /remind_time 0..23, masalan: /remind_time 19"
}
