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
import {openSquareIds, randomOpenSquare} from './openSquares.js'

const squares = {
    1: {state: 'claimed'},
    2: {state: 'unclaimed'},
    3: {state: 'paid-full'},
    10: {state: 'unclaimed'},
    11: {state: 'unclaimed'},
}

test('only unclaimed squares are open', () => {
    assert.deepEqual(openSquareIds(squares), [2, 10, 11])
    assert.deepEqual(openSquareIds({}), [])
})

test('a random pick is always open', () => {
    assert.equal(randomOpenSquare(squares, null, () => 0), 2)
    assert.equal(randomOpenSquare(squares, null, () => 0.9999), 11)
})

test('asking again moves to another square', () => {
    assert.equal(randomOpenSquare(squares, 2, () => 0), 10)
    assert.equal(randomOpenSquare(squares, 11, () => 0.9999), 10)
})

test('the last open square can be picked again', () => {
    assert.equal(randomOpenSquare({4: {state: 'unclaimed'}}, 4), 4)
})

test('there is nothing to pick in a full pool', () => {
    assert.equal(randomOpenSquare({1: {state: 'claimed'}}), null)
})
