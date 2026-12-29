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
import {gameSummary, inviteLink, inviteMessage, isGameSetUp, mailtoLink, smsLink, withLink} from './invite.js'

const game = {
    name: 'Rivertown vs. Lakeside',
    label: '',
    awayTeamName: 'Rivertown',
    homeTeamName: 'Lakeside',
    eventDate: '2027-02-14T00:00:00Z',
}
const newGrid = {
    name: 'Away Team vs. Home Team',
    label: '',
    awayTeamName: 'Away Team',
    homeTeamName: 'Home Team',
    eventDate: '0001-01-01T00:00:00Z',
}

test('one game is named with its date', () => {
    assert.deepEqual(gameSummary([game]), {game: 'Rivertown vs. Lakeside', date: 'Sunday, February 14'})
})

test('placeholder teams and missing dates are left out', () => {
    assert.deepEqual(gameSummary([newGrid]), {game: '', date: ''})
    assert.deepEqual(gameSummary([{...newGrid, label: 'Championship'}]), {game: 'Championship', date: ''})
    assert.deepEqual(gameSummary([]), {game: '', date: ''})
    assert.deepEqual(gameSummary(null), {game: '', date: ''})
})

test('several games are counted', () => {
    assert.deepEqual(gameSummary([game, newGrid]), {game: '2 games', date: ''})
})

test('a grid is set up once either team is named', () => {
    assert.equal(isGameSetUp(newGrid), false)
    assert.equal(isGameSetUp(game), true)
    assert.equal(isGameSetUp({...newGrid, homeTeamName: 'Lakeside'}), true)
})

test('the invite is only in the link when the pool needs a password', () => {
    const open = {token: 'abc', passwordRequired: false}
    const locked = {token: 'abc', passwordRequired: true}
    assert.equal(inviteLink('https://sqmgr.com', open, 'xyz'), 'https://sqmgr.com/pool/abc')
    assert.equal(inviteLink('https://sqmgr.com', open, null), 'https://sqmgr.com/pool/abc')
    assert.equal(inviteLink('https://sqmgr.com', locked, 'xyz'), 'https://sqmgr.com/pool/abc/join?invite=xyz')
    assert.equal(inviteLink('https://sqmgr.com', locked, null), null)
})

test('the message says what the pool is for', () => {
    assert.equal(
        inviteMessage('Booster Club Squares', gameSummary([game])),
        'Grab a square in Booster Club Squares! Rivertown vs. Lakeside, Sunday, February 14. '
        + 'Tap the link, pick a square, and add your name. No account needed.',
    )
    assert.equal(
        inviteMessage('Booster Club Squares', gameSummary([newGrid])),
        'Grab a square in Booster Club Squares! Tap the link, pick a square, and add your name. No account needed.',
    )
})

test('the link goes on its own line at the end', () => {
    assert.equal(withLink(' Join us! ', 'https://x.test/a'), 'Join us!\nhttps://x.test/a')
    assert.equal(withLink('  ', 'https://x.test/a'), 'https://x.test/a')
})

test('text survives in sms and mailto links', () => {
    const text = 'Fun & games: 100% free?\nhttps://x.test/join?invite=a&b=1'
    assert.equal(decodeURIComponent(smsLink(text).slice('sms:?&body='.length)), text)

    const mail = new URL(mailtoLink('Squares & more', text))
    assert.equal(mail.searchParams.get('subject'), 'Squares & more')
    assert.equal(mail.searchParams.get('body'), text.replace('\n', '\r\n'))
})
