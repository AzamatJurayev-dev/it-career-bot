const roadmapByDirection = {
    frontend: [
        '1-hafta: HTML, CSS, responsive layout',
        '2-hafta: JavaScript basics, DOM, events',
        '3-hafta: mini project va GitHub publish',
        '4-hafta: portfolio, CV, interview practice'
    ],
    uiux: [
        '1-hafta: UX basics, user flow, competitor analysis',
        '2-hafta: wireframe va layout practice',
        '3-hafta: visual design va component system',
        '4-hafta: portfolio case study tayyorlash'
    ],
    qa: [
        '1-hafta: manual QA, bug lifecycle, test case',
        '2-hafta: Postman, smoke va regression test',
        '3-hafta: real product testlash va bug report',
        '4-hafta: CV, docs, interview tayyorgarligi'
    ],
    smm: [
        '1-hafta: audience va content pillars',
        '2-hafta: copywriting, CTA, creative formats',
        '3-hafta: analytics, KPI, A/B test',
        '4-hafta: portfolio va klientga taklif'
    ],
    data: [
        '1-hafta: data cleaning va formatting',
        '2-hafta: filters, sorting, formulas',
        '3-hafta: reporting va accuracy check',
        '4-hafta: sample portfolio va CV update'
    ]
}

export function getRoadmapLines(direction) {
    return roadmapByDirection[direction] ?? [
        '1-hafta: bazani yig‘ish',
        '2-hafta: amaliy mashqlar',
        '3-hafta: kuchsiz joylarni to‘ldirish',
        '4-hafta: CV va interview tayyorgarligi'
    ]
}
