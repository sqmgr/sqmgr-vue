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

import {isDateSet} from './dates.js'
import {payoutFor} from './gameScores.js'
import {payoutSettings} from './payoutSettings.js'

// A rollover claim takes two squares, and is paid for once
const isSecondary = square => square.parentSquareId > 0
const isLocked = (pool, now) => isDateSet(pool.locks) && new Date(pool.locks) < now

/**
 * What a pool takes in and pays out at the given price and payouts, in cents.
 *
 * Counts every square until the pool is locked, then only the claimed ones.
 * Each game pays out on its own, for the periods that it pays. Those in gamePayouts
 * pay that instead.
 */
export function pricingSummary({pool, grids, squares, price, payouts, gamePayouts}, now = Date.now()) {
    const all = Object.values(squares || {})
    const claimed = all.filter(square => square.state !== 'unclaimed' && !isSecondary(square)).length
    const size = all.length / (pool.gridType === 'roll100' ? 2 : 1)
    const count = isLocked(pool, now) ? claimed : size

    const payoutTotal = (grids || [])
        .flatMap(grid => payoutSettings(pool, [grid]).periods.map(({key}) => payoutFor({payouts, gamePayouts}, key, grid)))
        .reduce((sum, amount) => sum + amount, 0)

    return {
        squares: count,
        isPartlyClaimed: count < size,
        collected: count * price,
        payouts: payoutTotal,
        leftOver: count * price - payoutTotal,
    }
}
