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

function gridsLabel(count) {
    return count === 1 ? '1 grid was' : `${count} grids were`
}

/**
 * Describes the result of linking a season or the playoffs to a pool.
 *
 * @param {Object} result - The API response: how many games were given a grid
 *   (created), how many of those reused the pool's empty grid (replaced), and
 *   how many games already had one (skipped)
 * @param {Object} text
 * @param {string} text.added - Completes "3 grids were added ...", e.g. "for the rest of the season"
 * @param {string} text.nothingNew - The sentence used when every game was already in the pool
 * @returns {string}
 */
export function linkSummary(result, {added, nothingNew}) {
    const created = result?.created || 0
    const skipped = result?.skipped || 0

    if (created === 0) {
        return `${nothingNew} ${gridsLabel(skipped)} skipped.`
    }

    let summary
    if (result.replaced) {
        const gamesLabel = created === 1 ? '1 game' : `${created} games`
        const verbPhrase = created === 1 ? 'A grid was set up' : 'Grids were set up'
        summary = `${verbPhrase} for ${gamesLabel} (your existing empty grid was used for the first game).`
    } else {
        summary = `${gridsLabel(created)} added ${added}.`
    }

    if (skipped > 0) {
        summary += ` ${gridsLabel(skipped)} skipped because the game was already in this pool.`
    }

    return summary
}
