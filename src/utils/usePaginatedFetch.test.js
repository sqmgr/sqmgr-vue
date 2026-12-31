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

import assert from 'node:assert/strict'
import test from 'node:test'
import { usePaginatedFetch } from '../composables/usePaginatedFetch.js'

// returns a fetch function whose requests are settled by hand
function pendingRequests() {
    const requests = []
    return { requests, fetchFn: offset => new Promise((resolve, reject) => requests.push({ offset, resolve, reject })) }
}

test('keeps the current page of data until the next one arrives', async () => {
    const { requests, fetchFn } = pendingRequests()
    const { data, loading, currentPage, fetch, goToPage } = usePaginatedFetch(fetchFn, 10)

    const first = fetch()
    requests[0].resolve('page 1')
    await first

    goToPage(2)
    assert.equal(requests[1].offset, 10)
    assert.equal(loading.value, true)
    assert.equal(data.value, 'page 1')
    assert.equal(currentPage.value, 1)

    requests[1].resolve('page 2')
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(loading.value, false)
    assert.equal(data.value, 'page 2')
    assert.equal(currentPage.value, 2)
})

test('ignores a slow response once a newer request was made', async () => {
    const { requests, fetchFn } = pendingRequests()
    const { data, loading, error, fetch } = usePaginatedFetch(fetchFn, 10)

    const slow = fetch()
    const failing = fetch()
    const latest = fetch()

    requests[0].resolve('stale')
    requests[1].reject(new Error('stale error'))
    await Promise.all([slow, failing])
    assert.equal(data.value, null)
    assert.equal(error.value, null)
    assert.equal(loading.value, true)

    requests[2].resolve('latest')
    await latest
    assert.equal(data.value, 'latest')
    assert.equal(loading.value, false)
})
