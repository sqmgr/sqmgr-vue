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
along with this program.  If not, see https://www.gnu.org/licenses/.
*/

<template>
    <!-- Always open next to the grid. On a phone it's below the grid, and closed. -->
    <details class="pool-details" :open="isOpen" @toggle="isOpen = $event.target.open">
        <summary>
            <h3>{{ grid ? 'Game details' : 'Pool details' }}</h3>
            <i class="fas fa-chevron-down"></i>
        </summary>

        <dl>
            <div v-if="grid && !grid.bdlEvent">
                <dt>Date</dt>
                <dd>{{ formatEventDate(grid.eventDate) || 'Not set' }}</dd>
            </div>
            <div v-if="pool.squarePrice">
                <dt>Price</dt>
                <dd>{{ formatMoney(pool.squarePrice) }} a square</dd>
            </div>
            <div v-if="payoutGroups.length">
                <dt>Payouts</dt>
                <dd>
                    <span v-for="group in payoutGroups" :key="group.key" class="payout-group">
                        <strong v-if="group.title">{{ group.title }}</strong>
                        <span v-for="payout in group.payouts" :key="payout.key" class="payout">
                            {{ payout.label }} {{ formatMoney(payout.amount) }} <template v-if="payout.note">({{ payout.note }})</template>
                        </span>
                        <span v-if="!group.payouts.length" class="payout">Nothing</span>
                    </span>
                </dd>
            </div>
            <div v-else-if="grid && saysWhatPays">
                <dt>Pays on</dt>
                <dd>{{ payoutLabel(grid.payoutConfig || pool.numberSetConfig) }}</dd>
            </div>
            <div v-if="total">
                <dt>Claimed</dt>
                <dd class="claimed">
                    {{ claimed }} of {{ total }} squares
                    <span class="progress-bar"><span class="progress-fill" :style="{ width: `${claimed / total * 100}%` }"></span></span>
                </dd>
            </div>
            <div>
                <dt>Grid</dt>
                <dd>{{ gridTypeLabel(pool.gridType) }}</dd>
            </div>
            <div>
                <dt>Numbers</dt>
                <dd>
                    {{ rotationLabel(pool.numberSetConfig) }}<template v-if="grid">, {{ drawnText }}</template>
                </dd>
            </div>
        </dl>
    </details>
</template>

<script>
import {formatEventDate} from "@/utils/dates"
import {gridTypeLabel, payoutLabel, rotationLabel} from "@/utils/gridLabels"
import {formatMoney} from "@/utils/money"
import {isDrawn} from "@/utils/nextStep"
import {payoutGroups, payoutSettings} from "@/utils/payoutSettings"

/** What a pool, or one of its games, is about. The same for players and organizers. */
export default {
    name: "PoolDetails",
    props: {
        pool: {
            type: Object,
            required: true,
        },
        grid: {
            type: Object,
            default: null,
        },
        // Every game, when this is about the pool instead of one of them
        grids: {
            type: Array,
            default: null,
        },
        squares: {
            type: Object,
            default: null,
        },
    },
    data() {
        return {
            isOpen: window.matchMedia('(min-width: 960px)').matches,
        }
    },
    computed: {
        // A game that was typed in doesn't have to say
        saysWhatPays() {
            return payoutSettings(this.pool, [this.grid]).isKnown
        },
        payoutGroups() {
            return payoutGroups(this.pool, this.grid ? [this.grid] : this.grids)
        },
        // A rollover claim takes two squares
        share() {
            return this.pool.gridType === 'roll100' ? 2 : 1
        },
        total() {
            return Object.keys(this.squares || {}).length / this.share
        },
        claimed() {
            return Object.values(this.squares || {}).filter(square => square.state !== 'unclaimed').length / this.share
        },
        drawnText() {
            if (!isDrawn(this.grid)) return 'not drawn yet'
            return this.grid.manualDraw ? 'entered by the organizer' : 'drawn at random'
        },
    },
    methods: {
        formatEventDate,
        formatMoney,
        gridTypeLabel,
        payoutLabel,
        rotationLabel,
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.pool-details {
    @include card-base($radius-xl);
    overflow:      hidden;
    margin-bottom: $space-5;

    summary {
        @include card-header;
        justify-content: space-between;
        cursor:          pointer;
        list-style:      none;

        &::-webkit-details-marker { display: none; }

        &:focus-visible { outline-offset: -2px; }

        h3 {
            margin:    0;
            font-size: $text-lg;
        }

        i {
            color:      $text-secondary;
            font-size:  $text-sm;
            transition: transform var(--transition-fast);
        }
    }

    &[open] summary i { transform: rotate(180deg); }

    &:not([open]) summary { border-bottom: none; }

    dl {
        padding: $space-2 0;

        > div {
            display: flex;
            gap:     $space-4;
            padding: $space-2 $space-5;

            dt {
                flex:  0 0 80px;
                color: $text-secondary;
            }

            dd {
                flex: 1;

                .payout-group {
                    display: block;

                    & + .payout-group { margin-top: $space-2; }

                    strong {
                        display:     block;
                        font-weight: 600;
                    }

                    .payout { display: block; }
                }

                &.claimed .progress-bar {
                    @include progress-bar;
                    display:    block;
                    margin-top: $space-1;

                    .progress-fill { display: block; }
                }
            }
        }
    }
}

@media print {
    .pool-details { display: none; }
}
</style>
