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

import test from 'node:test'
import assert from 'node:assert/strict'
import {
    gameClock, nextPayout, numbersForPeriod, payoutFor, periodScores, periodWinner, pointsUntil, squareNumbers, winningNow, winningSquare,
} from './gameScores.js'

const live = {
    league: 'nfl', status: 'in_progress', period: 3, clock: '2:41', homeScore: 17, awayScore: 24,
    homeQ1: 7, homeQ2: 3, homeQ3: 7, awayQ1: 0, awayQ2: 14, awayQ3: 10,
}
const finished = {...live, status: 'final', period: 4, homeScore: 20, awayScore: 24, homeQ4: 3, awayQ4: 0}
const ordered = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const reversed = [...ordered].reverse()

test('periodScores adds up the periods that pay and are over', () => {
    const scores = (event, payout) => periodScores(event, payout).map(({key, home, away}) => [key, home, away])

    assert.deepEqual(scores(live, '123f'), [['q1', 7, 0], ['q2', 10, 14]])
    assert.deepEqual(scores(live, 'hf'), [['half', 10, 14]])
    assert.deepEqual(scores(live, 'standard'), [])
    assert.deepEqual(scores({...live, clock: '0:00', statusDetail: 'End of 3rd Quarter'}, '123f').at(-1), ['q3', 17, 24])
    assert.deepEqual(scores({...live, period: 2, statusDetail: 'Halftime'}, 'hf'), [['half', 10, 14]])
    assert.deepEqual(scores({...live, period: 2}, 'hf'), [])
    assert.deepEqual(scores(finished, 'standard'), [['final', 20, 24]])
    assert.deepEqual(scores(finished, '123f').map(score => score[0]), ['q1', 'q2', 'q3', 'final'])
    assert.deepEqual(scores({status: 'scheduled'}, '123f'), [])
    assert.deepEqual(periodScores(null, '123f'), [])
})

test('periodScores knows that college basketball plays halves', () => {
    const event = {league: 'ncaab', status: 'in_progress', period: 2, homeQ1: 31, awayQ1: 28, homeQ2: 4, awayQ2: 6, homeScore: 35, awayScore: 34}
    assert.deepEqual(periodScores(event, 'hf').map(({home, away}) => [home, away]), [[31, 28]])
})

test('nextPayout is the first period that is not over', () => {
    assert.equal(nextPayout(live, '123f'), 'q3')
    assert.equal(nextPayout(live, 'hf'), 'final')
    assert.equal(nextPayout(live, undefined), 'final')
    assert.equal(nextPayout(finished, '123f'), null)
})

test('gameClock says where the game is', () => {
    assert.equal(gameClock(live), '2:41 · 3rd')
    assert.equal(gameClock({...live, clock: ''}), '3rd')
    assert.equal(gameClock({...live, statusDetail: 'Halftime'}), 'Halftime')
    assert.equal(gameClock({...live, statusDetail: 'End of Period'}), 'End of 3rd')
    assert.equal(gameClock({...live, statusDetail: 'End of 3rd Quarter'}), 'End of 3rd Quarter')
    assert.equal(gameClock({...live, period: 5}), '2:41 · OT')
    assert.equal(gameClock({...live, period: 6}), '2:41 · OT2')
    assert.equal(gameClock({...live, league: 'ncaab', period: 2}), '2:41 · 2nd Half')
})

// The same cases as the API's tests of CalculateWinningSquare
test('winningSquare finds the square for a score', () => {
    const numbers = {home: ordered, away: ordered}
    assert.equal(winningSquare('std100', numbers, 17, 24), 48)
    assert.equal(winningSquare('roll100', numbers, 17, 24), 48)
    assert.equal(winningSquare('std50', numbers, 17, 24), 24)
    assert.equal(winningSquare('std25', numbers, 17, 24), 14)
    assert.equal(winningSquare('std100', {home: reversed, away: ordered}, 0, 0), 10)
    assert.equal(winningSquare('strip10', {home: reversed}, 17, 24), 9)
    assert.equal(winningSquare('std100', {home: null, away: null}, 0, 0), null)
})

test('squareNumbers is the reverse of winningSquare', () => {
    const numbers = {home: reversed, away: [3, 1, 4, 5, 9, 2, 6, 8, 7, 0]}
    for (const [type, count] of [['std100', 100], ['std50', 50], ['std25', 25]]) {
        for (let id = 1; id <= count; id++) {
            const {home, away} = squareNumbers(type, numbers, id)
            for (const h of home) {
                for (const a of away) {
                    assert.equal(winningSquare(type, numbers, h, a), id, `${type} square ${id}`)
                }
            }
        }
    }
    assert.deepEqual(squareNumbers('strip10', {home: reversed}, 1), {home: [9], away: null})
    assert.equal(squareNumbers('std100', {home: null, away: null}, 1), null)
})

test('numbersForPeriod uses the set drawn for that moment or later', () => {
    const sets = {half: {homeNumbers: ordered, awayNumbers: reversed}, final: {homeNumbers: reversed, awayNumbers: ordered}}
    assert.equal(numbersForPeriod({numberSets: sets}, 'hf', 'q1').home, ordered)
    assert.equal(numbersForPeriod({numberSets: sets}, 'hf', 'q3').home, reversed)
    assert.equal(numbersForPeriod({homeNumbers: ordered, awayNumbers: ordered}, 'standard', 'q1').home, ordered)
    // Drawn before number rotations existed
    assert.equal(numbersForPeriod({homeNumbers: ordered, awayNumbers: ordered}, '123f', 'final').home, ordered)
})

test('winningNow follows the score of a live game', () => {
    const grid = {bdlEvent: live, payoutConfig: '123f', homeNumbers: ordered, awayNumbers: ordered}
    const pool = {gridType: 'std100', numberSetConfig: 'standard'}

    assert.deepEqual(winningNow(grid, pool), {squareId: 48, period: 'q3'})
    assert.equal(winningNow({...grid, bdlEvent: finished}, pool), null)
    assert.equal(winningNow({...grid, bdlEvent: null}, pool), null)
    assert.equal(winningNow({...grid, homeNumbers: null, awayNumbers: null}, pool), null)
})

test('pointsUntil counts up to the next matching digit', () => {
    assert.equal(pointsUntil(17, [7]), 0)
    assert.equal(pointsUntil(17, [4]), 7)
    assert.equal(pointsUntil(17, [4, 9]), 2)
})

test('payoutFor treats the 2nd quarter and halftime as one', () => {
    assert.equal(payoutFor({payouts: {half: 5000}}, 'q2'), 5000)
    assert.equal(payoutFor({payouts: {half: 5000}}, 'half'), 5000)
    assert.equal(payoutFor({payouts: {half: 5000}}, 'final'), 0)
    assert.equal(payoutFor({}, 'final'), 0, 'the API does not send payouts yet')

    const pool = {payouts: {final: 5000}, gamePayouts: {7: {half: 100}}}
    assert.equal(payoutFor(pool, 'final', {id: 7}), 0, 'a game with its own payouts only pays those')
    assert.equal(payoutFor(pool, 'q2', {id: 7}), 100)
    assert.equal(payoutFor(pool, 'final', {id: 8}), 5000)
})

test('periodWinner finds the final under either name', () => {
    assert.equal(periodWinner({winningSquares: {all: 12}}, 'final'), 12)
    assert.equal(periodWinner({winningSquares: {q1: 3, final: 9}}, 'final'), 9)
    assert.equal(periodWinner({}, 'q1'), null)
})
