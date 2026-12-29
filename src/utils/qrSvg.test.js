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
import {qrSvg} from './qrSvg.js'

function darkSquares({path}) {
    const dark = new Set()
    for (const [, x, y, width] of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
        for (let i = 0; i < Number(width); i++) dark.add(`${Number(x) + i},${y}`)
    }
    return dark
}

test('the code has a clear border and its three corner markers', () => {
    const svg = qrSvg('https://sqmgr.com/pool/abc/join?invite=xyz')
    const [x, y, width, height] = svg.viewBox.split(' ').map(Number)
    assert.deepEqual([x, y], [-4, -4])
    assert.equal(width, height)

    const count = width - 8
    const dark = darkSquares(svg)
    for (const [left, top] of [[0, 0], [count - 7, 0], [0, count - 7]]) {
        for (let i = 0; i < 7; i++) {
            assert.ok(dark.has(`${left + i},${top}`))
            assert.ok(dark.has(`${left},${top + i}`))
        }
        assert.ok(!dark.has(`${left + 1},${top + 1}`))
        assert.ok(dark.has(`${left + 3},${top + 3}`))
    }
})

test('longer text gets a bigger code', () => {
    const size = text => Number(qrSvg(text).viewBox.split(' ')[2])
    assert.ok(size('x'.repeat(200)) > size('x'))
})
