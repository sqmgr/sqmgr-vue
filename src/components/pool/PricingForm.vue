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
    <form class="standalone pricing-form" @submit.prevent="submit">
        <p>Players see these on the pool page. SqMGR doesn't collect or pay out any money.</p>

        <div class="field">
            <label for="square-price">Price of a square</label>
            <input id="square-price" v-model="price" type="text" inputmode="decimal" placeholder="$10">
        </div>

        <fieldset>
            <legend>{{ legend }}</legend>
            <p v-if="hint" class="hint">{{ hint }}</p>
            <PayoutFields v-model="payouts" :periods="periods" id-prefix="payout"/>
        </fieldset>

        <fieldset v-for="game in ownGames" :key="game.grid.id" class="own-game">
            <legend>{{ game.grid.name }}</legend>
            <PayoutFields v-model="own[game.grid.id]" :periods="game.periods" :id-prefix="`payout-${game.grid.id}`"/>
            <button type="button" class="sm secondary" @click="removeOwn(game.grid)">Pay the same as other games</button>
        </fieldset>

        <div v-if="canAddOwn" class="field">
            <label for="own-game">{{ ownGames.length ? 'Does another game pay differently?' : 'Does one of the games pay differently?' }}</label>
            <select id="own-game" @change="addOwn">
                <option value="">Choose a game</option>
                <option v-for="grid in otherGames" :key="grid.id" :value="grid.id">{{ grid.name }}</option>
            </select>
        </div>

        <dl v-if="summary" class="summary">
            <div v-if="summary.collected">
                <dt>{{ summary.squares }} {{ summary.isPartlyClaimed ? 'claimed ' : '' }}squares at {{ formatMoney(amounts.price) }}</dt>
                <dd>{{ formatMoney(summary.collected) }}</dd>
            </div>
            <div>
                <dt>{{ totalLabel }}</dt>
                <dd>{{ formatMoney(summary.payouts) }}</dd>
            </div>
            <div v-if="summary.collected" class="left-over" :class="{ short: summary.leftOver < 0 }">
                <dt>{{ summary.leftOver < 0 ? 'Short by' : 'Left over' }}</dt>
                <dd>{{ formatMoney(Math.abs(summary.leftOver)) }}</dd>
            </div>
        </dl>

        <p v-if="error" class="error" role="alert">{{ error }}</p>

        <div class="buttons">
            <button type="button" class="secondary" @click="ModalController.hide()">Cancel</button>
            <button type="submit" :disabled="saving">Save</button>
        </div>
    </form>
</template>

<script>
import PayoutFields from "@/components/pool/PayoutFields"
import ModalController from "@/controllers/ModalController"
import sqmgrClient from "@/models/sqmgrClient"
import {ownPayouts, payoutFor} from "@/utils/gameScores"
import {formatMoney, parseMoney} from "@/utils/money"
import {payoutSettings} from "@/utils/payoutSettings"
import {pricingSummary} from "@/utils/pricingSummary"

const show = cents => cents ? formatMoney(cents) : ''
const parseAll = (payouts, periods) => Object.fromEntries(periods.map(({key}) => [key, parseMoney(payouts[key])]))

