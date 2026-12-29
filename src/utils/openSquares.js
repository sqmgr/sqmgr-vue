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
 * The IDs of the squares that can still be claimed, lowest first.
 */
export function openSquareIds(squares) {
    return Object.entries(squares)
        .filter(([, square]) => square.state === 'unclaimed')
        .map(([id]) => Number(id))
        .sort((a, b) => a - b)
}

/**
 * Picks one of the open squares at random. Leaves out `not` when it can, so
 * that asking again always moves to another square. Returns null if none are open.
 */
export function randomOpenSquare(squares, not = null, random = Math.random) {
    const open = openSquareIds(squares)
    const others = open.filter(id => id !== not)
    const choices = others.length > 0 ? others : open
    return choices.length > 0 ? choices[Math.floor(random() * choices.length)] : null
}
