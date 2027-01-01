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

import ModalController from "@/controllers/ModalController"
import sqmgrClient from "@/models/sqmgrClient"

const confirm = (title, description, opts, request, onUpdated) => ModalController.showPrompt(title, description, {
    ...opts,
    action: () => {
        ModalController.hide()
        request()
            .then(onUpdated)
            .catch(err => ModalController.showError(err))
    },
})

/** Asks before locking a pool's squares. onUpdated gets the pool from the API. */
export function lockSquares(token, squares, onUpdated) {
    const open = Object.values(squares || {}).filter(square => square.state === 'unclaimed').length

    confirm('Lock the squares?', 'Players can no longer claim or give up a square. You can open them again later.', {
        actionButton: 'Lock Squares',
        warning: open > 0 ? `${open} ${open === 1 ? 'square is' : 'squares are'} still open.` : undefined,
    }, () => sqmgrClient.lockPool(token), onUpdated)
}

export function unlockSquares(token, onUpdated) {
    confirm('Open the squares again?', 'Players will be able to claim and give up squares.', {
        actionButton: 'Open Squares',
    }, () => sqmgrClient.unlockPool(token), onUpdated)
}
