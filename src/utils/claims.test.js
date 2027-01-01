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
import {claimAll, squareNames, stillOpen} from './claims.js'

test('squares are listed in order', () => {
    assert.equal(squareNames([14]), 'Square 14')
    assert.equal(squareNames([27, 14]), 'Squares 14 and 27')
    assert.equal(squareNames(new Set([30, 27, 14])), 'Squares 14, 27 and 30')
})

test('a square that somebody else took does not stop the rest', async () => {
    const taken = new Error('square is already claimed')
    const res = await claimAll([1, 2, 3], async id => {
        if (id === 2) throw taken
    })
    assert.deepEqual(res, {claimed: [1, 3], failed: [2], error: taken})
})

test('squares are claimed one at a time', async () => {
    let running = 0
    await claimAll([1, 2, 3], async () => {
        running++
        assert.equal(running, 1)
        await new Promise(resolve => setTimeout(resolve, 1))
        running--
    })
})

test('picks that were claimed since are dropped', () => {
    const squares = {1: {state: 'unclaimed'}, 2: {state: 'claimed'}}
    assert.deepEqual(stillOpen(new Set([1, 2, 3]), squares), [1])
})
