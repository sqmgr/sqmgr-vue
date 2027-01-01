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
            <legend>{{ grids.length > 1 ? 'Payouts for each game' : 'Payouts' }}</legend>
            <p v-if="hint" class="hint">{{ hint }}</p>
            <div class="payouts">
                <div v-for="period in periods" :key="period.key" class="field">
                    <label :for="`payout-${period.key}`">{{ period.label }}</label>
                    <input :id="`payout-${period.key}`" v-model="payouts[period.key]" type="text" inputmode="decimal">
                </div>
            </div>
        </fieldset>

        <p v-if="error" class="error" role="alert">{{ error }}</p>

        <div class="buttons">
            <button type="button" class="secondary" @click="ModalController.hide()">Cancel</button>
            <button type="submit" :disabled="saving">Save</button>
        </div>
    </form>
</template>

<script>
import ModalController from "@/controllers/ModalController"
import sqmgrClient from "@/models/sqmgrClient"
import {payoutFor} from "@/utils/gameScores"
import {formatMoney, parseMoney} from "@/utils/money"
import {payoutSettings} from "@/utils/payoutSettings"

const show = cents => cents ? formatMoney(cents) : ''

export default {
    name: "PricingForm",
    props: {
        pool: {
            type: Object,
            required: true,
        },
        grids: {
            type: Array,
            required: true,
        },
    },
    emits: ['saved'],
    data() {
        const {isKnown, periods} = payoutSettings(this.pool, this.grids)
        return {
            ModalController,
            isKnown,
            periods,
            price: show(this.pool.squarePrice),
            payouts: Object.fromEntries(periods.map(({key}) => [key, show(payoutFor(this.pool, key))])),
            error: null,
            saving: false,
        }
    },
    computed: {
        hint() {
            if (!this.isKnown) return "Leave out the ones you don't pay."
            // Only a linked game has this setting
            return this.grids.some(grid => grid.bdlEventId) ? 'To change which periods pay, use "Pays on" in Customize.' : ''
        },
    },
    methods: {
        submit() {
            const price = parseMoney(this.price)
            const payouts = Object.fromEntries(this.periods.map(({key}) => [key, parseMoney(this.payouts[key])]))
            if (price === null || Object.values(payouts).includes(null)) {
                this.error = 'Enter amounts as numbers, such as 10 or 7.50.'
                return
            }

            this.error = null
            this.saving = true
            sqmgrClient.setPoolPricing(this.pool.token, price, payouts)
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

        .payouts {
            display:               grid;
            grid-template-columns: repeat(auto-fit, minmax(40%, 1fr));
            gap:                   0 $space-4;
        }
    }

    .error { color: $red-dark; }
}
</style>
