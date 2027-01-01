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
import {pricingSummary} from './pricingSummary.js'

const squares = (claimed, total = 100) => Object.fromEntries(Array.from({length: total}, (_, i) =>
    [i + 1, {squareId: i + 1, state: i < claimed ? 'claimed' : 'unclaimed'}]))
const now = new Date('2027-01-01T12:00:00Z')
const open = {gridType: 'std100', numberSetConfig: 'standard', locks: '0001-01-01T00:00:00Z'}
const locked = {...open, locks: '2026-12-31T12:00:00Z'}
const quarters = {bdlEventId: 5, payoutConfig: '123f'}
const halves = {bdlEventId: 6, payoutConfig: 'hf'}
const payouts = {q1: 10000, half: 20000, q3: 10000, final: 50000}
const summary = input => pricingSummary({pool: open, grids: [quarters], squares: squares(0), price: 1000, payouts, ...input}, now)

test('what is left over is what all the squares bring in less the payouts', () => {
    assert.deepEqual(summary(), {squares: 100, isPartlyClaimed: false, collected: 100000, payouts: 90000, leftOver: 10000})
    assert.equal(summary({price: 500}).leftOver, -40000)
    assert.equal(summary({price: 900}).leftOver, 0)
})

test('only claimed squares bring in money once the pool is locked', () => {
    const {squares: count, isPartlyClaimed, leftOver} = summary({pool: locked, squares: squares(80)})
    assert.deepEqual([count, isPartlyClaimed, leftOver], [80, true, -10000])
    assert.equal(summary({pool: locked, squares: squares(100)}).isPartlyClaimed, false)
    assert.equal(summary({pool: {...open, locks: '2027-01-02T12:00:00Z'}, squares: squares(80)}).squares, 100)
})

test('each game pays out, for the periods it pays', () => {
    assert.equal(summary({grids: [quarters, quarters]}).payouts, 180000)
    assert.equal(summary({grids: [quarters, halves]}).payouts, 90000 + 70000)
    assert.equal(summary({grids: [{}]}).payouts, 90000, 'a game that was typed in can pay all of them')
})

test('a game with its own payouts pays those instead', () => {
    const grids = [{...quarters, id: 1}, {...quarters, id: 2}]
    assert.equal(summary({grids, gamePayouts: {}}).payouts, 180000)
    assert.equal(summary({grids, gamePayouts: {2: {final: 5000}}}).payouts, 95000)
    assert.equal(summary({grids, gamePayouts: {2: {}}}).payouts, 90000)
})

test('a rollover claim of two squares is paid for once', () => {
    const pairs = squares(100)
    for (let i = 51; i <= 100; i++) pairs[i].parentSquareId = i - 50
    assert.equal(summary({pool: {...open, gridType: 'roll100'}}).squares, 50)
    assert.equal(summary({pool: {...locked, gridType: 'roll100'}, squares: pairs}).squares, 50)
})

test('nothing is counted before the squares load', () => {
    assert.equal(summary({squares: null}).collected, 0)
})
