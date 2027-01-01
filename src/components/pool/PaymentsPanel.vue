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
    <section class="card payments">
        <div class="card-header">
            <h3>Payments</h3>
            <button v-if="canSetPricing" type="button" class="sm secondary" :disabled="loadingGames"
                    @click="editPricing">
                {{ pool.squarePrice || hasPayouts ? 'Edit prices' : 'Set a price' }}
            </button>
        </div>

        <div v-if="totals.squares" class="totals">
            <p>
                <template v-if="pool.squarePrice">
                    <strong>{{ formatMoney(totals.paid * pool.squarePrice) }}</strong> of
                    {{ formatMoney(totals.squares * pool.squarePrice) }} collected
                </template>
                <template v-else>
                    <strong>{{ totals.paid }}</strong> of {{ totals.squares }} squares paid
                </template>
                <span v-if="totals.partial" class="partial">{{ totals.partial }} partly paid</span>
            </p>
            <div class="progress-bar">
                <div class="progress-fill" :style="{ width: `${totals.paid / totals.squares * 100}%` }"></div>
            </div>
        </div>

        <p v-else class="empty">Nobody has claimed a square yet.</p>

        <ul>
            <li v-for="person in people" :key="person.key">
                <span class="person">
                    <span class="name">{{ person.name }}</span>
                    <span class="owes">{{ summary(person) }}</span>
                </span>
                <button v-if="person.unpaidIds.length" type="button" class="sm" :disabled="saving === person.key"
                        :aria-label="`Mark ${person.name} paid`" @click="mark(person, person.unpaidIds, 'paid-full')">
                    Mark paid
                </button>
                <button v-else type="button" class="sm secondary" :disabled="saving === person.key"
                        :aria-label="`Mark ${person.name} not paid`" @click="mark(person, person.paidIds, 'claimed')">
                    Undo
                </button>
            </li>
        </ul>

        <p class="note">SqMGR only keeps track. It doesn't collect or hold any money.
            For a part payment, tap the square itself.</p>
    </section>
</template>

<script>
import PricingForm from "@/components/pool/PricingForm"
import {SQUARE_UPDATED} from "@/constants/events"
import ModalController from "@/controllers/ModalController"
import EventBus from "@/models/EventBus"
import sqmgrClient from "@/models/sqmgrClient"
import {formatMoney} from "@/utils/money"
import {paymentsByPerson, paymentTotals} from "@/utils/payments"

/** Who has paid and who still owes, by name */
export default {
    name: "PaymentsPanel",
    props: {
        pool: {
            type: Object,
            required: true,
        },
        squares: {
            type: Object,
            default: null,
        },
    },
    emits: ['update:pool'],
    data() {
        return {
            saving: null,
            loadingGames: false,
        }
    },
    computed: {
        people() {
            return paymentsByPerson(this.squares, this.pool.squarePrice)
        },
        totals() {
            return paymentTotals(this.people)
        },
        // The API sends payouts, even when there are none, if it can save them
        canSetPricing() {
            return !!this.pool.payouts
        },
        hasPayouts() {
            return Object.keys({...this.pool.payouts, ...this.pool.gamePayouts}).length > 0
        },
    },
    methods: {
        formatMoney,
        summary({squareIds, unpaidIds, partialIds}) {
            const squares = `${squareIds.length} ${squareIds.length === 1 ? 'square' : 'squares'}`
            if (unpaidIds.length === 0) return `${squares}, paid`
            if (partialIds.length) return `${squares}, ${partialIds.length} partly paid`
            if (this.pool.squarePrice) return `${squares}, owes ${formatMoney(unpaidIds.length * this.pool.squarePrice)}`
            return unpaidIds.length === squareIds.length ? `${squares}, not paid` : `${squares}, ${unpaidIds.length} not paid`
        },
        async mark(person, squareIds, state) {
            this.saving = person.key
            try {
                const {results} = await sqmgrClient.bulkUpdateSquares(this.pool.token, {squareIds, action: 'set_state', state})
                EventBus.emit(SQUARE_UPDATED)
                const failed = results.filter(result => !result.ok).length
                if (failed > 0) {
                    ModalController.showError(`${failed} of ${squareIds.length} squares couldn't be saved. Please try again.`)
                }
            } catch (err) {
                ModalController.showError(err)
            } finally {
                this.saving = null
            }
        },
        async editPricing() {
            this.loadingGames = true
            try {
                // Payouts are for every game, and a game's own page only has that one
                const {grids} = await sqmgrClient.getPoolGridsByToken(this.pool.token)
                ModalController.show('Price and payouts', PricingForm, {pool: this.pool, grids, squares: this.squares}, {
                    saved: pool => {
                        ModalController.hide()
                        this.$emit('update:pool', pool)
                    },
                })
            } catch (err) {
                ModalController.showError(err)
            } finally {
                this.loadingGames = false
            }
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.payments {
    @include card-base($radius-xl);
    overflow:      hidden;
    margin-bottom: $space-5;

    .card-header {
        @include card-header;
        justify-content: space-between;
        gap:             $space-3;

        h3 {
            margin:    0;
            font-size: $text-lg;
        }
    }

    .totals {
        padding: $space-4 $space-5 $space-2;

        p {
            display:       flex;
            flex-wrap:     wrap;
            align-items:   baseline;
            gap:           $space-1;
            margin-bottom: $space-2;

            strong { font-size: $text-xl; }

            .partial {
                margin-left: auto;
                color:       $amber-dark;
                font-size:   $text-sm;
            }
        }

        .progress-bar { @include progress-bar; }
    }

    .empty {
        margin:  0;
        padding: $space-5 $space-5 $space-2;
        color:   $text-secondary;
    }

    ul {
        max-height: 420px;
        margin:     0;
        padding:    $space-2 0;
        overflow-y: auto;
        list-style: none;

        li {
            display:         flex;
            align-items:     center;
            justify-content: space-between;
            gap:             $space-3;
            padding:         $space-2 $space-5;

            .person {
                display:        flex;
                flex-direction: column;
                min-width:      0;

                .name {
                    overflow-wrap: anywhere;
                    font-weight:   500;
                }

                .owes {
                    color:     $text-secondary;
                    font-size: $text-sm;
                }
            }

            button { flex: none; }
        }
    }

    .note {
        margin:     0;
        padding:    $space-3 $space-5;
        border-top: 1px solid $light-gray;
        color:      $text-secondary;
        font-size:  $text-sm;
    }
}

@media print {
    .payments { display: none; }
}
</style>
