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
    <div class="claimed">
        <p class="yours">
            <i class="fas fa-check-circle"></i>
            <strong>{{ squareNames(squareIds) }} {{ squareIds.length === 1 ? 'is' : 'are' }} yours.</strong>
        </p>

        <p v-if="missed.length" class="missed">
            Somebody else got {{ squareNames(missed).toLowerCase() }} first. You can pick another.
        </p>

        <dl v-if="poolConfig.squarePrice || poolConfig.notes">
            <div v-if="poolConfig.squarePrice">
                <dt>You owe</dt>
                <dd>{{ formatMoney(poolConfig.squarePrice * paidSquares) }}</dd>
            </div>
            <div v-if="poolConfig.notes">
                <dt>From the organizer</dt>
                <dd class="notes">{{ poolConfig.notes }}</dd>
            </div>
        </dl>
        <p v-else>Ask the organizer how to pay, if there's a price.</p>

        <p v-if="!poolConfig.isDrawn">You'll see your numbers on this page once they're drawn.</p>

        <div class="buttons">
            <button type="button" @click="ModalController.hide()">Done</button>
        </div>
    </div>
</template>

<script>
import ModalController from "@/controllers/ModalController"
import {squareNames} from "@/utils/claims"
import {formatMoney} from "@/utils/money"

/** Tells players that their claim worked, and how to pay */
export default {
    name: "Claimed",
    props: {
        squareIds: {
            type: Array,
            required: true,
        },
        // Squares that somebody else took first
        missed: {
            type: Array,
            default: () => [],
        },
        poolConfig: {
            type: Object,
            required: true,
        },
    },
    data() {
        return {
            ModalController,
        }
    },
    computed: {
        // The two squares of a rollover claim are paid for as one
        paidSquares() {
            return this.poolConfig.gridType === 'roll100' ? 1 : this.squareIds.length
        },
    },
    methods: {
        formatMoney,
        squareNames,
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.claimed {
    max-width: 440px;

    .yours {
        display:     flex;
        align-items: center;
        gap:         $space-3;
        font-size:   $text-xl;

        i {
            color:     $primary-dark;
            font-size: $text-3xl;
        }
    }

    .missed {
        @include amber-tint;
        padding:       $space-3 $space-4;
        border-radius: $radius-lg;
    }

    dl {
        margin-bottom: $standard-spacing;
        padding:       $space-4;
        border-radius: $radius-lg;
        background:    $surface-sunken;

        > div + div { margin-top: $space-3; }

        dt {
            color:     $text-secondary;
            font-size: $text-sm;
        }

        dd {
            font-weight: 600;

            &.notes {
                font-weight:   400;
                overflow-wrap: anywhere;
                white-space:   pre-wrap;
            }
        }
    }
}
</style>
