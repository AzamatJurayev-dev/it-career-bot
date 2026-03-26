export const questions = [
    {
        text: "🎨 Yangi ilova o'rnatsangiz, birinchi nima qilasiz?",
        options: [
            { text: "Dizaynini va ranglarini ko'raman",        scores: { uiux: 3, frontend: 1 } },
            { text: "Kodini va texnik tuzilishini o'rganaman", scores: { frontend: 3, qa: 1 } },
            { text: "Xato va nosozliklarni qidiraman",         scores: { qa: 3 } },
            { text: "Kontentini va postlarini o'qiyman",       scores: { smm: 3, data: 1 } },
        ]
    },
    {
        text: "💡 Qaysi faoliyat sizga ko'proq yoqadi?",
        options: [
            { text: "Chiroyli narsalar chizish va yaratish",   scores: { uiux: 3, frontend: 2 } },
            { text: "Tartibli jadvallar va hisobotlar",        scores: { data: 3, qa: 1 } },
            { text: "Ijtimoiy tarmoqlarda kontent yozish",     scores: { smm: 3 } },
            { text: "Dastur yozish va muammo hal qilish",      scores: { frontend: 3, qa: 2 } },
        ]
    },
    {
        text: "🔍 Ishda qaysi sifat sizga xos?",
        options: [
            { text: "Diqqatli va tartibli",                   scores: { qa: 3, data: 2 } },
            { text: "Ijodkor va estetik did bor",              scores: { uiux: 3, smm: 2 } },
            { text: "Texnik va mantiqiy fikrlayman",           scores: { frontend: 3, qa: 1 } },
            { text: "Kommunikabel va faol",                   scores: { smm: 3, uiux: 1 } },
        ]
    },
    {
        text: "📱 Qaysi dastur yoki sayt sizga yoqadi?",
        options: [
            { text: "Figma, Canva — dizayn dasturlari",        scores: { uiux: 3, smm: 1 } },
            { text: "Instagram, Telegram — kontent platformalar", scores: { smm: 3 } },
            { text: "Excel, Google Sheets — jadvallar",        scores: { data: 3, qa: 1 } },
            { text: "VS Code, GitHub — kod yozish",            scores: { frontend: 3 } },
        ]
    },
    {
        text: "🎯 Kelajakda qanday ish qilmoqchisiz?",
        options: [
            { text: "Veb-saytlar va ilovalar yaratish",        scores: { frontend: 3, uiux: 1 } },
            { text: "Dasturlarni test qilib, xatolarini topish", scores: { qa: 3 } },
            { text: "Brendlar uchun kontent va reklama",       scores: { smm: 3 } },
            { text: "Ma'lumotlarni to'plab, tartibga solish",  scores: { data: 3 } },
        ]
    },
    {
        text: "⏰ Qanday ish uslubini afzal ko'rasiz?",
        options: [
            { text: "Aniq vazifalar, tekshirish-ro'yxatlar",  scores: { qa: 3, data: 2 } },
            { text: "Erkin ijod, o'zim rejalashtiram",        scores: { uiux: 3, smm: 2 } },
            { text: "Jamoada ishlash, muloqot",               scores: { smm: 2, frontend: 2 } },
            { text: "Mustaqil chuqur o'rganish",              scores: { frontend: 3, data: 1 } },
        ]
    },
    {
        text: "🚀 Qaysi biri sizni ko'proq qiziqtiradi?",
        options: [
            { text: "Pixel-perfect interfeys yaratish",       scores: { uiux: 3, frontend: 2 } },
            { text: "Ma'lumotlar bazasi va jadvallar",        scores: { data: 3 } },
            { text: "Subscribed, like, follower o'stirish",   scores: { smm: 3 } },
            { text: "Ssenariylar yozib, dasturni sinash",     scores: { qa: 3, data: 1 } },
        ]
    },
]

export const directions = {
    frontend: "Frontend Developer",
    uiux:     "UI/UX Designer",
    qa:       "QA Engineer",
    smm:      "SMM Specialist",
    data:     "Data Entry Specialist",
}