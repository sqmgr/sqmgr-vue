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

// The order a period's score is taken in: the end of the 1st quarter,
// halftime, the end of the 3rd quarter, and the end of the game. This mirrors
// periodMoment in the API, which scores each paid period with the first set of
// the pool's rotation taken at or after it.
const PERIOD_MOMENT = {q1: 1, q2: 2, half: 2, q3: 3, q4: 4, final: 4, all: 4}

function setTypesFor(config, key) {
    return config?.numberSetConfigs?.find(c => c.key === key)?.setTypes || []
}

/**
 * Returns the sets a pool's number rotation draws that no paid period of a
 * game uses, so their numbers can never decide a winner. Payouts that pay more
 * often than the rotation draws (such as "Same" numbers with quarterly payouts)
 * reuse numbers and return nothing.
 *
 * @param {Object} config - The sqmgr config object
 * @param {string} rotation - The pool's number set config (e.g. '123f')
 * @param {string} payout - The game's payout config (e.g. 'standard')
 * @returns {string[]} Set types such as ['q1', 'q2', 'q3']
 */
export function unusedRotationSets(config, rotation, payout) {
    if (!rotation || rotation === 'standard' || !payout) {
        return []
    }

    const sets = setTypesFor(config, rotation)
    const used = new Set()
    for (const period of setTypesFor(config, payout)) {
        const set = sets.find(s => PERIOD_MOMENT[s] >= PERIOD_MOMENT[period])
        if (set) {
            used.add(set)
        }
    }

    return sets.filter(s => !used.has(s))
}

/**
 * Joins set types into a readable list of long labels,
 * e.g. "1st Quarter, 2nd Quarter and 3rd Quarter".
 */
export function periodList(config, setTypes) {
    const labels = setTypes.map(s => config?.numberSetTypeInfos?.[s]?.longLabel || s)
    if (labels.length <= 1) {
        return labels.join('')
    }
    return `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`
}

/**
 * The label the game settings use for a payout config ("Final only" for the
 * 'standard' config, whose rotation label is "Same").
 */
export function payoutLabel(config, payout) {
    if (!payout || payout === 'standard') {
        return 'Final only'
    }
    return config?.numberSetConfigs?.find(c => c.key === payout)?.label || payout
}
