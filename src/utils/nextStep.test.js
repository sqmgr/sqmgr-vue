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
import {nextStep} from './nextStep.js'

const pool = {}
const undrawn = {homeNumbers: null, awayNumbers: null}
const drawn = {homeNumbers: [1], awayNumbers: [1]}
const open = {state: 'unclaimed'}
const claimed = {state: 'claimed'}
const paid = {state: 'paid-full'}

test('invite, then lock, then draw, then payments', () => {
    assert.deepEqual(nextStep({pool, grid: undrawn, squares: {1: claimed, 2: open}, isLocked: false}), {key: 'invite', open: 1})
    assert.deepEqual(nextStep({pool, grid: undrawn, squares: {1: claimed, 2: claimed}, isLocked: false}), {key: 'lock'})
    assert.deepEqual(nextStep({pool, grid: undrawn, squares: {1: claimed, 2: open}, isLocked: true}), {key: 'draw'})
    assert.deepEqual(nextStep({pool, grid: drawn, squares: {1: claimed, 2: paid}, isLocked: true}), {key: 'payments', unpaid: 1})
})

test('payments only come up for organizers who track them', () => {
    const squares = {1: claimed, 2: claimed}
    assert.equal(nextStep({pool, grid: drawn, squares, isLocked: true}), null)
    assert.deepEqual(nextStep({pool: {squarePrice: 500}, grid: drawn, squares, isLocked: true}), {key: 'payments', unpaid: 2})
})

test('nothing is next when it is all done', () => {
    assert.equal(nextStep({pool, grid: drawn, squares: {1: paid}, isLocked: true}), null)
    assert.equal(nextStep({pool: {archived: true}, grid: undrawn, squares: {1: open}, isLocked: false}), null)
    assert.equal(nextStep({pool, grid: undrawn, squares: {}, isLocked: false}), null)
    assert.equal(nextStep({pool, grid: null, squares: {1: claimed}, isLocked: true}), null)
})
