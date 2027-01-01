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

// scrollPosition tells the router where to put the page after a navigation.
// Returning false leaves it where it is.
export function scrollPosition(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return {el: to.hash}

    // Same page with different filters, sorting or page number
    if (to.path === from.path && to.fullPath !== from.fullPath) return false

    return {left: 0, top: 0}
}
