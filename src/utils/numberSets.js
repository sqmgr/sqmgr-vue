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

const SET_ORDER = ['q1', 'q2', 'q3', 'q4', 'half', 'final']

const ROTATION_SETS = {
    '123f': ['q1', 'q2', 'q3', 'final'],
    'hf': ['half', 'final'],
}

/**
 * The number sets a board shows, in playing order. Before the draw these are
 * the sets the pool's rotation will draw, so the board keeps its shape when the
 * numbers arrive. Returns nothing when the numbers stay the same all game.
 *
 * @param {string} rotation - The pool's number set config (e.g. '123f')
 * @param {Object} grid - The game
 * @returns {string[]} Set types such as ['half', 'final']
 */
export function boardNumberSets(rotation, grid) {
    if (!rotation || rotation === 'standard') {
        return []
    }

    const drawn = SET_ORDER.filter(key => grid?.numberSets?.[key])
    if (drawn.length > 0) {
        return drawn
    }

    // Drawn with a single set of numbers
    if (grid?.homeNumbers || grid?.awayNumbers) {
        return []
    }

    return ROTATION_SETS[rotation] || []
}
