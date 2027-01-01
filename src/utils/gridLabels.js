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

const GRID_TYPES = {
    std100: '100 squares',
    std50: '50 squares',
    std25: '25 squares',
    roll100: '100 squares with rollover',
    strip10: '10 squares in a row',
}

const ROTATIONS = {
    standard: 'Same numbers all game',
    '123f': 'New numbers each quarter',
    hf: 'New numbers each half',
    '1234': 'New numbers each quarter',
    h4: 'New numbers each half',
}

const PAYOUTS = {
    standard: 'Final score',
    '123f': 'Each quarter and the final',
    hf: 'Halftime and the final',
}

export const gridTypeLabel = type => GRID_TYPES[type] || type

export const rotationLabel = config => ROTATIONS[config] || ROTATIONS.standard

export const payoutLabel = config => PAYOUTS[config] || PAYOUTS.standard
