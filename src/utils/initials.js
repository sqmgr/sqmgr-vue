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

/**
 * A name short enough for a square on a phone: short names stay whole, "Jordan
 * Smith" becomes "JS" and "Alexandra" becomes "Ale".
 */
export function initials(name) {
    const words = (name || '').trim().split(/[\s._-]+/).filter(Boolean)
    if (words.length === 0) return ''
    if (words.join(' ').length <= 4) return words.join(' ')
    if (words.length === 1) return [...words[0]].slice(0, 3).join('')
    return words.slice(0, 3).map(word => /^\d+$/.test(word) ? word.slice(0, 2) : [...word][0].toUpperCase()).join('')
}
