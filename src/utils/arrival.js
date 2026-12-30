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

// How a player can get to a pool. The API only accepts these.
const SOURCES = ['link', 'qr', 'flyer']

/**
 * Marks an invite link with where it's shown, to tell which ways of inviting work.
 */
export function withSource(link, source) {
    return `${link}${link.includes('?') ? '&' : '?'}via=${source}`
}

/**
 * Records how a player got to a pool, once per pool in each browser. `record`
 * sends the event and returns a promise.
 */
export async function recordArrival({token, source, record, storage}) {
    const key = `arrived-${token}`
    if (!SOURCES.includes(source)) return

    try {
        if (storage.getItem(key)) return
        await record(token, 'arrived', source)
        storage.setItem(key, source)
    } catch {
        // It's only for statistics, so never get in the player's way
    }
}
