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
    <form class="claim-square" @submit.prevent="submit">
        <div class="field">
            <label for="name">Name</label>
            <input type="text" id="name" name="name" placeholder="Your name" v-model="name" required ref="name" :maxlength="maxLength">
        </div>

        <div class="buttons">
            <button v-if="canPickMore" type="button" class="secondary" @click="pickMore">Pick more squares</button>
            <button v-else type="button" class="secondary" @click="ModalController.hide()">Cancel</button>
            <button type="submit" :disabled="saving">Claim</button>
        </div>
    </form>
</template>

<script>
    import Claimed from './Claimed.vue'
    import ModalController from '@/controllers/ModalController'
    import EventBus from "@/models/EventBus";
    import {SQUARE_UPDATED} from "@/constants/events";
    import {claimAll} from "@/utils/claims";
    import sqmgrClient from "@/models/sqmgrClient";
    import sqmgrConfig from "@/models/sqmgrConfig";
    import { useSquareHighlight } from "@/composables/useSquareHighlight";

    export default {
        name: "Claim.vue",
        setup() {
            const { setPrimarySquare, startPicking, stopPicking } = useSquareHighlight()
            return { setPrimarySquare, startPicking, stopPicking }
        },
        props: {
            squareIds: {
                type: Array,
                required: true,
            },
            // Offers to claim other squares along with this one
            canPickMore: {
                type: Boolean,
                default: false,
            },
            poolConfig: {
                type: Object,
                required: true,
            },
        },
        data() {
            let name = null
            if ('localStorage' in window) {
                name = localStorage.getItem('claimant-name')
            }

            return {
                name,
                ModalController,
                maxLength: 100,
                saving: false,
            }
        },
        created() {
            sqmgrConfig().then(
                res => this.maxLength = res.claimantMaxLength
            )
                .catch(err => ModalController.showError(err))
        },
        mounted() {
            this.$refs.name.select()
        },
        methods: {
            pickMore() {
                this.startPicking(this.squareIds[0])
                ModalController.hide()
            },
            async submit() {
                if (!this.name) {
                    return
                }

                if ('localStorage' in window) {
                    localStorage.setItem('claimant-name', this.name)
                }

                // first click will be primary, second click will be to lock it in
                if (this.poolConfig.gridType === 'roll100') {
                    this.setPrimarySquare({
                        squareId: this.squareIds[0],
                        name: this.name,
                    })

                    ModalController.hideAll()
                    ModalController.showPrompt('Primary Selected', 'Your primary square has been selected. This square will be used for all games. Please now select your secondary square which will only be used for non-rollover games.', {
                        dismissButton: 'OK',
                    })

                    return
                }

                this.saving = true
                const {claimed, failed, error} = await claimAll(this.squareIds,
                    squareId => sqmgrClient.claimSquare(this.poolConfig.token, squareId, this.name))
                this.saving = false
                // Claimed squares update by themselves. The ones somebody else took don't.
                if (failed.length) EventBus.emit(SQUARE_UPDATED)

                if (claimed.length === 0) {
                    ModalController.showError(error)
                    return
                }

                this.stopPicking()
                ModalController.hideAll()
                // Organizers know how their own pool is paid for
                if (this.poolConfig.canPickSquares) {
                    ModalController.show('Claimed', Claimed, {
                        squareIds: claimed,
                        missed: failed,
                        poolConfig: this.poolConfig,
                    })
                }
            }
        }
    }
</script>
