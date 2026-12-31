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
import {applyPageHead, pageHead} from './pageHead.js'

const page = {path: '/about', title: 'About', description: 'About us'}

// Just enough of a document for applyPageHead
function fakeDocument() {
    const element = () => ({
        attributes: {},
        setAttribute(name, value) {
            this.attributes[name] = value
        },
    })
    const elements = new Map()
    for (const selector of [
        'meta[name="description"]', 'meta[property="og:title"]', 'meta[property="og:description"]',
        'meta[property="og:url"]', 'meta[name="twitter:title"]', 'meta[name="twitter:description"]',
    ]) {
        elements.set(selector, element())
    }

    const canonical = 'link[rel="canonical"]'
    return {
        title: '',
        querySelector: selector => elements.get(selector) ?? null,
        createElement: () => ({...element(), remove: () => elements.delete(canonical)}),
        head: {appendChild: link => elements.set(canonical, link)},
        content: selector => elements.get(selector).attributes.content,
        canonical: () => elements.get(canonical)?.attributes.href ?? null,
    }
}

test('a public page has its own title and canonical address', () => {
    assert.deepEqual(pageHead({page}), {
        title: 'About',
        description: 'About us',
        url: 'https://sqmgr.com/about',
        canonical: 'https://sqmgr.com/about',
    })
})

test('other pages keep their title and have no canonical address', () => {
    assert.equal(pageHead({title: 'Login'}).title, 'Login - SqMGR')
    assert.equal(pageHead({title: 'Login'}).canonical, null)
    assert.equal(pageHead().title, 'SqMGR - The Football Squares Pool Manager')
})

test('moving between pages updates every tag', () => {
    const document = fakeDocument()

    applyPageHead(document, {page})
    assert.equal(document.title, 'About')
    assert.equal(document.content('meta[name="description"]'), 'About us')
    assert.equal(document.content('meta[property="og:title"]'), 'About')
    assert.equal(document.content('meta[property="og:description"]'), 'About us')
    assert.equal(document.content('meta[property="og:url"]'), 'https://sqmgr.com/about')
    assert.equal(document.content('meta[name="twitter:title"]'), 'About')
    assert.equal(document.content('meta[name="twitter:description"]'), 'About us')
    assert.equal(document.canonical(), 'https://sqmgr.com/about')

    applyPageHead(document, {page: {...page, path: '/terms'}})
    assert.equal(document.canonical(), 'https://sqmgr.com/terms')

    applyPageHead(document, {title: 'Login'})
    assert.equal(document.title, 'Login - SqMGR')
    assert.equal(document.content('meta[property="og:url"]'), 'https://sqmgr.com/')
    assert.equal(document.canonical(), null)
})
