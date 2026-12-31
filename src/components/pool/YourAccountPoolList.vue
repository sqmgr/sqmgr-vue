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
            <div v-for="pool in data.pools" :key="pool.token" class="pool-card">
                <div class="pool-info">
                    <div class="pool-title">
                        <router-link :to="`/pool/${pool.token}`" class="pool-name">{{ pool.name }}</router-link>
                        <!-- only pools that don't belong with the rest of the list need a label -->
                        <span v-if="pool.archived !== showingArchived" class="status-badge" :class="{ archived: pool.archived }">
                            {{ pool.archived ? 'Archived' : 'Active' }}
                        </span>
                    </div>
                    <div class="pool-meta">
                        <span>{{ gridType(pool.gridType) }}</span>
                        <span>Created {{ date(pool.created) }}</span>
                    </div>
                </div>

                <div v-if="canArchive || canLeave" class="pool-actions">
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
            // which pools the list was asked for, so the others can be labeled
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
            date(datetime) {
                return new Date(datetime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
            },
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
            gridType(gridType) {
                switch (gridType) {
                    case 'std100':
                        return 'Standard Grid';
                    case 'std50':
                        return '50 Squares';
                    case 'std25':
                        return '25 Squares';
                    case 'strip10':
                        return '10-Square Strip';
                    case 'roll100':
                        return 'Rollover';
                }

                return gridType
            }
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
        background: $surface-sunken;
        border: 1px solid $light-gray;
        border-radius: $radius-lg;
        padding: $space-3 $space-4;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: $space-4;
        transition: box-shadow 0.2s, border-color 0.2s;

        &:hover {
            border-color: $gray;
            box-shadow: $shadow-card;

            .pool-name {
                color: $primary-dark;
            }
        }

        .pool-info {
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
            background: $primary-100;
            color: $primary-dark;
            font-size: 0.75rem;
            font-weight: 600;
            line-height: 1;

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

        // sits above the card's link
        .pool-actions {
            position: relative;
            z-index: 1;
            flex-shrink: 0;
        }
    }

    // Pagination spacing
    :deep(.pagination) {
        margin-top: $space-4;
    }
</style>
