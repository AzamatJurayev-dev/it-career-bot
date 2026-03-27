export const questions = [
    {
        text: "Yangi ilova o'rnatsangiz, birinchi nimaga e'tibor berasiz?",
        options: [
            { text: "Interfeys va ranglar uyg'unligiga", scores: { uiux: 3, frontend: 1 } },
            { text: "Kod ishlash tezligi va strukturaga", scores: { frontend: 3, qa: 1 } },
            { text: "Xato chiqadimi-yo'qmi sinab ko'rishga", scores: { qa: 3, data: 1 } },
            { text: "Kontent va foydalanuvchi qiziqishiga", scores: { smm: 3, uiux: 1 } }
        ]
    },
    {
        text: "Qaysi vazifa sizga eng yoqimli tuyuladi?",
        options: [
            { text: "Makettlar chizish va prototip qilish", scores: { uiux: 3, frontend: 1 } },
            { text: "Sayt komponentlarini kodlash", scores: { frontend: 3, qa: 1 } },
            { text: "Test ssenariylari tuzish", scores: { qa: 3, data: 1 } },
            { text: "Post va reklama matni yozish", scores: { smm: 3, uiux: 1 } }
        ]
    },
    {
        text: "Jadval va raqamlar bilan ishlashga munosabatingiz qanday?",
        options: [
            { text: "Yaxshi ko'raman, xatolarni tez topaman", scores: { data: 3, qa: 2 } },
            { text: "Zarurat bo'lsa qilaman", scores: { frontend: 2, smm: 1 } },
            { text: "Ko'proq kreativ ishlar yoqadi", scores: { uiux: 2, smm: 2 } },
            { text: "Analitika chiqarish qiziq", scores: { data: 3, smm: 1 } }
        ]
    },
    {
        text: "Jamoada siz ko'proq qaysi rolni olasiz?",
        options: [
            { text: "Vizual yo'nalishni belgilovchi", scores: { uiux: 3, smm: 1 } },
            { text: "Texnik yechim taklif qiluvchi", scores: { frontend: 3, qa: 1 } },
            { text: "Sifatni tekshiruvchi", scores: { qa: 3, data: 1 } },
            { text: "Targ'ibot va kommunikatsiyani yurituvchi", scores: { smm: 3, uiux: 1 } }
        ]
    },
    {
        text: "Qaysi natija sizni ko'proq ilhomlantiradi?",
        options: [
            { text: "Chiroyli va qulay interfeys", scores: { uiux: 3, frontend: 1 } },
            { text: "Ishlaydigan va tez sayt", scores: { frontend: 3, qa: 1 } },
            { text: "Nolga yaqin bug bilan release", scores: { qa: 3 } },
            { text: "Ko'p ko'rilgan kontent va o'sgan auditoriya", scores: { smm: 3, data: 1 } }
        ]
    },
    {
        text: "Bo'sh vaqtda qaysi kontentni ko'proq kuzatasiz?",
        options: [
            { text: "Dizayn trendlar va case study", scores: { uiux: 3, smm: 1 } },
            { text: "Kodlash tutoriallari", scores: { frontend: 3, qa: 1 } },
            { text: "Texnologiya review va testlar", scores: { qa: 2, data: 2 } },
            { text: "Marketing va growth videolar", scores: { smm: 3, data: 1 } }
        ]
    },
    {
        text: "Muammo chiqsa, odatda qanday yondashasiz?",
        options: [
            { text: "Sababini bosqichma-bosqich tekshiraman", scores: { qa: 3, data: 2 } },
            { text: "Kod yoki funksiyani qayta quraman", scores: { frontend: 3, qa: 1 } },
            { text: "Foydalanuvchi nuqtai nazaridan tahlil qilaman", scores: { uiux: 3, smm: 1 } },
            { text: "Natijani raqamlar bilan o'lchayman", scores: { data: 3, smm: 1 } }
        ]
    },
    {
        text: "Qaysi platforma sizga yaqinroq?",
        options: [
            { text: "Figma / Dribbble", scores: { uiux: 3 } },
            { text: "VS Code / GitHub", scores: { frontend: 3 } },
            { text: "Postman / Test case tools", scores: { qa: 3 } },
            { text: "Meta Business / Telegram analytics", scores: { smm: 3, data: 1 } }
        ]
    },
    {
        text: "Kelajakdagi ish uslubingiz qanday bo'lishini xohlaysiz?",
        options: [
            { text: "Kreativ va vizual loyihalar", scores: { uiux: 3, smm: 1 } },
            { text: "Texnik mahsulotlar ustida chuqur ishlash", scores: { frontend: 3, data: 1 } },
            { text: "Sifat nazorati va barqarorlik", scores: { qa: 3 } },
            { text: "Auditoriya va o'sish strategiyasi", scores: { smm: 3, data: 1 } }
        ]
    },
    {
        text: "Siz uchun eng muhim ko'nikma qaysi?",
        options: [
            { text: "Estetika va UX fikrlash", scores: { uiux: 3 } },
            { text: "Mantiqiy kod yozish", scores: { frontend: 3 } },
            { text: "Diqqat va xatoni tez topish", scores: { qa: 3 } },
            { text: "Kontent va auditoriya bilan ishlash", scores: { smm: 3, data: 1 } }
        ]
    }
]

export const directions = {
    frontend: 'Frontend Developer',
    uiux: 'UI/UX Designer',
    qa: 'QA Engineer',
    smm: 'SMM Specialist',
    data: 'Data Entry Specialist'
}
