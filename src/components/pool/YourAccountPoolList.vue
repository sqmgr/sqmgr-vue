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
    <section class="your-account-pool-list">
        <!-- Empty State -->
        <div v-if="!data.pools || data.pools.length === 0" class="empty-state">
            <div class="empty-icon">
                <i class="fas fa-folder-open"></i>
            </div>
            <template v-if="search">
                <p class="empty-message">No pools match "{{ search }}"</p>
                <p class="empty-hint">Try a different search term.</p>
            </template>
            <p v-else-if="showingArchived" class="empty-message">No archived pools</p>
            <template v-else>
                <p class="empty-message">No active pools</p>
                <p class="empty-hint" v-if="canArchive">Create a squares pool to get started!</p>
                <p class="empty-hint" v-else>Join a pool to see it here.</p>
            </template>
        </div>

        <!-- Pool Cards Grid. While loading, the current pools stay in place, dimmed. -->
        <div v-else class="pool-cards-grid" :class="{ loading }" :inert="loading" :aria-busy="loading">
            <div
                v-for="pool in data.pools"
                :key="pool.token"
                class="pool-card"
                :class="{ moved: pool.archived !== showingArchived }"
            >
                <div class="pool-info">
                    <div class="pool-title">
                        <router-link :to="`/pool/${pool.token}`" class="pool-name">{{ pool.name }}</router-link>
                        <span class="status-badge" :class="poolStatus(pool, showingArchived).key">
                            {{ poolStatus(pool, showingArchived).name }}
                        </span>
                    </div>
                    <div class="pool-meta">
                        <span>{{ pool.game?.name || 'No game picked yet' }}</span>
                        <span v-if="poolDate(pool)">{{ poolDate(pool) }}</span>
                    </div>
                </div>

                <div class="pool-side">
                    <div class="pool-claims">
                        {{ pool.claimedSquares }} of {{ pool.totalSquares }} claimed
                        <div v-if="pool.state === 'open' && !pool.archived" class="claims-bar" aria-hidden="true">
                            <div :style="{ width: `${100 * pool.claimedSquares / pool.totalSquares}%` }"></div>
                        </div>
                    </div>

                    <div class="pool-actions">
                        <router-link :to="`/pool/${pool.token}`" class="action-btn sm" :aria-label="`View ${pool.name}`">
                            View
                        </router-link>
                        <button
                            v-if="canArchive"
                            type="button"
                            class="secondary sm"
                            :aria-label="`${pool.archived ? 'Unarchive' : 'Archive'} ${pool.name}`"
                            @click="setArchived(pool, !pool.archived)"
                        >
                            {{ pool.archived ? 'Unarchive' : 'Archive' }}
                        </button>
                        <button
                            v-if="canLeave"
                            type="button"
                            class="secondary sm"
                            :aria-label="`Leave ${pool.name}`"
                            @click="leavePool(pool)"
                        >
                            Leave
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <Pagination
            v-if="data.total > perPage"
            :total="data.total"
            :per-page="perPage"
            :current-page="currentPage"
            @page="goToPage"
        />
    </section>
</template>

<script>
    import Pagination from "@/components/ui/Pagination";
    import ModalController from '@/controllers/ModalController'
    import sqmgrClient from "@/models/sqmgrClient";
    import { poolDate, poolStatus } from "@/utils/poolSummary";

    export default {
        name: "YourAccountPoolList",
        components: {Pagination},
        emits: ['page', 'archived', 'left'],
        props: {
            currentPage: {
                type: Number,
                required: true,
            },
            perPage: {
                type: Number,
                required: true,
            },
            data: {
                type: Object,
                required: true,
            },
            canArchive: {
                type: Boolean,
                required: false,
            },
            canLeave: {
                type: Boolean,
                required: false,
            },
            // which pools the list was asked for, so the others can be told apart
            showingArchived: {
                type: Boolean,
                required: false,
            },
            loading: {
                type: Boolean,
                required: false,
            },
            search: {
                type: String,
                required: false,
                default: '',
            },
        },
        methods: {
            goToPage(page) {
                this.$emit('page', page)
            },
            poolDate,
            poolStatus,
            // the pool stays in the list until the next fetch, so it's easy to undo
            setArchived(pool, archived) {
                const request = archived ? sqmgrClient.archivePool(pool.token) : sqmgrClient.unarchivePool(pool.token)
                request
                    .then(() => {
                        pool.archived = archived
                        this.$emit('archived')
                    })
                    .catch(err => ModalController.showError(err))
            },
            leavePool(pool) {
                ModalController.showPrompt(`Leave “${pool.name}”?`, "This pool will be removed from your account. You'll need to join it again to get back in.", {
                    actionButton: 'Leave pool',
                    isDestructive: true,
                    action: () => {
                        sqmgrClient.leavePool(pool.token)
                            .then(() => {
                                ModalController.hide()
                                this.$emit('left')
                            })
                            .catch(err => ModalController.showError(err))
                    },
                })
            },
        }
    }
