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
import {setupSteps} from './setupSteps.js'

const newGrid = {homeTeamName: 'Home Team', awayTeamName: 'Away Team', homeNumbers: null, awayNumbers: null}
const game = {...newGrid, homeTeamName: 'Lakeside', awayTeamName: 'Rivertown'}
const open = {state: 'unclaimed', userId: 0}
const mine = {state: 'claimed', userId: 7}

const newPool = {
    pool: {canChangeNumberSetConfig: true},
    grids: [newGrid],
    squares: {1: open, 2: open},
    otherMembers: 0,
    userId: 7,
}

const done = state => setupSteps(state).filter(step => step.done).map(step => step.key)
const current = state => setupSteps(state).find(step => step.current)?.key

test('a new pool starts with its game', () => {
    assert.deepEqual(done(newPool), ['create'])
    assert.equal(current(newPool), 'game')
})

test('each step leads to the next', () => {
    const withGame = {...newPool, grids: [game]}
    assert.equal(current(withGame), 'claim')

    const withClaim = {...withGame, squares: {1: mine, 2: open}}
    assert.equal(current(withClaim), 'invite')

    const withMember = {...withClaim, otherMembers: 1}
    assert.equal(current(withMember), 'draw')

    const drawn = {...withMember, grids: [{...game, homeNumbers: [0], awayNumbers: [1]}]}
    assert.equal(current(drawn), undefined)
    assert.equal(done(drawn).length, 5)
})

test('a claim by someone else means they were invited', () => {
    const state = {...newPool, grids: [game], squares: {1: {state: 'paid-full', userId: 8}}}
    assert.deepEqual(done(state), ['create', 'game', 'claim', 'invite'])
})

test('numbers drawn per quarter are not in the grid list', () => {
    assert.ok(done({...newPool, pool: {canChangeNumberSetConfig: false}}).includes('draw'))
})

test('a strip has only home numbers', () => {
    assert.ok(done({...newPool, grids: [{...game, homeNumbers: [0]}]}).includes('draw'))
})

test('a skipped step is passed over but not done', () => {
    const state = {...newPool, grids: [game], skipped: ['claim']}
    assert.equal(current(state), 'invite')
    assert.deepEqual(done(state), ['create', 'game'])
})

test('the organizer can say the invites are sent', () => {
    const state = {...newPool, grids: [game], squares: {1: mine}, skipped: ['invite']}
    assert.ok(done(state).includes('invite'))
    assert.equal(current(state), 'draw')
})

test('a step done out of order stays done', () => {
    const state = {...newPool, squares: {1: mine}}
    assert.deepEqual(done(state), ['create', 'claim'])
    assert.equal(current(state), 'game')
})
