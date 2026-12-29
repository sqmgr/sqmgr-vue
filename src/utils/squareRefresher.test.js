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
import {squareRefresher} from './squareRefresher.js'

const open = {state: 'unclaimed', claimant: ''}
const claimed = {squareId: 2, state: 'claimed', claimant: 'Sam'}

function page() {
    const requests = []
    const state = {squares: {1: open, 2: open}}
    const refresh = squareRefresher({
        token: 'abc',
        load: () => new Promise(resolve => requests.push(resolve)),
        get: () => state.squares,
        set: squares => state.squares = squares,
    })
    return {state, requests, refresh}
}

test('a claimed square shows before the squares load again', () => {
    const {state, refresh} = page()
    refresh({token: 'abc', square: claimed})
    assert.equal(state.squares[2].claimant, 'Sam')
    assert.equal(state.squares[1], open)
})

test('a square from another pool is ignored', () => {
    const {state, refresh} = page()
    refresh({token: 'other', square: claimed})
    assert.equal(state.squares[2], open)
})

test('events without a square load the squares again', async () => {
    const {state, requests, refresh} = page()
    const done = refresh(true)
    requests[0]({1: open, 2: claimed})
    await done
    assert.equal(state.squares[2], claimed)
})

test('an older response does not replace a newer one', async () => {
    const {state, requests, refresh} = page()
    const older = refresh(true)
    const newer = refresh(true)
    requests[1]({1: open, 2: claimed})
    requests[0]({1: open, 2: open})
    await Promise.all([older, newer])
    assert.equal(state.squares[2], claimed)
})

test('a response from before a claim does not undo it', async () => {
    const {state, requests, refresh} = page()
    const before = refresh(true)
    refresh({token: 'abc', square: claimed})
    requests[0]({1: open, 2: open})
    await before
    assert.equal(state.squares[2].claimant, 'Sam')
})

test('an earlier response still counts when a later request is lost', async () => {
    const {state, requests, refresh} = page()
    const earlier = refresh(true)
    refresh(true)
    requests[0]({1: open, 2: claimed})
    await earlier
    assert.equal(state.squares[2], claimed)
})
