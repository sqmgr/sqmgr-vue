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

const ROTATION_SETS = {
    '123f': ['q1', 'q2', 'q3', 'final'],
    'hf': ['half', 'final'],
}

const SHORT_LABELS = {q1: '1st', q2: '2nd', q3: '3rd', half: 'Half', final: 'Final'}

// When each period's score is taken: the end of the 1st quarter, halftime, the end
// of the 3rd quarter and the end of the game
const MOMENTS = {q1: 1, q2: 2, half: 2, q3: 3, final: 4}

export const payoutPeriods = config => ROTATION_SETS[config] || ['final']

export const periodShortLabel = period => SHORT_LABELS[period] || period

const usesHalves = event => event.league === 'ncaab'

const statusDetail = event => event.statusDetail?.toLowerCase() || ''

function isPeriodComplete(event, key) {
    if (event.status === 'final') return true
    if (key === 'final') return false

    const period = event.period || 0
    const atEnd = statusDetail(event).includes('end of')
    const atHalftime = statusDetail(event).includes('halftime')

    if (key === 'q1') return period >= 2 || (period === 1 && atEnd)
    if (key === 'q3') return period >= 4 || (period === 3 && atEnd)
    // Halftime comes after one period in sports that play halves
    const last = usesHalves(event) ? 1 : 2
    return period > last || atHalftime || (period === last && atEnd)
}

function scoreAt(event, key) {
    if (key === 'final') {
        return event.homeScore == null ? null : {home: event.homeScore, away: event.awayScore}
    }

    const quarters = usesHalves(event) ? 1 : MOMENTS[key]
    if (event[`homeQ${quarters}`] == null) return null

    const total = team => {
        let sum = 0
        for (let n = 1; n <= quarters; n++) sum += event[`${team}Q${n}`] || 0
        return sum
    }
    return {home: total('home'), away: total('away')}
}

/** The score at the end of each period that pays and is over, in playing order */
export function periodScores(event, payoutConfig) {
    if (!event) return []

    return payoutPeriods(payoutConfig)
        .filter(key => isPeriodComplete(event, key))
        .map(key => ({key, label: periodShortLabel(key), ...scoreAt(event, key)}))
        .filter(score => score.home != null)
}

/** The period that pays next, or null when the game is over */
export function nextPayout(event, payoutConfig) {
    return payoutPeriods(payoutConfig).find(key => !isPeriodComplete(event, key)) || null
}

/** Where the game is, such as "2:41 · 3rd" or "Halftime" */
export function gameClock(event) {
    const period = periodName(event)
    const detail = statusDetail(event)
    if (detail.includes('halftime')) return event.statusDetail
    if (detail.includes('end of')) {
        return /1st|2nd|3rd|4th|ot/.test(detail) ? event.statusDetail : `End of ${period}`
    }
    return [event.clock, period].filter(Boolean).join(' · ')
}

function periodName(event) {
    const {period} = event
    if (!period) return ''

    const names = usesHalves(event) ? ['1st Half', '2nd Half'] : ['1st', '2nd', '3rd', '4th']
    return names[period - 1] || (period - names.length > 1 ? `OT${period - names.length}` : 'OT')
}

/**
 * The numbers a period is scored with, which is the first set drawn for that
 * moment or later. The API picks winners the same way, see winning_squares.go.
 */
export function numbersForPeriod(grid, rotation, key) {
    const set = (ROTATION_SETS[rotation] || []).find(type => MOMENTS[type] >= MOMENTS[key])
    const numbers = grid.numberSets?.[set]
    const {homeNumbers, awayNumbers} = numbers?.homeNumbers ? numbers : grid
    return {home: homeNumbers, away: awayNumbers}
}

// How many numbers of the home and away team each square covers
const SPANS = {std25: [2, 2], std50: [2, 1], strip10: [1, 0]}

/** The square that wins with a score, or null before the numbers are drawn */
export function winningSquare(gridType, {home, away}, homeScore, awayScore) {
    if (gridType === 'strip10') {
        const index = home ? home.indexOf((homeScore + awayScore) % 10) : -1
        return index < 0 ? null : index + 1
    }

    const column = home ? home.indexOf(homeScore % 10) : -1
    const row = away ? away.indexOf(awayScore % 10) : -1
    if (column < 0 || row < 0) return null

    const [homeSpan, awaySpan] = SPANS[gridType] || [1, 1]
    return Math.floor(row / awaySpan) * (10 / homeSpan) + Math.floor(column / homeSpan) + 1
}

/** The numbers that win for a square, or null before they are drawn */
export function squareNumbers(gridType, {home, away}, squareId) {
    if (!home || (gridType !== 'strip10' && !away)) return null
    if (gridType === 'strip10') return {home: [home[squareId - 1]], away: null}

    const [homeSpan, awaySpan] = SPANS[gridType] || [1, 1]
    const columns = 10 / homeSpan
    const column = ((squareId - 1) % columns) * homeSpan
    const row = Math.floor((squareId - 1) / columns) * awaySpan
    return {home: home.slice(column, column + homeSpan), away: away.slice(row, row + awaySpan)}
}

/** The fewest points until a score ends in one of the digits */
export function pointsUntil(score, digits) {
    return Math.min(...digits.map(digit => (digit - score % 10 + 10) % 10))
}

/** The square winning right now, and what it's winning, while a game is on */
export function winningNow(grid, pool) {
    const event = grid?.bdlEvent
    if (event?.status !== 'in_progress' || event.homeScore == null || event.awayScore == null) return null

    const period = nextPayout(event, grid.payoutConfig || pool.numberSetConfig)
    if (!period) return null

    const numbers = numbersForPeriod(grid, pool.numberSetConfig, period)
    const squareId = winningSquare(pool.gridType, numbers, event.homeScore, event.awayScore)
    return squareId && {squareId, period}
}

/** The payouts a game has of its own, or undefined when it pays what the rest of the pool does */
export const ownPayouts = (pool, grid) => pool.gamePayouts?.[grid?.id]

/** What a period of a game pays in cents. The 2nd quarter and halftime are the same moment. */
export const payoutFor = (pool, period, grid = null) => {
    const payouts = ownPayouts(pool, grid) || pool.payouts || {}
    return payouts[period] || (period === 'q2' && payouts.half) || (period === 'half' && payouts.q2) || 0
}

/** The square that won a period, or null. The API calls the final "all" when only it pays. */
export const periodWinner = (grid, period) =>
    grid.winningSquares?.[period] || (period === 'final' && grid.winningSquares?.all) || null
