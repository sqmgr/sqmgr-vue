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

// Grids without a date have the zero date, which is in the year 1
function hasDate(grid) {
    return new Date(grid.eventDate).getUTCFullYear() > 1
}

function hasTeams(grid) {
    return !(grid.homeTeamName === 'Home Team' && grid.awayTeamName === 'Away Team')
}

/**
 * Whether the organizer has said what a grid is for, instead of leaving the
 * placeholder team names.
 */
export function isGameSetUp(grid) {
    return hasTeams(grid)
}

/**
 * What a pool is for, to show people who haven't seen it: its game and the day
 * it is played, or the number of games when there are several. Either part can
 * be empty.
 */
export function gameSummary(grids) {
    if (!grids || grids.length === 0) return {game: '', date: ''}
    if (grids.length > 1) return {game: `${grids.length} games`, date: ''}

    const grid = grids[0]
    return {
        game: hasTeams(grid) ? grid.name : grid.label || '',
        date: hasDate(grid)
            // The date is stored as midnight UTC
            ? new Date(grid.eventDate).toLocaleDateString('en-US', {
                weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC',
            })
            : '',
    }
}

/**
 * The link that gets a player into a pool. A pool that needs a password needs
 * an invite in the link; returns null until that has loaded.
 */
export function inviteLink(origin, pool, inviteToken) {
    if (!pool.passwordRequired) return `${origin}/pool/${pool.token}`
    if (!inviteToken) return null
    return `${origin}/pool/${pool.token}/join?invite=${encodeURIComponent(inviteToken)}`
}

/**
 * The message to start from when inviting players. The link is not included.
 */
export function inviteMessage(poolName, {game, date}) {
    const what = [game, date].filter(Boolean).join(', ')
    return [
        `Grab a square in ${poolName}!`,
        what && `${what}.`,
        'Tap the link, pick a square, and add your name. No account needed.',
    ].filter(Boolean).join(' ')
}

/**
 * Adds the link after the message. It goes on its own line at the end because
 * messaging apps only show a preview of a link they can pick out.
 */
export function withLink(message, link) {
    return message.trim() ? `${message.trim()}\n${link}` : link
}

export function smsLink(text) {
    // iOS reads the body after an &, and Android after a ?
    return `sms:?&body=${encodeURIComponent(text)}`
}

export function mailtoLink(subject, text) {
    // Mail programs expect a carriage return in line breaks
    const body = text.replace(/\r?\n/g, '\r\n')
    return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
