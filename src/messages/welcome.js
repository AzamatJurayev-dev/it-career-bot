export function getWelcomeMessage(fullName) {
    return (
        `Assalomu alaykum, ${fullName}.\n\n` +
        `IT Career Bot sizga qaysi IT yo'nalish ko'proq mos kelishini aniqlashga yordam beradi.\n\n` +
        `Bu bot endigina boshlayotganlar, yo'nalishini topa olmayotganlar va o'qishni tartibli boshlamoqchi bo'lganlar uchun yaratilgan.`
    )
}

export function getWelcomeDetailsMessage() {
    return (
        `Siz bu yerda oddiy savol-javob emas, balki yo'naltiruvchi onboardingdan o'tasiz.\n\n` +
        `Yakunda sizga mos yo'nalish, nima uchun aynan shu yo'nalish mosligi, keyingi qadamlar va amaliy tavsiyalarni olasiz.\n\n` +
        `Onboarding odatda 3-4 daqiqa vaqt oladi.`
    )
}

export function getStartReadyMessage() {
    return `Agar tayyor bo'lsangiz, onboardingni boshlaymiz.`
}

export function getWhatYouGetClosingMessage() {
    return `Natijani olgach, xohlasangiz mini-app ichida yo'l xaritasi va keyingi qadamlarni ham ochasiz.`
}

export function getOnboardingReadyMessage() {
    return `Tayyor bo'lsangiz, birinchi savolga o'tamiz.`
}

export function getHowItWorksMessages() {
    return [
        `1-bosqich: qiziqishlaringiz, maqsadingiz va hozirgi holatingizni qisqa savollar orqali tushunamiz.`,
        `2-bosqich: javoblaringiz asosida sizga eng mos IT yo'nalishlarini solishtiramiz.`,
        `3-bosqich: yakunda tavsiya, qisqa yo'l xaritasi va keyingi o'qish qadamingizni beramiz.`
    ]
}

export function getWhatYouGetMessages() {
    return [
        `Yakunda siz eng mos IT yo'nalishni olasiz.`,
        `Nega aynan shu yo'nalish sizga mos ekanini sodda tushuntirib beramiz.`,
        `Kuchli tomonlaringiz, rivojlantirish kerak bo'lgan joylar va keyingi amaliy qadamlarni ko'rasiz.`
    ]
}

export function getDemoResultMessage() {
    return (
        `Namuna natija:\n\n` +
        `Sizga mos yo'nalish: *Frontend dasturchi*\n` +
        `Moslik sababi: sizda amaliy fikrlash, vizual natijani tez ko'rish istagi va mahsulot bilan ishlashga qiziqish kuchli.\n\n` +
        `Keyingi fokus:\n` +
        `- HTML va CSS asoslari\n` +
        `- JavaScript boshlang'ich tushunchalari\n` +
        `- 7 kunlik start yo'li`
    )
}

export function getOnboardingTransitionMessages() {
    return [
        `Ajoyib. Endi sizni yaxshiroq tushunish uchun bir nechta qisqa savol beraman.`,
        `Bu imtihon emas va noto'g'ri javob yo'q.`,
        `Maqsad: sizga eng mos o'qish yo'lini topish.`
    ]
}
