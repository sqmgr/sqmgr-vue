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
import {colorOnDark, contrast, textOn} from './teamColors.js'

test('contrast matches WCAG', () => {
    assert.equal(contrast([255, 255, 255], [0, 0, 0]).toFixed(1), '21.0')
    assert.equal(contrast([118, 118, 118], [255, 255, 255]).toFixed(2), '4.54')
})

test('textOn picks the text that is easier to read', () => {
    assert.equal(textOn([0, 51, 141]), '#fff') // Bills blue
    assert.equal(textOn([255, 182, 18]), '#111') // Steelers gold
})

test('colorOnDark skips a color that would disappear', () => {
    assert.equal(colorOnDark('#010101', '#006271'), '#006271') // Jaguars black, then teal
    assert.equal(colorOnDark('#003087', '#C8102E'), '#003087') // Bills blue can be seen
    assert.equal(colorOnDark('#010101', '#000000'), '#010101', 'the second color is no better')
    assert.equal(colorOnDark('#010101', undefined), '#010101')
    assert.equal(colorOnDark(undefined, '#006271'), undefined)
})
