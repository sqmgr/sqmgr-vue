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
import { scrollPosition } from './scrollPosition.js'

const at = (path, query = '', hash = '') => ({path, hash, fullPath: path + query + hash})

test('a new page starts at the top', () => {
    assert.deepEqual(scrollPosition(at('/admin/pool/abc'), at('/admin'), null), {left: 0, top: 0})
})

test('filtering or sorting leaves the page where it is', () => {
    assert.equal(scrollPosition(at('/admin', '?sort=name&dir=asc'), at('/admin'), null), false)
    assert.equal(scrollPosition(at('/admin'), at('/admin', '?status=active'), null), false)
})

test('a link to the page you are on goes to the top', () => {
    assert.deepEqual(scrollPosition(at('/'), at('/'), null), {left: 0, top: 0})
})

test('back and forward return to where you were', () => {
    const saved = {left: 0, top: 640}
    assert.equal(scrollPosition(at('/admin'), at('/admin', '?page=2'), saved), saved)
})

test('a link to a section goes to that section', () => {
    assert.deepEqual(scrollPosition(at('/resources', '', '#faq'), at('/resources'), null), {el: '#faq'})
})
