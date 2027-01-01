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
import {formatMoney, parseMoney} from './money.js'

test('formatMoney leaves out empty cents', () => {
    assert.equal(formatMoney(1000), '$10')
    assert.equal(formatMoney(1050), '$10.50')
    assert.equal(formatMoney(125000), '$1,250')
})

test('parseMoney reads what people type', () => {
    assert.equal(parseMoney('$1,250.50'), 125050)
    assert.equal(parseMoney(' 10 '), 1000)
    assert.equal(parseMoney('.5'), 50)
    assert.equal(parseMoney('0.29'), 29)
    assert.equal(parseMoney(''), 0)
    assert.equal(parseMoney(null), 0)
    for (const text of ['ten', '-5', '1.234', '5 each', '.']) {
        assert.equal(parseMoney(text), null, text)
    }
})
