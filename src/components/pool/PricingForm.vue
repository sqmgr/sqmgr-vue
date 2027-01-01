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
    <form class="pricing-form" @submit.prevent="submit">
        <p>Players see these on the pool page. SqMGR doesn't collect or pay out any money.</p>

        <div class="field">
            <label for="square-price">Price of a square</label>
            <input id="square-price" v-model="price" type="text" inputmode="decimal" placeholder="$10">
        </div>

        <fieldset>
            <legend>Payouts for each game</legend>
            <p class="hint">Leave out the ones you don't pay.</p>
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
import {formatMoney, parseMoney} from "@/utils/money"

const PERIODS = [
    {key: 'q1', label: '1st quarter'},
    {key: 'half', label: 'Halftime'},
    {key: 'q3', label: '3rd quarter'},
    {key: 'final', label: 'Final'},
]

const show = cents => cents ? formatMoney(cents) : ''

export default {
    name: "PricingForm",
    props: {
        pool: {
            type: Object,
            required: true,
        },
    },
    emits: ['saved'],
    data() {
        return {
            ModalController,
            periods: PERIODS,
            price: show(this.pool.squarePrice),
            payouts: Object.fromEntries(PERIODS.map(({key}) => [key, show(this.pool.payouts?.[key])])),
            error: null,
            saving: false,
        }
    },
    methods: {
        submit() {
            const price = parseMoney(this.price)
            const payouts = Object.fromEntries(PERIODS.map(({key}) => [key, parseMoney(this.payouts[key])]))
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
            color:     $text-secondary;
            font-size: $text-sm;
        }

        .payouts {
            display:               grid;
            grid-template-columns: 1fr 1fr;
            gap:                   0 $space-4;
        }
    }

    .error { color: $red-dark; }
}
</style>
