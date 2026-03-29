export function getDirectionFallbackLabel(directionKey) {
    const labels = {
        frontend: 'Frontend dasturlash',
        uiux: 'UI/UX dizayn',
        qa: 'QA va testlash',
        smm: 'SMM va kontent',
        data: 'Data analytics'
    }

    return labels[directionKey] ?? directionKey
}

export function getResultRecommendationText(result) {
    if (result.confidence >= 40) {
        return "Javoblaringiz bo'yicha sizda ancha aniq yo'nalish ko'rindi."
    }

    if (result.confidence >= 20) {
        return "Moslik yaxshi. Sizga bir nechta yaqin yo'nalishlar bor, lekin bittasi kuchliroq chiqdi."
    }

    return "Sizga bir nechta yo'nalish yaqin chiqdi. Amaliyot davomida aniqroq yo'nalish tezroq ko'rinadi."
}

export function getResultNextActionText(directionKey) {
    if (directionKey === 'frontend') return `HTML, CSS va JavaScript asoslarini boshlab, 7 kunlik start reja bilan yurishni boshlang.`
    if (directionKey === 'qa') return `Bug report, test case va tekshiruv fikrlashiga e'tibor qaratib boshlang.`
    if (directionKey === 'data') return `Excel, tozalash va sodda hisobot tuzish ko'nikmalaridan boshlang.`
    if (directionKey === 'smm') return `Kontent reja, auditoriya va asosiy analitikani yo'lga qo'yishdan boshlang.`
    if (directionKey === 'uiux') return `Wireframe, foydalanuvchi oqimi va sodda prototiplashni boshlang.`
    return `Tavsiya etilgan yo'nalish bo'yicha boshlang'ich reja bilan ishni boshlang.`
}

export function buildResultMessage({
    directionLabel,
    secondDirectionLabel,
    recommendationText,
    topMatches,
    strengths,
    weakAreas,
    nextActionText
}) {
    return (
        `*Natija tayyor*\n\n` +
        `*Sizga eng mos yo'nalish*\n` +
        `${directionLabel}\n\n` +
        `${recommendationText}\n\n` +
        `${secondDirectionLabel ? `*Yaqin ikkinchi yo'nalish*\n${secondDirectionLabel}\n\n` : ''}` +
        `*Top mosliklar*\n` +
        `${topMatches.length ? topMatches.join('\n') : '- Hozircha yetarli ma\'lumot yo\'q'}\n\n` +
        `*Kuchli tomonlar*\n` +
        `${strengths}\n\n` +
        `*Rivojlantirish kerak bo'lgan joylar*\n` +
        `${weakAreas}\n\n` +
        `*Keyingi qadam*\n` +
        `${nextActionText}`
    )
}

export function buildWeakAreasMessage(weakAreas) {
    return (
        `*Rivojlantirish kerak bo'lgan joylar*\n\n${weakAreas}\n\n` +
        `Bu salbiy xulosa emas. Bu siz qaysi mavzularga ko'proq e'tibor qaratishingiz kerakligini ko'rsatadi.`
    )
}

export function getRetakeOnboardingMessage() {
    return (
        `Onboarding qayta boshlanadi.\n\n` +
        `Qisqa savollar bo'ladi va noto'g'ri javob yo'q.`
    )
}

export function getWeakAreasEmptyMessage() {
    return "Buni ko'rish uchun avval onboarding natijasini oling."
}
