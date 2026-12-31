/*
Copyright 2026 Tom Peters

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import {reactive} from 'vue'
import {startAnalytics, stopAnalytics} from './analytics.js'

const storageKey = 'cookie-choice'

/**
 * Whether the visitor allowed analytics cookies: 'allowed', 'declined', or null
 * if they haven't chosen. Analytics only runs while it's 'allowed'.
 */
export function createCookieChoice(win) {
    const choice = reactive({
        value: win.localStorage.getItem(storageKey),

        allow() {
            choice.value = 'allowed'
            win.localStorage.setItem(storageKey, choice.value)
            startAnalytics(win)
        },

        decline() {
            choice.value = 'declined'
            win.localStorage.setItem(storageKey, choice.value)
            stopAnalytics(win)
        },

        // Asks again
        forget() {
            choice.value = null
            win.localStorage.removeItem(storageKey)
            stopAnalytics(win)
        },
    })

    if (choice.value === 'allowed') {
        startAnalytics(win)
    }

    return choice
}
