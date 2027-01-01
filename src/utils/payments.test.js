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
import {paymentsByPerson, paymentTotals} from './payments.js'

const square = (squareId, claimant, state = 'claimed', more = {}) => ({squareId, claimant, state, ...more})
const squares = Object.fromEntries([
    square(1, 'Dana', 'paid-full'),
    square(2, 'dana ', 'paid-full'),
    square(3, 'Sam', 'paid-partial'),
    square(4, 'Sam', 'paid-full'),
    square(5, 'Alex'),
    square(6, '', 'unclaimed'),
    square(7, 'Alex', 'claimed', {parentSquareId: 5}),
].map(s => [s.squareId, s]))

test('paymentsByPerson groups squares by name, with those who owe first', () => {
    const people = paymentsByPerson(squares, 1000)

    assert.deepEqual(people.map(person => person.name), ['Alex', 'Sam', 'Dana'])
    assert.deepEqual(people[0].squareIds, [5], 'the second square of a rollover claim is free')
    assert.deepEqual(people[1], {key: 'sam', name: 'Sam', squareIds: [3, 4], paidIds: [4], partialIds: [3], unpaidIds: [3], total: 2000})
    assert.deepEqual(people[2].paidIds, [1, 2])
})

test('paymentTotals adds everyone up', () => {
    assert.deepEqual(paymentTotals(paymentsByPerson(squares)), {squares: 5, paid: 3, partial: 1, unpaid: 2})
    assert.deepEqual(paymentTotals(paymentsByPerson(null)), {squares: 0, paid: 0, partial: 0, unpaid: 0})
})