export default {
    name: "PricingForm",
    components: {
        PayoutFields,
    },
    props: {
        pool: {
            type: Object,
            required: true,
        },
        // All of the pool's games
        grids: {
            type: Array,
            required: true,
        },
        squares: {
            type: Object,
            default: null,
        },
    },
    emits: ['saved'],
    data() {
        // At least one game pays the main amounts. When each has its own, that's the last one.
        const others = this.grids.filter(grid => !ownPayouts(this.pool, grid))
        const main = others[0] || this.grids[this.grids.length - 1]
        const typed = (periods, grid) => Object.fromEntries(periods.map(({key}) => [key, show(payoutFor(this.pool, key, grid))]))
        return {
            ModalController,
            price: show(this.pool.squarePrice),
            payouts: typed(payoutSettings(this.pool, this.grids).periods, main),
            // What's typed for the games that pay something else, by grid ID
            own: Object.fromEntries(this.grids.filter(grid => grid !== main && !others.includes(grid))
                .map(grid => [grid.id, typed(payoutSettings(this.pool, [grid]).periods, grid)])),
            error: null,
            saving: false,
        }
    },
    computed: {
        // The API sends gamePayouts, even when there are none, if it can save them
        canAddOwn() {
            return !!this.pool.gamePayouts && this.otherGames.length > 1
        },
        ownGames() {
            return this.grids.filter(grid => this.own[grid.id])
                .map(grid => ({grid, periods: payoutSettings(this.pool, [grid]).periods}))
        },
        otherGames() {
            return this.grids.filter(grid => !this.own[grid.id])
        },
        settings() {
            return payoutSettings(this.pool, this.otherGames)
        },
        periods() {
            return this.settings.periods
        },
        legend() {
            if (this.grids.length === 1) return 'Payouts'
            if (!this.ownGames.length) return 'Payouts for each game'
            return this.otherGames.length === 1 ? this.otherGames[0].name : 'Payouts for the other games'
        },
        totalLabel() {
            if (this.grids.length === 1) return 'Total payouts'
            return this.grids.length === 2 ? 'Payouts for both games' : `Payouts for all ${this.grids.length} games`
        },
        hint() {
            if (!this.settings.isKnown) return "Leave out the ones you don't pay."
            // Only a linked game has this setting
            if (!this.grids.some(grid => grid.bdlEventId)) return ''
            return `${this.periods.some(period => period.note) ? "Some games don't pay every period. " : ''}To change which periods pay, use "Pays on" in Customize.`
        },
        // What's typed, in cents. Anything that isn't an amount is null.
        amounts() {
            return {
                price: parseMoney(this.price),
                payouts: parseAll(this.payouts, this.periods),
                gamePayouts: Object.fromEntries(this.ownGames.map(({grid, periods}) => [grid.id, parseAll(this.own[grid.id], periods)])),
            }
        },
        isValid() {
            const {price, payouts, gamePayouts} = this.amounts
            return ![price, ...[payouts, ...Object.values(gamePayouts)].flatMap(Object.values)].includes(null)
        },
        summary() {
            if (!this.isValid) return null
            const summary = pricingSummary({pool: this.pool, grids: this.grids, squares: this.squares, ...this.amounts})
            return summary.collected || summary.payouts ? summary : null
        },
    },
    methods: {
        formatMoney,
        addOwn({target}) {
            const grid = this.grids.find(grid => `${grid.id}` === target.value)
            target.value = ''
            // Starts with what it pays now, since often only one amount is different
            this.own[grid.id] = {...this.payouts}
            this.$nextTick(() => document.getElementById(`payout-${grid.id}-${payoutSettings(this.pool, [grid]).periods[0].key}`).focus())
        },
        removeOwn(grid) {
            delete this.own[grid.id]
        },
        submit() {
            if (!this.isValid) {
                this.error = 'Enter amounts as numbers, such as 10 or 7.50.'
                return
            }

            this.error = null
            this.saving = true
            const {price, payouts, gamePayouts} = this.amounts
            sqmgrClient.setPoolPricing(this.pool.token, price, payouts, this.pool.gamePayouts && gamePayouts)
                .then(pool => this.$emit('saved', pool))
                .catch(err => this.error = err.message)
                .finally(() => this.saving = false)
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.pricing-form {
    max-width: 440px;

    fieldset {
        .hint {
            margin:    0 0 $space-4;
            color:     $text-secondary;
            font-size: $text-sm;
        }

        &.own-game { margin-bottom: $space-5; }
    }

    .summary {
        margin:               $space-2 0 $space-5;
        font-variant-numeric: tabular-nums;

        > div {
            display:         flex;
            justify-content: space-between;
            gap:             $space-4;
            padding:         $space-1 0;

            dt { color: $text-secondary; }

            dd { margin: 0; }

            &.left-over {
                margin-top:  $space-1;
                padding-top: $space-2;
                border-top:  1px solid $border-color;
                font-weight: 600;

                dt { color: inherit; }

                &.short { color: $red-dark; }
            }
        }
    }

    .error { color: $red-dark; }
}
</style>
