export function getQuestionIntro(index, total) {
    if (index === 0) {
        return `Boshladik. Avval qiziqishlaringizni tushunamiz.`
    }

    const progress = Math.round(((index + 1) / total) * 100)
    if (progress >= 85) {
        return `Zo'r, deyarli yakuniga yetdik.`
    }

    if (progress >= 55) {
        return `Ajoyib, endi hozirgi uslubingizni aniqlab olamiz.`
    }

    if (progress >= 30) {
        return `Yaxshi ketmoqda, endi maqsadingizga yaqinroq savollarga o'tamiz.`
    }

    return `Davom etamiz, bu javoblar tavsiyani aniqroq qiladi.`
}

export function getQuestionReassurance(index) {
    if (index === 0) return `Qisqa va tabiiy javob bering, eng yaqin variantni tanlash kifoya.`
    if (index === 3) return `Bu yerda to'g'ri yoki noto'g'ri javob yo'q.`
    if (index === 6) return `Juda yaxshi. Endi yo'nalishni yanada aniqroq ajratamiz.`
    return ''
}
