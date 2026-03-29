import { InlineKeyboard } from 'grammy'
import { buttonLabels } from '../messages/labels.js'

export function buildResultActionsKeyboard(miniAppUrl) {
    const keyboard = new InlineKeyboard()
        .text(buttonLabels.roadmap, 'result_roadmap')
        .text(buttonLabels.dailyPlan, 'result_daily_plan')
        .row()
        .text(buttonLabels.weakAreas, 'result_weak_areas')
        .text(buttonLabels.retake, 'result_retake')

    if (miniAppUrl) {
        keyboard.row().webApp(buttonLabels.miniAppOpen, miniAppUrl)
    }

    keyboard.row().text(buttonLabels.mainMenu, 'start_menu')
    return keyboard
}
