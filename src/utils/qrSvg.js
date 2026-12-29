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

import qrcode from 'qrcode-generator'

// Phones need a clear border around the code to find it
const QUIET_ZONE = 4

/**
 * Builds a QR code as the parts of an SVG: a path that fills the dark squares,
 * and the viewBox it is drawn in, one unit per square.
 */
export function qrSvg(text) {
    // 0 picks the smallest code that fits. M still scans with 15% of it damaged,
    // such as a creased flyer.
    const code = qrcode(0, 'M')
    code.addData(text)
    code.make()

    const count = code.getModuleCount()
    let path = ''
    for (let row = 0; row < count; row++) {
        for (let col = 0; col < count; col++) {
            if (!code.isDark(row, col)) continue

            const start = col
            while (col + 1 < count && code.isDark(row, col + 1)) col++
            const width = col - start + 1
            path += `M${start} ${row}h${width}v1h-${width}z`
        }
    }

    const size = count + QUIET_ZONE * 2
    return {path, viewBox: `-${QUIET_ZONE} -${QUIET_ZONE} ${size} ${size}`}
}
