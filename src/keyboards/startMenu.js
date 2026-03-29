import { InlineKeyboard } from 'grammy'
import { buttonLabels } from '../messages/labels.js'

export function buildStartMenuKeyboard() {
    return new InlineKeyboard()
        .text(buttonLabels.start, 'start_onboarding')
        .text(buttonLabels.howItWorks, 'start_how_it_works')
        .row()
        .text(buttonLabels.whatYouGet, 'start_what_you_get')
        .text(buttonLabels.demoResult, 'start_demo_result')
        .row()
        .text(buttonLabels.support, 'support_menu')
}

export function buildIntroBackKeyboard() {
    return new InlineKeyboard()
        .text(buttonLabels.start, 'start_onboarding')
        .text(buttonLabels.mainMenu, 'start_menu')
}

export function buildOnboardingReadyKeyboard() {
    return new InlineKeyboard()
        .text(buttonLabels.continue, 'start_onboarding_now')
        .text(buttonLabels.mainMenu, 'start_menu')
}
