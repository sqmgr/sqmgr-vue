/*
Copyright 2027 Tom Peters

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

import {payoutPeriods} from './gameScores.js'

/**
 * The payout config a game uses, or null when nothing says: nobody is asked about
 * a game that was typed in, and numbers that stay the same can pay any period.
 */
function payoutConfigOf(pool, grid) {
    if (grid.payoutConfig) return grid.payoutConfig
    const hasRotation = pool.numberSetConfig && pool.numberSetConfig !== 'standard'
    return hasRotation || grid.bdlEventId ? pool.numberSetConfig || 'standard' : null
}

/**
 * The payouts a pool can set: one for each period that any of its games pays, in
 * playing order. Has all of them when a game's settings don't say which it pays.
 *
 * The 2nd quarter and halftime are the same moment, so they share the "half" payout.
 *
 * @param {Object} pool
 * @param {Object[]} grids - The pool's games
 * @returns {{isKnown: boolean, periods: {key: string, label: string}[]}}
 */
export function payoutSettings(pool, grids) {
    const configs = (grids || []).map(grid => payoutConfigOf(pool, grid))
    const isKnown = configs.length > 0 && !configs.includes(null)
    const paid = new Set(configs.filter(Boolean).flatMap(payoutPeriods))
    const pays = (...keys) => !isKnown || keys.some(key => paid.has(key))

    return {
        isKnown,
        periods: [
            pays('q1') && {key: 'q1', label: '1st quarter'},
            pays('q2', 'half') && {key: 'half', label: paid.has('q2') && !paid.has('half') ? '2nd quarter' : 'Halftime'},
            pays('q3') && {key: 'q3', label: '3rd quarter'},
            pays('final') && {key: 'final', label: 'Final'},
        ].filter(Boolean),
    }
}
