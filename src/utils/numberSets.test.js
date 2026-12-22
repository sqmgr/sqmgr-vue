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
import {boardNumberSets} from './numberSets.js'

const numbers = {homeNumbers: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], awayNumbers: [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]}

test('drawn sets are listed in playing order', () => {
    assert.deepEqual(
        boardNumberSets('123f', {numberSets: {final: numbers, q3: numbers, q1: numbers, q2: numbers}}),
        ['q1', 'q2', 'q3', 'final'],
    )
    assert.deepEqual(boardNumberSets('hf', {numberSets: {final: numbers, half: numbers}}), ['half', 'final'])
})

test('the rotation decides the sets before the draw', () => {
    for (const grid of [{}, {numberSets: null}, {numberSets: {}, homeNumbers: null, awayNumbers: null}]) {
        assert.deepEqual(boardNumberSets('123f', grid), ['q1', 'q2', 'q3', 'final'])
        assert.deepEqual(boardNumberSets('hf', grid), ['half', 'final'])
    }
})

test('there are no sets when the numbers stay the same all game', () => {
    assert.deepEqual(boardNumberSets('standard', {}), [])
    assert.deepEqual(boardNumberSets(undefined, {}), [])
    assert.deepEqual(boardNumberSets('hf', numbers), [])
})
