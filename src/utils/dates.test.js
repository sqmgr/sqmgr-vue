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
import {formatDate, formatDateTime, formatEventDate, isDateSet} from './dates.js'

test('a date that was never set is empty', () => {
    for (const date of ['0001-01-01T00:00:00Z', '0000-12-31T19:03:58-04:56', '0001-01-01T05:30:00+05:30', null, undefined, 'nonsense']) {
        assert.equal(isDateSet(date), false, `${date}`)
        assert.equal(formatEventDate(date), '')
        assert.equal(formatDate(date), '')
        assert.equal(formatDateTime(date), '')
    }
})

test('a game keeps its day in every time zone', () => {
    assert.equal(formatEventDate('2027-02-14T00:00:00Z', 'en-US'), 'Feb 14, 2027')
})

test('the day of a moment has no time', () => {
    assert.equal(formatDate('2026-12-25T18:00:00Z', 'en-US'), 'Dec 25, 2026')
})

test('a moment has no seconds', () => {
    const text = formatDateTime('2027-01-01T18:04:33Z', 'en-US')
    assert.match(text, /2027/)
    assert.doesNotMatch(text, /33/)
})
