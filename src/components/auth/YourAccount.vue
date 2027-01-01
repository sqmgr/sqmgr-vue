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
    <section class="account">
        <div class="account-container col-3">
            <!-- Profile Header -->
            <div class="profile-header">
                <div class="avatar">{{ initials }}</div>
                <div class="profile-info">
                    <div class="email">{{ userEmail }}</div>
                    <div class="meta">
                        <span class="member-since">Member since {{ memberSince }}</span>
                    </div>
                </div>
                <router-link to="/create" class="action-btn">Create Squares Pool</router-link>
            </div>

            <!-- Pool Lists -->
            <div class="pools-section">
                <div v-for="list in lists" :key="list.title" class="pool-column">
                    <h2>{{ list.title }}</h2>

                    <div class="tabs">
                        <button
                            v-for="tab in list.tabs"
                            :key="tab.label"
                            type="button"
                            :class="{ active: list.archived === tab.archived }"
                            :aria-pressed="list.archived === tab.archived"
                            @click="list.showArchived(tab.archived)"
                        >
                            {{ tab.label }}
                            <span v-if="tab.count !== undefined" class="tab-count">{{ tab.count }}</span>
                        </button>
                    </div>

                    <div v-if="list.searchable" class="pool-search">
                        <input
                            type="search"
                            v-model="list.searchInput"
                            :placeholder="list.searchLabel"
                            :aria-label="list.searchLabel"
                        />
                    </div>

                    <div v-if="list.error" class="error">{{ list.error }}</div>
                    <your-account-pool-list
                        v-else-if="list.pools"
                        :can-archive="list.canArchive"
                        :can-leave="list.canLeave"
                        :showing-archived="list.archived"
                        :loading="list.loading"
                        :current-page="list.currentPage"
                        :data="list.pools"
                        :per-page="poolsPerPage"
                        :search="list.search"
                        @page="list.goToPage"
                        @archived="fetchStats"
                        @left="poolLeft(list)"
                    />
                    <div v-else class="loading-state">Loading...</div>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import { computed, reactive, ref, watch } from 'vue'
import sqmgrClient from "@/models/sqmgrClient"
import YourAccountPoolList from "@/components/pool/YourAccountPoolList"
import { useUserProfile } from "@/composables/useUserProfile"
import { usePaginatedFetch } from "@/composables/usePaginatedFetch"
import { useDebouncedSearch } from "@/composables/useDebouncedSearch"

const poolsPerPage = 10

// usePoolList holds one of the page's two lists. fetchPools loads a page of
// pools, and counts returns how many active and archived pools there are.
function usePoolList({ fetchPools, counts, ...options }) {
    const archived = ref(false)
    const { input, search, clear } = useDebouncedSearch()
    const { data, loading, error, currentPage, fetch, goToPage } = usePaginatedFetch(
        (offset, perPage) => fetchPools(archived.value, offset, perPage, search.value),
        poolsPerPage,
    )

    // any filter change restarts from the first page
    watch([archived, search], () => fetch())

    const tabs = computed(() => [
        { label: 'Active', archived: false, count: counts().active },
        { label: 'Archived', archived: true, count: counts().archived },
    ])

    return reactive({
        ...options,
        archived,
        tabs,
        searchInput: input,
        search,
        // a list that fits on one page doesn't need a search
        searchable: computed(() => {
            const total = tabs.value.find(tab => tab.archived === archived.value).count ?? data.value?.total ?? 0
            return total > poolsPerPage || input.value !== '' || search.value !== ''
        }),
        pools: data,
        loading,
        error,
        currentPage,
        fetch,
        goToPage,
        showArchived(value) {
            clear()
            archived.value = value
        },
    })
}

export default {
    name: "YourAccount",
    components: {YourAccountPoolList},
    setup() {
        const user = ref(null)
        const stats = ref(null)
        const { initials, memberSince } = useUserProfile(user)

        const lists = [
            usePoolList({
                title: 'Pools You Created',
                searchLabel: 'Search pools you created',
                canArchive: true,
                canLeave: false,
                fetchPools: (...args) => sqmgrClient.getUserOwnedPools(...args),
                counts: () => ({ active: stats.value?.activePools, archived: stats.value?.archivedPools }),
            }),
            usePoolList({
                title: 'Pools You Joined',
                searchLabel: 'Search pools you joined',
                canArchive: false,
                canLeave: true,
                fetchPools: (...args) => sqmgrClient.getUserJoinedPools(...args),
                counts: () => ({ active: stats.value?.activePoolsJoined, archived: stats.value?.archivedPoolsJoined }),
            }),
        ]

        return { user, stats, initials, memberSince, poolsPerPage, lists }
    },
    computed: {
        userEmail() {
            return this.user?.email || this.$auth.profile?.email || 'Guest User'
        },
    },
    async beforeMount() {
        this.fetchUser()
        this.fetchStats()
        this.lists.forEach(list => list.fetch())
    },
    methods: {
        async fetchUser() {
            try {
                this.user = await sqmgrClient.getUser()
            } catch (err) {
                console.error('Failed to fetch user:', err)
            }
        },
        async fetchStats() {
            try {
                this.stats = await sqmgrClient.getUserStats()
            } catch (err) {
                console.error('Failed to fetch stats:', err)
            }
        },
        poolLeft(list) {
            this.fetchStats()

            // leaving the only pool on the last page leaves that page empty
            const wasLastOnPage = list.pools.pools.length === 1
            list.goToPage(wasLastOnPage ? Math.max(1, list.currentPage - 1) : list.currentPage)
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.account {
    padding: $standard-spacing;
}

.account-container {
    max-width: 1200px;
    margin:    0 auto;
}

// Profile Header
.profile-header {
    @include profile-header-card;
}

.avatar {
    @include avatar;
}

.profile-info {
    flex: 1;

    .email {
        font-size:     $text-xl;
        font-weight:   600;
        color:         $text-color;
        margin-bottom: $space-1;
    }

    .meta {
        font-size: $text-sm;
        color:     $text-secondary;
    }
}

// Pool Lists
.pools-section {
    display:               grid;
    grid-template-columns: 1fr 1fr;
    align-items:           start;
    gap:                   $space-6;
}

.pool-column {
    background:    $surface-elevated;
    border-radius: $radius-xl;
    padding:       $space-5;
    box-shadow:    $shadow-card;
    // lets long pool names wrap instead of widening the column
    min-width:     0;

    h2 {
        font-size: $text-xl;
        color:     $text-color;
        margin:    0;
    }

    .tabs {
        margin: $space-2 0 $space-4;

        .tab-count {
            font-weight:          700;
            font-variant-numeric: tabular-nums;
        }
    }
}

.pool-search {
    margin-bottom: $space-4;

    input {
        width:  100%;
        margin: 0;
    }
}

.loading-state {
    text-align: center;
    padding:    $space-8;
    color:      $text-secondary;
}

.error {
    @include alert-error;
    text-align: center;
}

// Responsive
@include tablet {
    .profile-header {
        flex-direction: column;
        text-align:     center;
    }

    .pools-section {
        grid-template-columns: 1fr;
    }
}
</style>
