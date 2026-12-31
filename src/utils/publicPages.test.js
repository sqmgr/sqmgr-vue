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

import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPage, publicPages, sitemapXml, SITE_URL} from './publicPages.js'

test('each page has its own path, title, and description', () => {
    for (const key of ['path', 'title', 'description']) {
        const values = publicPages.map(page => page[key])
        assert.ok(values.every(Boolean), `a page has no ${key}`)
        assert.equal(new Set(values).size, values.length, `two pages have the same ${key}`)
    }
})

test('titles and descriptions fit in search results', () => {
    for (const {path, title, description} of publicPages) {
        assert.ok(title.length <= 60, `${path} title has ${title.length} characters`)
        assert.ok(description.length <= 160, `${path} description has ${description.length} characters`)
    }
})

test('paths have no trailing slash, as nginx redirects those', () => {
    for (const {path} of publicPages) {
        assert.match(path, /^\/$|^(\/[a-z0-9-]+)+$/)
    }
})

test('private pages are not listed', () => {
    for (const {path} of publicPages) {
        assert.doesNotMatch(path, /^\/(pool|account|guest-account|create|login|callback|oauth|admin)(\/|$)/)
    }
})

test('publicPage finds a page, and rejects one that is not listed', () => {
    assert.equal(publicPage('/about').path, '/about')
    assert.throws(() => publicPage('/account'), /not in the list/)
})

test('the sitemap lists each page once, with a date only when it is known', () => {
    const xml = sitemapXml()
    const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
    assert.deepEqual(locations, publicPages.map(({path}) => SITE_URL + path))

    assert.match(sitemapXml([{path: '/a', updated: '2026-12-31'}]), /<loc>https:\/\/sqmgr\.com\/a<\/loc><lastmod>2026-12-31<\/lastmod>/)
    assert.doesNotMatch(sitemapXml([{path: '/a'}]), /lastmod/)
})
