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
import {initials} from './initials.js'

test('initials fit a name in a small square', () => {
    for (const [name, want] of [
        ['Jordan Smith', 'JS'], ['Dave', 'Dave'], ['Alexandra', 'Ale'], ['Al B', 'Al B'], ['tom peters 12', 'TP12'],
        ['Mary Jo van Dyke', 'MJV'], ['  ', ''], [undefined, ''], ['Élodie Durand', 'ÉD'],
    ]) {
        assert.equal(initials(name), want, name)
    }
})
