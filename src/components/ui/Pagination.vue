/*
Copyright 2019 Tom Peters

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see https://www.gnu.org/licenses/.
*/

<template>
    <nav class="pagination">
        <ul>
            <template v-if="currentPage === 1">
                <li class="prev"><span class="current"><i class="fas fa-angle-left"></i><span>Previous</span></span></li>
            </template>
            <template v-else>
                <li class="prev"><a href="#" @click.prevent="$emit('page', prevPage)"><i class="fas fa-angle-left"></i><span>Previous</span></a></li>
            </template>

            <template v-for="page in pages" :key="page">
                <li v-if="page === 0" class="ellipses"><span>&mldr;</span></li>
                <li v-else-if="page === currentPage" class="page"><span class="current">{{page}}</span></li>
                <li v-else class="page"><a href="#" @click.prevent="$emit('page', page)"><span>{{page}}</span></a></li>
            </template>

            <template v-if="currentPage === numPages">
                <li class="next"><span class="current"><span>Next</span> <i class="fas fa-angle-right"></i></span></li>
            </template>
            <template v-else>
                <li class="next"><a href="#" @click.prevent="$emit('page', nextPage)"><span>Next</span> <i class="fas fa-angle-right"></i></a></li>
            </template>
        </ul>

        <p class="showing">Showing {{showingStart}}-{{showingEnd}} of {{total}}</p>
    </nav>
</template>

<script>
    export default {
        name: "Pagination",
        props: {
            // how many elements to show at beginning and end
            capBuffer: {
                type: Number,
                default: 1,
            },
            // how many elements to show in the current window. Includes current page so it must be >= 1
            windowBuffer: {
                type: Number,
                default: 5,
            },

            total: {
                type: Number,
                required: true,
            },
            perPage: {
                type: Number,
                required: true,
            },
            currentPage: {
                type: Number,
                required: true,
            }
        },
        computed: {
            numPages() {
                return Math.ceil(this.total / this.perPage)
            },
            pages() {
                const visible = this.capBuffer * 2 + this.windowBuffer + 1

                if (this.numPages < visible) {
                    const items = []
                    let i
                    for (i = 0; i < this.numPages; i++) {
                        items[i] = i + 1
                    }

                    return items
                }

                const items = []
                let i
                for (i = 1; i <= this.capBuffer; i++) {
                    items.push(i)
                }

                let windowEnd = this.currentPage + Math.floor(this.windowBuffer / 2)
                let windowStart = windowEnd - this.windowBuffer + 1

                const capRightStart = this.numPages - this.capBuffer + 1
                const capRightEnd = this.numPages

                if (windowStart <= this.capBuffer) {
                    windowStart = this.capBuffer + 1
                    windowEnd = this.capBuffer + this.windowBuffer - 1
                }

                if (windowEnd >= capRightStart) {
                    windowEnd = capRightStart - 1

                    if (this.numPages-this.windowBuffer+1 < windowStart) {
                        windowStart = this.numPages - this.windowBuffer + 1
                    }
                }

                if (this.capBuffer+1 < windowStart) {
                    items.push(0)
                }

                for (i = windowStart; i <= windowEnd; i++) {
                    items.push(i)
                }

                if (windowEnd+1 < capRightStart) {
                    items.push(0)
                }

                for (i = capRightStart; i <= capRightEnd; i++) {
                    items.push(i)
                }

                return items
            },
            prevPage() {
                if (this.currentPage <= 1) {
                    return 1
                }

                return this.currentPage - 1
            },
            nextPage() {
                if (this.currentPage > this.numPages) {
                    return this.numPages
                }

                return this.currentPage + 1
            },
            showingStart() {
                if (this.total === 0) {
                    return 0
                }

                return ( this.currentPage - 1 ) * this.perPage + 1
            },
            showingEnd() {
                const end = this.showingStart + this.perPage - 1
                if (end > this.total) {
                    return this.total
                }

                return end
            }
        }
    }
</script>

<style scoped lang="scss">
    /* pagination */
    nav.pagination {
        margin-top: var(--spacing);
    }
    nav.pagination ul {
        list-style: none;
        margin: 0;
        text-align: center;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px;
    }
    nav.pagination p.showing {
        color: var(--dark-gray);
        font-size: 0.875rem;
        text-align: center;
        margin: var(--minimal-spacing) 0 var(--spacing);
    }
    nav.pagination a {
        color: #000;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 44px;
        min-height: 44px;
        padding: 8px 12px;
        border-radius: var(--radius-lg);
        transition: all 150ms ease;
    }
    nav.pagination a:hover {
        background-color: rgba(0, 0, 0, 0.05);
        text-decoration: none;
    }
    nav.pagination span.current {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 44px;
        min-height: 44px;
        padding: 8px 12px;
    }
    nav.pagination li {
        display: inline-block;
    }
    nav.pagination li.prev span.current,
    nav.pagination li.next span.current {
        color: var(--dark-gray);
    }
    nav.pagination li.page span.current {
        background-color: var(--primary);
        color: #fff;
        border-radius: var(--radius-lg);
    }
    nav.pagination li.prev a span,
    nav.pagination li.next a span,
    nav.pagination li.prev span.current span,
    nav.pagination li.next span.current span {
        display: none;
    }

    @media (max-width: 600px) { /* mobile breakpoint */
        nav.pagination ul {
            gap: 2px;
        }
        nav.pagination a,
        nav.pagination span.current {
            min-width: 40px;
            padding: 8px;
        }
    }
</style>