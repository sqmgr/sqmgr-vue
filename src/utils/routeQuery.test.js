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
import {keepsScroll} from './routeQuery.js'

const admin = (query = {}) => ({path: '/admin', query})

test('filtering, sorting and clearing filters keep the scroll position', () => {
    assert.equal(keepsScroll(admin({status: 'active'}), admin()), true)
    assert.equal(keepsScroll(admin({status: 'archived'}), admin({status: 'active'})), true)
    assert.equal(keepsScroll(admin({sort: 'name', dir: 'asc'}), admin()), true)
    assert.equal(keepsScroll(admin({tab: 'events'}), admin({tab: 'events', league: 'nfl'})), true)
})

test('filtering from a later page keeps the scroll position', () => {
    assert.equal(keepsScroll(admin({status: 'active'}), admin({page: '3'})), true)
})

test('a new page of results starts from the top', () => {
    assert.equal(keepsScroll(admin({page: '2'}), admin()), false)
    assert.equal(keepsScroll(admin({status: 'active', page: '2'}), admin({status: 'active'})), false)
})

test('a new tab starts from the top', () => {
    assert.equal(keepsScroll(admin({tab: 'users'}), admin()), false)
    assert.equal(keepsScroll(admin({tab: 'users'}), admin({status: 'active'})), false)
})

test('a different or unchanged route starts from the top', () => {
    assert.equal(keepsScroll({path: '/admin/pool/abc', query: {}}, admin({status: 'active'})), false)
    assert.equal(keepsScroll(admin(), admin()), false)
})
