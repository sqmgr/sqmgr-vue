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

// The contrast of two colors, from 1 to 21, see https://www.w3.org/TR/WCAG21/#contrast-minimum
const luminance = ([red, green, blue]) => {
    const [r, g, b] = [red, green, blue]
        .map(value => value / 255)
        .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a, b) {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (light + 0.05) / (dark + 0.05)
}

const WHITE = [255, 255, 255]
const BLACK = [17, 17, 17]

/** The text color to put on a background, given as [red, green, blue] */
export const textOn = background => contrast(background, WHITE) >= contrast(background, BLACK) ? '#fff' : '#111'

const SCOREBOARD = [15, 18, 24]

const contrastOnDark = hex => {
    const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || '')
    return match ? contrast(match.slice(1).map(part => parseInt(part, 16)), SCOREBOARD) : 0
}

/** A team's color for the dark scoreboard: its first, or its second when the first is too dark to see */
export const colorOnDark = (first, second) =>
    contrastOnDark(first) > 0 && contrastOnDark(first) < 1.25 && contrastOnDark(second) >= 1.25 ? second : first
