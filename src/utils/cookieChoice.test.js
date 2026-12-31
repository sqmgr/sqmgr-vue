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

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCookieChoice} from './cookieChoice.js'
import {ANALYTICS_IDS} from './analytics.js'

function fakeWindow({stored = {}, cookies = ''} = {}) {
    const scripts = []
    const written = []
    return {
        scripts,
        written,
        stored,
        location: {hostname: 'beta.sqmgr.com'},
        localStorage: {
            getItem: (key) => stored[key] ?? null,
            setItem: (key, value) => { stored[key] = value },
            removeItem: (key) => { delete stored[key] },
        },
        document: {
            get cookie() { return cookies },
            set cookie(value) { written.push(value) },
            createElement: () => ({}),
            getElementById: (id) => scripts.find((script) => script.id === id) ?? null,
            head: {appendChild: (script) => scripts.push(script)},
        },
    }
}

const isDisabled = (win) => ANALYTICS_IDS.every((id) => win[`ga-disable-${id}`] === true)

test('analytics waits for a choice', () => {
    const win = fakeWindow()
    assert.equal(createCookieChoice(win).value, null)
    assert.equal(win.scripts.length, 0)
    assert.equal(win.dataLayer, undefined)
})

test('the choice from before there was a way to decline is asked again', () => {
    const win = fakeWindow({stored: {cookies: 'true'}})
    assert.equal(createCookieChoice(win).value, null)
    assert.equal(win.scripts.length, 0)
})

test('allowing loads analytics once, and is remembered', () => {
    const win = fakeWindow()
    const choice = createCookieChoice(win)
    choice.allow()
    choice.allow()

    assert.equal(choice.value, 'allowed')
    assert.equal(win.scripts.length, 1)
    assert.match(win.scripts[0].src, /^https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=UA-/)
    assert.deepEqual([...win.dataLayer[1]], ['config', ANALYTICS_IDS[0]])

    const nextVisit = fakeWindow({stored: win.stored})
    assert.equal(createCookieChoice(nextVisit).value, 'allowed')
    assert.equal(nextVisit.scripts.length, 1)
})

test('declining is remembered and loads nothing', () => {
    const win = fakeWindow()
    createCookieChoice(win).decline()

    const nextVisit = fakeWindow({stored: win.stored})
    assert.equal(createCookieChoice(nextVisit).value, 'declined')
    assert.equal(win.scripts.length + nextVisit.scripts.length, 0)
})

test('declining removes analytics cookies and no others', () => {
    const win = fakeWindow({cookies: '_ga=GA1.1.2; _ga_WT1R2QDLY9=GS1; auth0.is.authenticated=true'})
    createCookieChoice(win).decline()

    assert.deepEqual(win.written, [
        '_ga=; max-age=0; path=/; domain=sqmgr.com',
        '_ga_WT1R2QDLY9=; max-age=0; path=/; domain=sqmgr.com',
    ])
})

test('changing the choice turns analytics off until it is allowed again', () => {
    const win = fakeWindow()
    const choice = createCookieChoice(win)
    choice.allow()
    assert.equal(isDisabled(win), false)

    choice.forget()
    assert.equal(choice.value, null)
    assert.equal(isDisabled(win), true)

    choice.allow()
    assert.equal(isDisabled(win), false)
    assert.equal(win.scripts.length, 1)
})
