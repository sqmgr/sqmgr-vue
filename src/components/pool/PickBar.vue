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
    <div class="pick-bar" role="region" aria-label="Squares you picked">
        <p aria-live="polite">
            <strong>{{ picks.length ? squareNames(picks) : 'Tap the squares you want' }}</strong>
            <span v-if="picks.length && poolConfig.squarePrice" class="price">
                {{ formatMoney(poolConfig.squarePrice * picks.length) }}
            </span>
        </p>
        <div class="actions">
            <button type="button" class="secondary" @click="stopPicking">Cancel</button>
            <button type="button" :disabled="picks.length === 0" @click="claim">
                Claim {{ picks.length || '' }} {{ picks.length === 1 ? 'square' : 'squares' }}
            </button>
        </div>
    </div>
</template>

<script>
import Claim from "@/components/square/Claim"
import {useSquareHighlight} from "@/composables/useSquareHighlight"
import ModalController from "@/controllers/ModalController"
import {squareNames, stillOpen} from "@/utils/claims"
import {formatMoney} from "@/utils/money"

/** Stays in view while a player picks several squares to claim together */
export default {
    name: "PickBar",
    props: {
        poolConfig: {
            type: Object,
            required: true,
        },
        squares: {
            type: Object,
            required: true,
        },
    },
    setup() {
        const {state, stopPicking} = useSquareHighlight()
        return {highlightState: state, stopPicking}
    },
    computed: {
        picks() {
            return stillOpen(this.highlightState.selectedSquares, this.squares).sort((a, b) => a - b)
        },
    },
    beforeUnmount() {
        this.stopPicking()
    },
    methods: {
        formatMoney,
        squareNames,
        claim() {
            ModalController.show(`Claim ${squareNames(this.picks)}`, Claim, {
                poolConfig: this.poolConfig,
                squareIds: this.picks,
            })
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.pick-bar {
    position:        sticky;
    bottom:          $space-3;
    // Above the grid's own team names, which stay in view too
    z-index:         30;
    display:         flex;
    flex-wrap:       wrap;
    align-items:     center;
    justify-content: space-between;
    gap:             $space-3 $space-4;
    padding:         $space-3 $space-4;
    border-radius:   $radius-xl;
    background:      $midnight;
    box-shadow:      var(--shadow-xl);
    color:           #fff;

    p {
        flex:   1 1 180px;
        margin: 0;

        .price {
            margin-left: $space-2;
            color:       $on-dark-muted;
        }
    }

    .actions {
        display: flex;
        gap:     $space-2;

        // The global style is for light backgrounds
        .secondary {
            border-color: rgba(#fff, 0.4);
            color:        #fff;
        }
    }

    @media print { display: none; }
}
</style>
