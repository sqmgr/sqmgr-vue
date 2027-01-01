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

const stateNames = {
    open: 'Open',
    locked: 'Locked',
    final: 'Final',
}

// poolStatus returns the label for a pool in a list of either active or
// archived pools. A pool that has just been archived says so, since it stays in
// the active list until the next fetch. So does an archived pool that never
// finished, which would otherwise look like it still takes claims.
export function poolStatus(pool, showingArchived = false) {
    if (pool.archived && (!showingArchived || pool.state === 'open')) {
        return {key: 'archived', name: 'Archived'}
    }

    return {key: pool.state, name: stateNames[pool.state]}
}

// gameName returns the name of a pool's game, or how many games it has if there
// are several. The API puts the game's label
// before the teams, which is left out when it only repeats the pool's name.
export function gameName(pool) {
    if (pool.gameCount > 1) {
        return `${pool.gameCount} games`
    }

    if (!pool.game) {
        return 'No game picked yet'
    }

    const {name} = pool.game
    const separator = name.indexOf(': ')
    const label = name.slice(0, Math.max(separator, 0)).trim()
    return label && label.toLowerCase() === pool.name.trim().toLowerCase()
        ? name.slice(separator + 2)
        : name
}

// poolDate returns the date to show for a pool: when its game is, or when the
// pool was created if there's no game yet. It's empty for a game with no date.
// With several games, it says which one the date is for.
export function poolDate(pool, locale, now = Date.now()) {
    if (!pool.game) {
        const created = new Date(pool.created)
        const options = {month: 'short', day: 'numeric'}
        // the year only matters once the date has come around again
        if (now - created >= 365 * 24 * 60 * 60 * 1000) {
            options.year = 'numeric'
        }
        return `Created ${created.toLocaleDateString(locale, options)}`
    }

    if (!pool.game.eventDate) {
        return ''
    }

    // the date is at midnight UTC, so the local time zone could move it by a day
    const options = pool.state === 'final'
        ? {month: 'short', day: 'numeric', year: 'numeric'}
        : {weekday: 'short', month: 'short', day: 'numeric'}
    const date = new Date(pool.game.eventDate).toLocaleDateString(locale, {...options, timeZone: 'UTC'})
    if (pool.gameCount > 1) {
        return `${pool.state === 'final' ? 'Last' : 'Next'} game ${date}`
    }
    return date
}

// needsPlayers tells whether a pool is open but nobody has claimed a square
export function needsPlayers(pool) {
    return !pool.archived && pool.state === 'open' && pool.claimedSquares === 0
}
