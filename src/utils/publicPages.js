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

// Every page that search engines and AI assistants should find. The router, the
// sitemap, the prerender step, and `npm run check:html` all read this list, so a
// new public page only needs an entry here and a component in main.js.
//
// `updated` is when the page's content last changed. Leave it out if unknown.

export const SITE_URL = 'https://sqmgr.com'

export const publicPages = [
    {
        path: '/',
        title: 'SqMGR: Free Football Squares Pool Manager',
        description: 'Run a football or basketball squares pool online for free. Share a link, let players claim squares without an account, and see live scores on the grid.',
        updated: '2027-01-01',
    },
    {
        path: '/about',
        title: 'About SqMGR, the Open Source Squares Pool Manager',
        description: 'SqMGR is a free, open source squares pool manager that Tom Peters started in 2019. Read why he built it, its goals, and the technology behind it.',
        updated: '2026-12-31',
    },
    {
        path: '/how-it-works',
        title: 'How SqMGR Works: Run a Squares Pool in 5 Steps',
        description: 'Create a pool, share the link, let players claim squares, draw the numbers, and track the results. See how SqMGR runs a squares pool in five steps.',
    },
    {
        path: '/resources',
        title: 'Football Squares Guides and Resources - SqMGR',
        description: 'Guides to football and basketball squares: the rules, setting up a pool, live scores and payouts, multi-game pools, and the best numbers to have.',
        updated: '2026-12-31',
    },
    {
        path: '/resources/how-squares-work',
        title: 'How Football Squares Work: Rules and Winners - SqMGR',
        description: 'A complete guide to football squares: the 10x10 grid, claiming squares, drawing numbers, finding the winner each quarter, and common payout splits.',
        updated: '2026-12-31',
    },
    {
        path: '/resources/setting-up-a-pool',
        title: 'How to Set Up a Football Squares Pool - SqMGR',
        description: 'Step-by-step guide to creating a football squares pool on SqMGR: choose a grid size, share the link, draw the numbers, and mark the winners.',
        updated: '2026-12-31',
    },
    {
        path: '/resources/linking-live-events-and-payouts',
        title: 'Live Scores and Payouts for Squares Pools - SqMGR',
        description: 'Link your squares grid to a real football or basketball game so scores and winning squares update for you, and choose which periods pay out.',
        updated: '2026-02-20',
    },
    {
        path: '/resources/multiple-games-and-rollover',
        title: 'Multi-Game Squares Pools and Rollover - SqMGR',
        description: 'Add several games to one squares pool, link a whole season or the playoffs, and learn how rollover carries an unclaimed win to the next game.',
        updated: '2026-12-31',
    },
    {
        path: '/resources/best-numbers-in-football-squares',
        title: 'Best Numbers in Football Squares - SqMGR',
        description: 'See which digits win most often in football squares and why. The scoring math behind 0, 7, 3, and 4 being the best numbers to have.',
        updated: '2026-02-20',
    },
    {
        path: '/resources/super-bowl-squares',
        title: 'Super Bowl Squares: How to Play and Set Up a Pool',
        description: 'Learn how Super Bowl squares work, set up a free pool online, choose your payouts, and get answers to common questions before February 14, 2027.',
        updated: '2026-12-31',
    },
    {
        path: '/terms',
        title: 'Terms of Service - SqMGR',
        description: 'The terms for using SqMGR, a tool for managing squares pools: your responsibilities, voluntary tips, intellectual property, and liability.',
        updated: '2026-12-31',
    },
    {
        path: '/privacy',
        title: 'Privacy Policy - SqMGR',
        description: 'What personal and usage data SqMGR collects, how it is used, who it is shared with, and the choices you have about it.',
        updated: '2026-12-31',
    },
    {
        path: '/cookies',
        title: 'Cookies Policy - SqMGR',
        description: 'What cookies are, how SqMGR uses them, and how to delete or refuse them in your browser.',
        updated: '2026-12-31',
    },
    {
        path: '/release-notes',
        title: 'Release Notes: What\'s New in SqMGR',
        description: 'A history of the features, improvements, and fixes in each version of SqMGR, the free squares pool manager.',
        updated: '2026-12-30',
    },
    {
        path: '/tipjar',
        title: 'Tip Jar: Support SqMGR',
        description: 'SqMGR is free to use. If you enjoy it, you can leave a tip to help with hosting and development costs, or contribute to the open source code.',
        updated: '2026-12-31',
    },
]

const pagesByPath = new Map(publicPages.map(page => [page.path, page]))

export function publicPage(path) {
    const page = pagesByPath.get(path)
    if (!page) {
        throw new Error(`${path} is not in the list of public pages`)
    }
    return page
}

export function sitemapXml(pages = publicPages) {
    const urls = pages.map(({path, updated}) => {
        const lastmod = updated ? `<lastmod>${updated}</lastmod>` : ''
        return `  <url><loc>${SITE_URL}${path}</loc>${lastmod}</url>\n`
    })

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('')}</urlset>\n`
}
