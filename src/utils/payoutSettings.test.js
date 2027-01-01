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
import {payoutGroups, payoutSettings, paysOnChoices} from './payoutSettings.js'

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

test('payouts are only grouped by game when one has its own', () => {
    const games = ['A', 'B', 'C'].map((name, i) => ({id: i + 1, name, bdlEventId: 5, payoutConfig: 'hf'}))
    const pool = {...same, payouts: {half: 1000, final: 5000}, gamePayouts: {}}
    const shown = (pool, grids) => payoutGroups(pool, grids).map(({title, payouts}) => [title, ...payouts.map(payout => payout.amount)])

    assert.deepEqual(shown(pool, games), [['', 1000, 5000]])
    assert.deepEqual(shown({...pool, gamePayouts: undefined}, games), [['', 1000, 5000]], 'from an older API')

    const different = {...pool, gamePayouts: {2: {final: 9000}}}
    assert.deepEqual(shown(different, games), [['B', 9000], ['Other games', 1000, 5000]])
    assert.deepEqual(shown(different, games.slice(0, 2)), [['B', 9000], ['A', 1000, 5000]])
    assert.deepEqual(shown(different, [games[1]]), [['', 9000]], "on the game's own page")
    assert.deepEqual(shown(different, [games[0]]), [['', 1000, 5000]])

    assert.deepEqual(shown({...pool, gamePayouts: {1: {}, 2: {final: 1}}}, games.slice(0, 2)), [['A'], ['B', 1]])
    assert.deepEqual(shown({...pool, payouts: {}}, games), [])
    assert.deepEqual(shown({...pool, payouts: {}}, [games[0]]), [])
    assert.deepEqual(shown(pool, null), [['', 1000, 5000]])
})

test('a period that only some games pay says how many', () => {
    const notes = (...grids) => payoutSettings(same, grids).periods.map(({key, note}) => [key, note])
    const final = {bdlEventId: 5}, halves = {bdlEventId: 6, payoutConfig: 'hf'}, quarters = {bdlEventId: 7, payoutConfig: '123f'}

    assert.deepEqual(notes(halves, final, final, final, final, final), [['half', '1 of 6 games'], ['final', '']])
    assert.deepEqual(notes(halves, quarters), [['q1', '1 of 2 games'], ['half', ''], ['q3', '1 of 2 games'], ['final', '']])
    assert.deepEqual(notes(halves, halves), [['half', ''], ['final', '']])
    assert.deepEqual(notes(quarters).map(([, note]) => note), ['', '', '', ''])
    // A game that was typed in can pay any of them
    assert.deepEqual(notes({}, final), [['q1', '1 of 2 games'], ['half', '1 of 2 games'], ['q3', '1 of 2 games'], ['final', '']])
})

test('a game starts out paying when the pool draws numbers', () => {
    const initial = (rotation, game) => paysOnChoices({numberSetConfig: rotation}, game).initial
    const linked = {isLinked: true, league: 'nfl'}, typedIn = {isLinked: false}

    assert.deepEqual(paysOnChoices(same, linked), {options: ['standard', 'hf', '123f'], initial: 'standard'})
    assert.equal(initial('hf', linked), 'hf')
    assert.equal(initial('123f', linked), '123f')
    assert.equal(initial(undefined, linked), 'standard')
    assert.deepEqual(paysOnChoices({numberSetConfig: '123f'}, {isLinked: true, league: 'ncaab'}), {options: ['standard', 'hf'], initial: 'hf'})

    assert.deepEqual(paysOnChoices(same, typedIn), {options: ['', 'standard', 'hf', '123f'], initial: ''})
    assert.deepEqual(paysOnChoices({numberSetConfig: 'hf'}, typedIn), {options: ['standard', 'hf', '123f'], initial: 'hf'})
})
