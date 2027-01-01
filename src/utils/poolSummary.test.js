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
import {gameName, needsPlayers, poolDate, poolStatus} from './poolSummary.js'

test('a pool is labeled with its state', () => {
    assert.equal(poolStatus({state: 'open', archived: false}).name, 'Open')
    assert.equal(poolStatus({state: 'locked', archived: false}).name, 'Locked')
    assert.equal(poolStatus({state: 'final', archived: false}).name, 'Final')
})

test('a pool archived from the active list is labeled as archived', () => {
    assert.equal(poolStatus({state: 'final', archived: true}, false).name, 'Archived')
})

test('the archived list shows states, except open', () => {
    assert.equal(poolStatus({state: 'final', archived: true}, true).name, 'Final')
    assert.equal(poolStatus({state: 'open', archived: true}, true).name, 'Archived')
    // it was just unarchived
    assert.equal(poolStatus({state: 'open', archived: false}, true).name, 'Open')
})

test('a game label that repeats the pool name is left out', () => {
    const name = pool => gameName({name: pool, game: {name: 'Week 17 : Bills vs. Dolphins'}})
    assert.equal(name('Week 17'), 'Bills vs. Dolphins')
    assert.equal(name('week 17 '), 'Bills vs. Dolphins')
    assert.equal(name('Office pool'), 'Week 17 : Bills vs. Dolphins')
})

test('a game with no label shows its teams', () => {
    assert.equal(gameName({name: 'Week 9', game: {name: 'Bills vs. Vikings'}}), 'Bills vs. Vikings')
    assert.equal(gameName({name: 'Week 9', game: null}), 'No game picked yet')
})

test('a pool with several games shows how many, and which one the date is for', () => {
    const pool = {name: 'Office', gameCount: 8, game: {name: 'Bills vs. Dolphins', eventDate: '2027-01-03T00:00:00Z'}}
    assert.equal(gameName(pool), '8 games')
    assert.equal(gameName({...pool, game: null}), '8 games')
    assert.equal(gameName({...pool, gameCount: 1}), 'Bills vs. Dolphins')
    assert.equal(poolDate({...pool, state: 'open'}, 'en-US'), 'Next game Sun, Jan 3')
    assert.equal(poolDate({...pool, state: 'final'}, 'en-US'), 'Last game Jan 3, 2027')
})

test('a coming game has a weekday, and a finished one has a year', () => {
    const game = {name: 'Bills vs. Dolphins', eventDate: '2027-01-03T00:00:00Z'}
    assert.equal(poolDate({state: 'open', game}, 'en-US'), 'Sun, Jan 3')
    assert.equal(poolDate({state: 'final', game}, 'en-US'), 'Jan 3, 2027')
})

test('a pool with no game shows when it was created', () => {
    const pool = {state: 'open', game: null, created: '2026-12-30T17:00:00Z'}
    assert.equal(poolDate(pool, 'en-US', new Date('2027-01-02T17:00:00Z')), 'Created Dec 30')
    assert.equal(poolDate(pool, 'en-US', new Date('2028-01-02T17:00:00Z')), 'Created Dec 30, 2026')
})

test('a game with no date shows none', () => {
    assert.equal(poolDate({state: 'open', game: {name: 'Week 1', eventDate: null}, created: '2026-12-30T17:00:00Z'}, 'en-US'), '')
})

test('only an open pool without claims needs players', () => {
    assert.equal(needsPlayers({state: 'open', archived: false, claimedSquares: 0}), true)
    assert.equal(needsPlayers({state: 'open', archived: false, claimedSquares: 3}), false)
    assert.equal(needsPlayers({state: 'locked', archived: false, claimedSquares: 0}), false)
    assert.equal(needsPlayers({state: 'open', archived: true, claimedSquares: 0}), false)
})
