import { createServer } from 'node:http'
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { lookup } from 'mrmime'
import puppeteer from 'puppeteer'
import { publicPages } from '../src/utils/publicPages.js'

const DIST = join(import.meta.dirname, '..', 'dist')
const PORT = 4173

const ORIGIN = `http://localhost:${PORT}`

// Where each page is written. nginx.conf serves 404.html for addresses that don't exist.
const OUTPUTS = [
    ...publicPages.map(({ path }) => ({ route: path, file: join(path, 'index.html') })),
    { route: '/page-not-found', file: '404.html' },
]

function startServer() {
    const fallback = readFileSync(join(DIST, 'index.html'))

    const server = createServer((req, res) => {
        const url = new URL(req.url, `http://localhost:${PORT}`)
        let filePath = join(DIST, url.pathname)

        let body
        try {
            body = readFileSync(filePath)
        } catch {
            // Try with index.html appended (directory)
            try {
                body = readFileSync(join(filePath, 'index.html'))
                filePath = join(filePath, 'index.html')
            } catch {
                // SPA fallback
                body = fallback
                filePath = join(DIST, 'index.html')
            }
        }

        const mime = lookup(extname(filePath)) || 'application/octet-stream'
        res.writeHead(200, { 'Content-Type': mime })
        res.end(body)
    })

    return new Promise((resolve) => {
        server.listen(PORT, () => {
            console.log(`Static server listening on http://localhost:${PORT}`)
            resolve(server)
        })
    })
}

async function prerender() {
    const server = await startServer()

    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })

    // The app without a page in it, for everything that isn't prerendered
    copyFileSync(join(DIST, 'index.html'), join(DIST, 'app.html'))

    try {
        for (const { route, file } of OUTPUTS) {
            const page = await browser.newPage()
            console.log(`Rendering ${route} ...`)

            // Leaves the cookie banner and analytics out of the page
            await page.evaluateOnNewDocument(() => {
                localStorage.setItem('cookie-choice', 'declined')
            })

            // Third-party scripts add their own styles and scripts to the page, which
            // would end up in the file. The browser loads them again anyway.
            await page.setRequestInterception(true)
            page.on('request', (request) => {
                if (request.url().startsWith(`${ORIGIN}/`)) {
                    request.continue()
                } else {
                    request.abort()
                }
            })

            await page.goto(`${ORIGIN}${route}`, { waitUntil: 'networkidle0' })
            await page.waitForSelector('main h1, header h1', { timeout: 10000 })

            // The app replaces the structured data that its pages add, see main.js
            await page.evaluate(() => {
                document.querySelectorAll('script[type="application/ld+json"]').forEach((script, i) => {
                    if (i > 0) script.dataset.prerendered = ''
                })
            })

            const path = join(DIST, file)
            mkdirSync(dirname(path), { recursive: true })
            writeFileSync(path, await page.content())

            console.log(`  -> wrote ${file}`)
            await page.close()
        }
    } finally {
        await browser.close()
        server.close()
    }

    console.log('Pre-rendering complete.')
}

prerender().catch((err) => {
    console.error('Pre-rendering failed:', err)
    process.exit(1)
})
