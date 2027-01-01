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

/** Whether a game's numbers have been drawn */
export const isDrawn = grid => !!(grid.homeNumbers || grid.awayNumbers || Object.keys(grid.numberSets || {}).length)

/**
 * What the organizer should do next: invite players, lock the squares, then draw
 * the numbers. Returns null when nothing is left.
 */
export function nextStep({pool, grid, squares, isLocked}) {
    const all = Object.values(squares || {})
    if (pool.archived || all.length === 0) return null

    const open = all.filter(square => square.state === 'unclaimed').length
    if (!isLocked) {
        return open > 0 ? {key: 'invite', open} : {key: 'lock'}
    }

    // A page with several games has no single grid to draw
    return grid && !isDrawn(grid) ? {key: 'draw'} : null
}
