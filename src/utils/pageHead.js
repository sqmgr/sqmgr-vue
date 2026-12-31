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

import {SITE_URL} from './publicPages.js'

const DEFAULT_TITLE = 'SqMGR - The Football Squares Pool Manager'
const DEFAULT_DESCRIPTION = 'SqMGR is a free, online football squares pool manager.'

/**
 * What the document's head says about a route. Only public pages have a
 * canonical address: the rest of the app isn't meant to be found by search.
 */
export function pageHead({page, title} = {}) {
    if (page) {
        return {
            title: page.title,
            description: page.description,
            url: SITE_URL + page.path,
            canonical: SITE_URL + page.path,
        }
    }

    return {
        title: title ? `${title} - SqMGR` : DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        url: `${SITE_URL}/`,
        canonical: null,
    }
}

export function applyPageHead(document, meta) {
    const {title, description, url, canonical} = pageHead(meta)
    const setContent = (selector, content) => document.querySelector(selector)?.setAttribute('content', content)

    document.title = title
    setContent('meta[name="description"]', description)
    setContent('meta[property="og:title"]', title)
    setContent('meta[property="og:description"]', description)
    setContent('meta[property="og:url"]', url)
    setContent('meta[name="twitter:title"]', title)
    setContent('meta[name="twitter:description"]', description)

    let link = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
        link?.remove()
        return
    }
    if (!link) {
        link = document.createElement('link')
        link.setAttribute('rel', 'canonical')
        document.head.appendChild(link)
    }
    link.setAttribute('href', canonical)
}
