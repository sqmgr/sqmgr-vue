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

// The first loads the second, which is where the reports are
export const ANALYTICS_IDS = ['UA-145250985-1', 'G-WT1R2QDLY9']

const scriptId = 'analytics'

/**
 * Loads Google Analytics, once. Only call this for visitors who allowed it.
 */
export function startAnalytics(win) {
    ANALYTICS_IDS.forEach((id) => delete win[`ga-disable-${id}`])

    if (win.document.getElementById(scriptId)) {
        return
    }

    win.dataLayer = win.dataLayer || []
    // Google's script only reads the arguments object, not an array
    win.gtag = function () {
        win.dataLayer.push(arguments)
    }
    win.gtag('js', new Date())
    win.gtag('config', ANALYTICS_IDS[0])

    const script = win.document.createElement('script')
    script.id = scriptId
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_IDS[0]}`
    win.document.head.appendChild(script)
}

/**
 * Turns Google Analytics off, if it was on, and removes its cookies.
 */
export function stopAnalytics(win) {
    ANALYTICS_IDS.forEach((id) => {
        win[`ga-disable-${id}`] = true
    })

    // They're set on the main domain, including from beta
    const domain = win.location.hostname.split('.').slice(-2).join('.')
    win.document.cookie.split('; ')
        .map((cookie) => cookie.split('=')[0])
        .filter((name) => /^_(ga|gid|gat)/.test(name))
        .forEach((name) => {
            win.document.cookie = `${name}=; max-age=0; path=/; domain=${domain}`
        })
}
