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

const PAID = 'paid-full'

// Secondary squares of a rollover pool come with the first one, so they aren't paid for
const isPaidFor = square => square.state !== 'unclaimed' && !(square.parentSquareId > 0)

/**
 * Who has paid, one entry per name. Names are all an organizer has for people
 * without an account, so squares claimed as "Dana" and "dana " are together.
 * Those who owe come first.
 */
export function paymentsByPerson(squares, squarePrice = 0) {
    const people = new Map()
    for (const square of Object.values(squares || {}).filter(isPaidFor)) {
        const name = (square.claimant || '').trim() || 'No name'
        const key = name.toLowerCase().replace(/\s+/g, ' ')
        if (!people.has(key)) {
            people.set(key, {key, name, squareIds: [], paidIds: [], partialIds: [], unpaidIds: []})
        }
        const person = people.get(key)
        person.squareIds.push(square.squareId)
        if (square.state === PAID) {
            person.paidIds.push(square.squareId)
        } else {
            person.unpaidIds.push(square.squareId)
            if (square.state === 'paid-partial') person.partialIds.push(square.squareId)
        }
    }

    return [...people.values()]
        .map(person => ({...person, total: person.squareIds.length * squarePrice}))
        .sort((a, b) => (b.unpaidIds.length > 0) - (a.unpaidIds.length > 0) || a.name.localeCompare(b.name))
}

export function paymentTotals(people) {
    const count = key => people.reduce((sum, person) => sum + person[key].length, 0)
    return {squares: count('squareIds'), paid: count('paidIds'), partial: count('partialIds'), unpaid: count('unpaidIds')}
}