</script>

<style scoped lang="scss">
    @use '../../variables' as *;

    .your-account-pool-list {
        min-height: 100px;
    }

    // Empty State
    .empty-state {
        text-align: center;
        padding: $space-8 $space-4;
        color: $text-secondary;

        .empty-icon {
            font-size: 2.5rem;
            margin-bottom: $space-4;
            opacity: 0.5;
        }

        .empty-message {
            font-size: 1rem;
            font-weight: 500;
            margin-bottom: $space-2;
            color: $text-color;
        }

        .empty-hint {
            font-size: 0.85rem;
            margin: 0;
        }
    }

    // Pool Cards Grid
    .pool-cards-grid {
        display: flex;
        flex-direction: column;
        gap: $space-3;
        transition: opacity 0.15s;

        &.loading {
            opacity: 0.45;
        }
    }

    .pool-card {
        position: relative;
        // keeps the buttons' z-index inside the card
        isolation: isolate;
        background: $surface-sunken;
        border: 1px solid $light-gray;
        border-radius: $radius-lg;
        padding: $space-3 $space-4;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: $space-2 $space-4;
        transition: box-shadow 0.2s, border-color 0.2s;

        // it now belongs in the other tab
        &.moved {
            background: $surface-elevated;
        }

        &:hover {
            border-color: $gray;
            box-shadow: $shadow-card;

            .pool-name {
                color: $primary-dark;
            }
        }

        // takes the spare room, until the rest has to wrap below it
        .pool-info {
            flex: 999 1 200px;
            min-width: 0;
        }

        .pool-title {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: $space-1 $space-2;
        }

        .pool-name {
            font-weight: 600;
            font-size: 1rem;
            color: $text-color;
            text-decoration: none;
            overflow-wrap: anywhere;

            // makes the whole card open the pool
            &::after {
                content: '';
                position: absolute;
                inset: 0;
                border-radius: $radius-lg;
            }

            &:focus-visible {
                outline: none;

                &::after {
                    outline: 2px solid $primary;
                    outline-offset: 2px;
                }
            }
        }

        .status-badge {
            padding: $space-1 $space-2;
            border-radius: $radius-full;
            background: $light-gray;
            color: $text-secondary;
            font-size: 0.75rem;
            font-weight: 600;
            line-height: 1;

            &.open {
                background: $primary-100;
                color: $primary-dark;
            }

            &.locked {
                background: #fdeccb;
                color: #6b4300;
            }

            &.archived {
                background: $text-secondary;
                color: #fff;
            }
        }

        .pool-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 0 $space-4;
            margin-top: $space-1;
            font-size: 0.875rem;
            color: $text-secondary;
        }

        .pool-side {
            flex: 1 0 auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: $space-4;
        }

        .pool-claims {
            // fits "100 of 100 claimed", so the counts line up down the list
            min-width: 112px;
            color: $text-secondary;
            font-size: 0.8125rem;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;

            .claims-bar {
                width: 84px;
                height: 5px;
                margin-top: $space-1;
                border-radius: $radius-full;
                background: #d4d6db;
                overflow: hidden;

                div {
                    height: 100%;
                    background: $primary;
                }
            }
        }

        // sits above the card's link
        .pool-actions {
            position: relative;
            z-index: 1;
            display: flex;
            gap: $space-2;
        }

        // there's no room for the count and both buttons on one line
        @include mobile {
            .pool-side {
                flex-basis: 100%;
                flex-direction: column;
                align-items: stretch;
                gap: $space-3;
            }

            .pool-claims .claims-bar {
                width: 100%;
            }

            .pool-actions > * {
                flex: 1;
                justify-content: center;
            }
        }
    }

    // Pagination spacing
    :deep(.pagination) {
        margin-top: $space-4;
    }
</style>
