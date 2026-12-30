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
import {recordArrival, withSource} from './arrival.js'

function setup(record = async () => {}) {
    const saved = new Map(), sent = []
    return {
        sent,
        arrive: source => recordArrival({
            token: 'abc',
            source,
            record: (...args) => {
                sent.push(args)
                return record()
            },
            storage: {getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value)},
        }),
    }
}

test('links say where they were shown', () => {
    assert.equal(withSource('https://sqmgr.com/pool/abc', 'qr'), 'https://sqmgr.com/pool/abc?via=qr')
    assert.equal(withSource('https://sqmgr.com/pool/abc/join?invite=x', 'flyer'), 'https://sqmgr.com/pool/abc/join?invite=x&via=flyer')
})

test('an arrival is recorded once', async () => {
    const {arrive, sent} = setup()
    await arrive('qr')
    await arrive('link')
    assert.deepEqual(sent, [['abc', 'arrived', 'qr']])
})

test('anything else in the link is ignored', async () => {
    const {arrive, sent} = setup()
    await arrive('<script>')
    await arrive(undefined)
    assert.deepEqual(sent, [])
})

test('a failure is quiet, and tried again next time', async () => {
    const {arrive, sent} = setup(async () => {
        throw new Error('offline')
    })
    await arrive('qr')
    await arrive('qr')
    assert.equal(sent.length, 2)
})
