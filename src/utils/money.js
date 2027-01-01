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

/** Shows cents as dollars, without the cents when there are none */
export function formatMoney(cents) {
    return (cents / 100).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    })
}

/** Reads what someone typed, such as "$1,250.50", as cents. Returns null if it isn't an amount. */
export function parseMoney(text) {
    const cleaned = String(text ?? '').replace(/[$,\s]/g, '')
    if (cleaned === '') return 0
    return /^(\d+\.?\d{0,2}|\.\d{1,2})$/.test(cleaned) ? Math.round(parseFloat(cleaned) * 100) : null
}
