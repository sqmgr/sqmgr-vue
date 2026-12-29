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
    <!-- Leaves room to scroll the last squares out from under the panel -->
    <div v-if="picked || claimed || lostSquare" class="claim-panel-space">
        <section ref="panel" class="claim-panel" aria-live="polite">
            <form v-if="picked" class="standalone" @submit.prevent="claim">
                <div class="panel-header">
                    <h2>Square {{ picked }}</h2>
                    <button type="button" class="sm secondary" @click="pickRandom">Pick one for me</button>
                    <button type="button" class="sm secondary" aria-label="Close" @click="close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <label for="claim-name">Name on the square</label>
                <div class="name-field">
                    <input id="claim-name" v-model="name" type="text" required :maxlength="maxLength"
                           autocomplete="name" placeholder="Your name"/>
                    <button type="submit" :disabled="claiming">Claim</button>
                </div>
                <p v-if="!numbersAreDrawn" class="hint">
                    Numbers are drawn later, so every square has the same chance.
                </p>
            </form>

            <template v-else>
                <div class="panel-header">
                    <h2 v-if="claimed">Square {{ claimed }} is yours</h2>
                    <h2 v-else>Square {{ lostSquare }} was just taken</h2>
                    <button type="button" class="sm secondary" aria-label="Close" @click="close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <p v-if="!claimed">Someone else got there first. Try another one.</p>
                <p v-else-if="numbersAreDrawn">Come back to this link to follow the game.</p>
                <p v-else>Come back to this link to see your numbers once they're drawn.</p>
                <button v-if="hasOpenSquares" type="button" @click="pickRandom">
                    {{ claimed ? 'Claim another square' : 'Pick one for me' }}
                </button>
            </template>
        </section>
    </div>
</template>

<script>
import ModalController from "@/controllers/ModalController"
import EventBus from "@/models/EventBus"
import ResponseError from "@/models/ResponseError"
import sqmgrClient from "@/models/sqmgrClient"
import sqmgrConfig from "@/models/sqmgrConfig"
import {SQUARE_UPDATED} from "@/constants/events"
import {useSquareHighlight} from "@/composables/useSquareHighlight"
import {openSquareIds, randomOpenSquare} from "@/utils/openSquares"

const NAME_KEY = 'claimant-name'

export default {
    name: "ClaimPanel",
    setup() {
        const {state: highlightState, setPickedSquare} = useSquareHighlight()
        return {highlightState, setPickedSquare}
    },
    props: {
        token: {
            type: String,
            required: true,
        },
        squares: {
            type: Object,
            required: true,
        },
        numbersAreDrawn: {
            type: Boolean,
            required: true,
        },
    },
    data() {
        return {
            name: localStorage.getItem(NAME_KEY) || '',
            maxLength: 100,
            claiming: false,
            claimed: null, // the square that was just claimed
            lostSquare: null, // the picked square, once someone else has claimed it
        }
    },
    created() {
        this.setPickedSquare(null)
        sqmgrConfig()
            .then(config => this.maxLength = config.claimantMaxLength)
            .catch(err => ModalController.showError(err))
    },
    beforeUnmount() {
        this.setPickedSquare(null)
    },
    computed: {
        picked() {
            return this.highlightState.pickedSquare
        },
        hasOpenSquares() {
            return openSquareIds(this.squares).length > 0
        },
    },
    watch: {
        picked(squareId) {
            if (squareId) {
                this.claimed = null
                this.lostSquare = null
                this.$nextTick(() => this.showSquare(squareId))
            }
        },
        squares(squares) {
            // While claiming, the square may be taken because it's now ours
            if (this.picked && !this.claiming && squares[this.picked]?.state !== 'unclaimed') {
                this.lose(this.picked)
            }
        },
    },
    methods: {
        pickRandom() {
            this.setPickedSquare(randomOpenSquare(this.squares, this.picked))
        },
        // Scrolls to a square that is off the screen or behind the panel
        showSquare(squareId) {
            const square = document.querySelector(`[data-square-id="${squareId}"]`)
            const panel = this.$refs.panel
            if (!square || !panel) return

            const {top, bottom, left, right} = square.getBoundingClientRect()
            if (top < 0 || bottom > panel.getBoundingClientRect().top || left < 0 || right > window.innerWidth) {
                square.scrollIntoView({behavior: 'smooth', block: 'center', inline: 'center'})
            }
        },
        lose(squareId) {
            this.setPickedSquare(null)
            this.lostSquare = squareId
        },
        close() {
            this.setPickedSquare(null)
            this.claimed = null
            this.lostSquare = null
        },
        claim() {
            const name = this.name.trim()
            const squareId = this.picked
            if (!name || this.claiming) return

            localStorage.setItem(NAME_KEY, name)
            this.claiming = true
            sqmgrClient.claimSquare(this.token, squareId, name)
                .then(() => {
                    this.setPickedSquare(null)
                    this.claimed = squareId
                })
                .catch(err => {
                    if (err instanceof ResponseError && err.message === 'square has already been claimed') {
                        this.lose(squareId)
                        EventBus.emit(SQUARE_UPDATED, true)
                        return
                    }

                    ModalController.showError(err)
                })
                .finally(() => this.claiming = false)
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

.claim-panel-space {
    height: 230px;

    @media print { display: none; }

    .claim-panel {
        position:       fixed;
        bottom:         0;
        left:           50%;
        z-index:        50; // over the page, under modals
        width:          100%;
        max-width:      480px;
        transform:      translateX(-50%);
        padding:        $space-4 $space-4 calc(#{$space-5} + env(safe-area-inset-bottom));
        background:     $surface-elevated;
        border:         1px solid $border-color;
        border-bottom:  none;
        border-radius:  $radius-xl $radius-xl 0 0;
        box-shadow:     0 -4px 16px rgba(0, 0, 0, 0.12);

        .panel-header {
            display:       flex;
            align-items:   center;
            gap:           $space-2;
            margin-bottom: $space-3;

            h2 {
                flex:      1;
                margin:    0;
                font-size: 1.25rem;
            }
        }

        .name-field {
            display: flex;
            gap:     $space-2;

            input {
                flex:      1;
                min-width: 0;
                font-size: 1rem; // anything smaller makes iPhones zoom in
            }
        }

        p {
            margin-bottom: $space-3;

            &.hint {
                @include helper-text;
                margin: $space-3 0 0;
            }
        }
    }
}
</style>
