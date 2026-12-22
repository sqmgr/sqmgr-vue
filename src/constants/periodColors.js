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
 * The color of each scoring period, shared by the number bands on the board and
 * the winner highlights. PoolGrid.vue has the same colors as Sass variables.
 */
export const PERIOD_COLORS = {
    q1: '#148db1',    // blue
    half: '#148db1',  // blue
    q2: '#b83b54',    // red
    q3: '#c47a14',    // orange
    q4: '#167f78',    // teal
    final: '#167f78', // teal
    all: '#167f78',   // teal
}
