const portfolioByDirection = {
    frontend: [
        'Landing page: responsive va toza UI',
        'Todo app: DOM va local storage bilan',
        'Dashboard UI: cardlar va reusable componentlar'
    ],
    uiux: [
        'Mobile app redesign: before/after case',
        'Landing page wireframe: low to high fidelity',
        'Design system starter: button, input, card'
    ],
    qa: [
        'Test case pack: positive/negative/edge cases',
        'Bug report sample: expected vs actual',
        'Regression checklist: core flow tekshiruvi'
    ],
    smm: [
        '1 haftalik content plan',
        'Brand page audit',
        '3 ta ad creative concept'
    ],
    data: [
        'Cleaned dataset sample',
        'Sales summary report',
        'Accuracy checklist'
    ]
}

export function getPortfolioLines(direction) {
    return portfolioByDirection[direction] ?? [
        '2 ta amaliy ish tayyorlang',
        'Natijani tartibli formatda ko‘rsating',
        'CV yoki portfolio sahifaga qo‘shing'
    ]
}
