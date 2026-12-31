// Checks the pages in dist the way a crawler that doesn't run JavaScript sees them.
// Run it after `npm run build` and `npm run prerender`.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { publicPages, sitemapXml, SITE_URL } from '../src/utils/publicPages.js'

const DIST = join(import.meta.dirname, '..', 'dist')
const read = (file) => readFileSync(join(DIST, file), 'utf-8')

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' }
const decode = (text) => text.replace(/&[#\w]+;/g, (entity) => ENTITIES[entity] ?? entity)

const all = (html, pattern) => [...html.matchAll(pattern)].map((match) => decode(match[1]))
const meta = (html, name) => all(html, new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`, 'g'))

// The text in the page's own part of the document, without the header and footer
function mainText(html) {
    const main = html.match(/<main[^>]*>(.*)<\/main>/s)?.[1] ?? ''
    return decode(main.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
}

for (const { path, title, description } of publicPages) {
    test(`${path} has its text and metadata`, () => {
        const html = read(join(path, 'index.html'))
        const url = SITE_URL + path

        assert.deepEqual(all(html, /<title>([^<]*)<\/title>/g), [title])
        assert.deepEqual(all(html, /<link rel="canonical" href="([^"]*)"/g), [url])
        assert.deepEqual(meta(html, 'description'), [description])
        assert.deepEqual(meta(html, 'og:title'), [title])
        assert.deepEqual(meta(html, 'og:description'), [description])
        assert.deepEqual(meta(html, 'og:url'), [url])
        assert.deepEqual(meta(html, 'og:image'), [`${SITE_URL}/og-image.png`])
        assert.deepEqual(meta(html, 'robots'), [])

        assert.equal(all(html, /<h1[^>]*>(.*?)<\/h1>/gs).length, 1, 'should have one h1')

        const words = mainText(html).split(' ').length
        assert.ok(words >= 80, `only has ${words} words`)

        assert.doesNotMatch(html, /<style[^>]*id="fa-main"/, 'has the styles of a third-party script')
        assert.doesNotMatch(html, /googletagmanager/, 'loads analytics before the visitor allows it')
    })
}

test('each public page can be reached from another one', () => {
    const linked = new Set(publicPages.flatMap(({ path }) => all(read(join(path, 'index.html')), /<a [^>]*href="(\/[^"#?]*)"/g)))
    for (const { path } of publicPages) {
        assert.ok(linked.has(path), `nothing links to ${path}`)
    }
})

test('structured data on the Super Bowl page matches its text', () => {
    const html = read('resources/super-bowl-squares/index.html')
    const text = mainText(html)
    const data = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
        .flatMap((match) => JSON.parse(match[1]))

    const faq = data.find((item) => item['@type'] === 'FAQPage').mainEntity
    assert.ok(faq.length > 0)
    for (const { name, acceptedAnswer } of faq) {
        assert.ok(text.includes(name), `"${name}" is not on the page`)
        assert.ok(text.includes(acceptedAnswer.text), `the answer to "${name}" is not on the page`)
    }

    assert.ok(text.includes(data.find((item) => item['@type'] === 'Article').headline))
    assert.match(text, /not affiliated with, endorsed by, or sponsored by the NFL/)
    assert.match(text, /do not facilitate wagering or process payments/)
})

test('the app has no page in it, and claims no address', () => {
    const html = read('app.html')
    assert.match(html, /<div id="app"><\/div>/)
    assert.doesNotMatch(html, /rel="canonical"/)
})

test('the "not found" page says so, and claims no address', () => {
    const html = read('404.html')
    assert.deepEqual(all(html, /<title>([^<]*)<\/title>/g), ['Page Not Found - SqMGR'])
    assert.match(mainText(html), /404/)
    assert.doesNotMatch(html, /rel="canonical"/)
})

test('the sitemap lists the public pages, and robots.txt is open and points to it', () => {
    assert.equal(read('sitemap.xml'), sitemapXml())

    const robots = read('robots.txt')
    assert.match(robots, /^User-Agent: \*\nAllow: \/$/m)
    assert.doesNotMatch(robots, /Disallow/i)
    assert.match(robots, /^Sitemap: https:\/\/sqmgr\.com\/sitemap\.xml/m)
})
