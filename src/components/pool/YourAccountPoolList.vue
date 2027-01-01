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

        <!-- While loading, the current pools stay in place, dimmed. -->
        <div v-else class="pool-rows" :class="{ loading }" :inert="loading" :aria-busy="loading">
            <div
                v-for="pool in data.pools"
                :key="pool.token"
                class="pool-row"
                :class="{ moved: pool.archived !== showingArchived }"
            >
                <div class="pool-info">
                    <div class="pool-title">
                        <router-link :to="`/pool/${pool.token}`" class="pool-name">{{ pool.name }}</router-link>
                        <span class="status-badge" :class="poolStatus(pool, showingArchived).key">
                            {{ poolStatus(pool, showingArchived).name }}
                        </span>
                    </div>
                    <div class="pool-game">{{ gameName(pool) }}</div>
                    <div class="pool-meta">
                        <span v-if="poolDate(pool)">{{ poolDate(pool) }}</span>
                        <span>{{ pool.claimedSquares }} of {{ pool.totalSquares }} claimed</span>
                    </div>
                </div>

                <div class="pool-actions">
                    <!-- Most pools that stay empty were never shared -->
                    <router-link
                        v-if="canArchive && needsPlayers(pool)"
                        :to="`/pool/${pool.token}?share=1`"
                        class="action-btn sm"
                        :aria-label="`Invite players to ${pool.name}`"
                    >
                        Invite players
                    </router-link>
                    <router-link
                        v-else
                        :to="`/pool/${pool.token}`"
                        class="action-btn secondary sm"
                        :aria-label="`View ${pool.name}`"
                    >
                        View
                    </router-link>
                    <!-- keyed, since Font Awesome may replace the icon's element -->
                    <button
                        v-if="canArchive"
                        :key="pool.archived ? 'unarchive' : 'archive'"
                        type="button"
                        class="icon-btn"
                        :title="pool.archived ? 'Unarchive' : 'Archive'"
                        :aria-label="`${pool.archived ? 'Unarchive' : 'Archive'} ${pool.name}`"
                        @click="setArchived(pool, !pool.archived)"
                    >
                        <i :class="pool.archived ? 'fas fa-box-open' : 'fas fa-archive'"></i>
                    </button>
                    <button
                        v-if="canLeave"
                        type="button"
                        class="icon-btn"
                        title="Leave"
                        :aria-label="`Leave ${pool.name}`"
                        @click="leavePool(pool)"
                    >
                        <i class="fas fa-sign-out-alt"></i>
                    </button>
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
    import { gameName, needsPlayers, poolDate, poolStatus } from "@/utils/poolSummary";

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
            gameName,
            poolDate,
            needsPlayers,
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
            font-size: $text-4xl;
            margin-bottom: $space-4;
            opacity: 0.5;
        }

        .empty-message {
            font-size: $text-base;
            font-weight: 500;
            margin-bottom: $space-2;
            color: $text-color;
        }

        .empty-hint {
            font-size: $text-sm;
            margin: 0;
        }
    }

    .pool-rows {
        transition: opacity 0.15s;

        &.loading {
            opacity: 0.45;
        }
    }

    .pool-row {
        position: relative;
        // keeps the buttons' z-index inside the row
        isolation: isolate;
        display: flex;
        align-items: center;
        gap: $space-4;
        // the hover background reaches past the text, which stays in line with
        // the heading above the list
        margin: 0 (-$space-3);
        padding: $space-3;
        border-radius: $radius-lg;
        transition: background 0.15s;

        & + .pool-row::before {
            content: '';
            position: absolute;
            inset: 0 $space-3 auto;
            border-top: 1px solid $light-gray;
        }

        &:hover {
            background: $surface-sunken;

            .pool-name {
                color: $primary-dark;
            }
        }

        // it now belongs in the other tab
        &.moved .pool-info > * {
            opacity: 0.6;
        }

        .pool-info {
            flex: 1;
            min-width: 0;
            font-size: $text-sm;
            line-height: 1.45;
            color: $text-secondary;
        }

        .pool-title {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: $space-1 $space-2;
        }

        .pool-name {
            font-weight: 600;
            font-size: $text-base;
            color: $text-color;
            text-decoration: none;
            overflow-wrap: anywhere;

            // makes the whole row open the pool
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
                    outline-offset: -2px;
                }
            }
        }

        .status-badge {
            padding: $space-1 $space-2;
            border-radius: $radius-full;
            background: $light-gray;
            color: $text-secondary;
            font-size: $text-xs;
            font-weight: 600;
            line-height: 1;

            &.open {
                background: $primary-100;
                color: $primary-dark;
            }

            &.locked {
                background: $amber-light;
                color: $amber-dark;
            }

            &.archived {
                background: $text-secondary;
                color: #fff;
            }
        }

        .pool-game {
            overflow-wrap: anywhere;
        }

        .pool-meta {
            display: flex;
            flex-wrap: wrap;
            color: $dark-gray;
            font-size: $text-sm;
            font-variant-numeric: tabular-nums;

            span:not(:last-child)::after {
                content: '·';
                margin: 0 $space-2;
            }
        }

        // sits above the row's link
        .pool-actions {
            position: relative;
            z-index: 1;
            display: flex;
            align-items: center;
            gap: $space-1;
        }

        .icon-btn {
            @include icon-btn;
            width: 34px;
            height: 34px;
            background: transparent;
            color: $dark-gray;
            // lines the icon up with the right edge of the list
            margin-right: -$space-2;
        }

        // the name and game get the full width, with the buttons below them
        @include mobile {
            flex-wrap: wrap;
            gap: 0 $space-4;

            .pool-info {
                display: contents;
            }

            .pool-title,
            .pool-game {
                flex-basis: 100%;
            }

            .pool-meta {
                flex: 1;
                flex-direction: column;

                // they're on separate lines here
                span:not(:last-child)::after {
                    content: none;
                }
            }
        }
    }

    // Pagination spacing
    :deep(.pagination) {
        margin-top: $space-4;
    }
</style>
