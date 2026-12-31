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

// poolDate returns the date to show for a pool: when its game is, or when the
// pool was created if there's no game yet. It's empty for a game with no date.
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
    return new Date(pool.game.eventDate).toLocaleDateString(locale, {...options, timeZone: 'UTC'})
}
