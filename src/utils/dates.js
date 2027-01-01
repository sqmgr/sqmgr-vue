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

const DATE = {month: 'short', day: 'numeric', year: 'numeric'}
const DATE_TIME = {month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'}

// The API sends the year 1 (or 0, for dates in New York time) for a date that isn't set
const parse = date => {
    const parsed = new Date(date ?? NaN)
    return parsed.getUTCFullYear() > 1 ? parsed : null
}

/** Whether a date from the API was ever set */
export const isDateSet = date => parse(date) !== null

/** The day of a game, which the API sends as midnight UTC. Empty if it isn't set. */
export const formatEventDate = (date, locale) =>
    parse(date)?.toLocaleDateString(locale, {...DATE, timeZone: 'UTC'}) ?? ''

/** The day of a moment in the visitor's time zone. Empty if it isn't set. */
export const formatDate = (date, locale) => parse(date)?.toLocaleDateString(locale, DATE) ?? ''

/** A moment in the visitor's time zone, without seconds. Empty if it isn't set. */
export const formatDateTime = (date, locale) => parse(date)?.toLocaleString(locale, DATE_TIME) ?? ''
