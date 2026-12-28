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
import {linkSummary} from './linkSummary.js'

const text = {added: 'for the playoffs', nothingNew: 'Every upcoming playoff game is already in this pool.'}

test('added grids are counted', () => {
    assert.equal(linkSummary({created: 13, replaced: 0, skipped: 0}, text), '13 grids were added for the playoffs.')
    assert.equal(linkSummary({created: 1, replaced: 0, skipped: 0}, text), '1 grid was added for the playoffs.')
})

test('reusing the empty grid is explained', () => {
    assert.equal(
        linkSummary({created: 13, replaced: 1, skipped: 0}, text),
        'Grids were set up for 13 games (your existing empty grid was used for the first game).',
    )
    assert.equal(
        linkSummary({created: 1, replaced: 1, skipped: 0}, text),
        'A grid was set up for 1 game (your existing empty grid was used for the first game).',
    )
})

test('games already in the pool are reported', () => {
    assert.equal(
        linkSummary({created: 2, replaced: 0, skipped: 1}, text),
        '2 grids were added for the playoffs. 1 grid was skipped because the game was already in this pool.',
    )
    assert.equal(
        linkSummary({created: 0, replaced: 0, skipped: 13}, text),
        'Every upcoming playoff game is already in this pool. 13 grids were skipped.',
    )
})

test('a missing result is treated as nothing added', () => {
    assert.equal(linkSummary(null, text), 'Every upcoming playoff game is already in this pool. 0 grids were skipped.')
})
