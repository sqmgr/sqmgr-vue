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

/** "Square 14" or "Squares 14, 27 and 30" */
export const squareNames = squareIds => {
    const ids = [...squareIds].sort((a, b) => a - b)
    if (ids.length === 1) return `Square ${ids[0]}`
    return `Squares ${ids.slice(0, -1).join(', ')} and ${ids.at(-1)}`
}

/**
 * Claims squares one after another. Somebody else can take one in the meantime,
 * which doesn't stop the rest.
 */
export const claimAll = async (squareIds, claim) => {
    const claimed = []
    const failed = []
    let error = null
    for (const squareId of squareIds) {
        try {
            await claim(squareId)
            claimed.push(squareId)
        } catch (err) {
            failed.push(squareId)
            error ||= err
        }
    }
    return {claimed, failed, error}
}

/** The picked squares that can still be claimed */
export const stillOpen = (squareIds, squares) =>
    [...squareIds].filter(squareId => squares[squareId]?.state === 'unclaimed')
