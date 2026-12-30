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

import {isGameSetUp} from './invite.js'

/**
 * The steps to get a pool going. Each has `done`; the first one that is neither
 * done nor skipped has `next`. Nothing records an invite being sent, so
 * skipping that step is how the organizer says they've done it.
 *
 * otherMembers is how many people besides the organizer have joined.
 */
export function setupSteps({grids, squares, otherMembers, userId, skipped = []}) {
    const claimed = Object.values(squares).filter(square => square.state !== 'unclaimed')

    const steps = [
        {key: 'create', done: true},
        {key: 'game', done: grids.some(isGameSetUp)},
        {key: 'claim', done: claimed.length > 0},
        {key: 'invite', done: skipped.includes('invite') || otherMembers > 0 || claimed.some(square => square.userId !== userId)},
    ]

    const next = steps.find(step => !step.done && !skipped.includes(step.key))
    return steps.map(step => ({...step, next: step === next}))
}

/**
 * Whether every step has been done. An organizer saying the invites are sent
 * doesn't count, so that they can go back to the link until someone joins.
 */
export function isSetUp({grids, squares, otherMembers, userId}) {
    return setupSteps({grids, squares, otherMembers, userId}).every(step => step.done)
}
