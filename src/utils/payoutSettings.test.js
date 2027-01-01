/*
Copyright 2027 Tom Peters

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
import {payoutSettings} from './payoutSettings.js'

const keys = (pool, grids) => payoutSettings(pool, grids).periods.map(period => period.key)
const labels = (pool, grids) => payoutSettings(pool, grids).periods.map(period => period.label)
const ALL = ['q1', 'half', 'q3', 'final']
const same = {numberSetConfig: 'standard'}

test('a game pays what its own settings say', () => {
    assert.deepEqual(keys(same, [{bdlEventId: 5, payoutConfig: 'hf'}]), ['half', 'final'])
    assert.deepEqual(keys(same, [{bdlEventId: 5, payoutConfig: 'standard'}]), ['final'])
    assert.deepEqual(keys({numberSetConfig: '123f'}, [{bdlEventId: 5, payoutConfig: 'hf'}]), ['half', 'final'])
})

test('a game without its own setting pays when the pool draws numbers', () => {
    assert.deepEqual(keys({numberSetConfig: 'hf'}, [{}]), ['half', 'final'])
    assert.deepEqual(keys({numberSetConfig: '123f'}, [{}]), ALL)
    assert.deepEqual(keys(same, [{bdlEventId: 5}]), ['final'])
})

test('every period is there when a game does not say which it pays', () => {
    assert.deepEqual(payoutSettings(same, [{}]).isKnown, false)
    assert.deepEqual(keys(same, [{}]), ALL)
    assert.deepEqual(keys(same, [{bdlEventId: 5, payoutConfig: 'hf'}, {}]), ALL)
    assert.deepEqual(keys(same, []), ALL)
    assert.deepEqual(keys(same, null), ALL)
})

test('a pool with several games has every period that any of them pays', () => {
    const grids = [{bdlEventId: 5, payoutConfig: 'standard'}, {bdlEventId: 6, payoutConfig: 'hf'}]
    assert.deepEqual(keys(same, grids), ['half', 'final'])
    assert.equal(payoutSettings(same, grids).isKnown, true)
})

test('halftime is called the 2nd quarter when the games pay quarters', () => {
    const quarters = {bdlEventId: 5, payoutConfig: '123f'}
    assert.deepEqual(labels(same, [quarters]), ['1st quarter', '2nd quarter', '3rd quarter', 'Final'])
    assert.equal(labels(same, [quarters, {bdlEventId: 6, payoutConfig: 'hf'}])[1], 'Halftime')
})
