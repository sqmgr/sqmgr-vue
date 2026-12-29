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

/**
 * Keeps a page's squares up to date after SQUARE_UPDATED events.
 *
 * load fetches all of the pool's squares, get returns the ones on the page and
 * set replaces them. The returned function handles an event. A square that comes
 * with the event is shown right away, whatever happens to the request that follows.
 */
export function squareRefresher({token, load, get, set}) {
    let sent = 0 // the number of requests
    let shown = 0 // the request that the page is showing

    return event => {
        const squares = get()
        if (event?.square && event.token === token && squares) {
            const {square} = event
            set({...squares, [square.squareId]: {...squares[square.squareId], ...square}})
            // Requests from before this square changed don't have it
            shown = sent
        }

        // Responses can arrive out of order, so skip any older than what is shown
        const request = ++sent
        return load().then(res => {
            if (request > shown) {
                shown = request
                set(res)
            }
        })
    }
}
