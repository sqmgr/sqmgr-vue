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
    <section v-if="isVisible" class="setup-checklist">
        <div class="checklist-header">
            <h2>Get your pool going</h2>
            <div class="progress">
                <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: `${doneCount / steps.length * 100}%` }"></div>
                </div>
                <span>{{ doneCount }} of {{ steps.length }} done</span>
            </div>
            <button type="button" class="sm secondary" @click="hide">Hide checklist</button>
        </div>

        <div class="checklist-body">
            <ol>
                <li v-for="step in steps" :key="step.key"
                    :class="{ done: step.done, current: step.key === current }">
                    <!-- There is nothing to go back to in the first step -->
                    <component :is="step.key === 'create' ? 'div' : 'button'" class="step"
                               :type="step.key === 'create' ? null : 'button'"
                               :aria-current="step.key === current ? 'step' : null"
                               @click="open(step.key)">
                        <span class="marker"><i v-if="step.done" class="fas fa-check"></i></span>
                        <span>
                            <span class="title">{{ text[step.key].title }}<span v-if="step.done"
                                                                                class="visually-hidden"> (done)</span></span>
                            <span class="note">{{ step.done ? text[step.key].doneNote : text[step.key].note }}</span>
                        </span>
                    </component>
                </li>
            </ol>

            <div class="step-panel">
                <template v-if="current === 'game'">
                    <h3>Set up your game</h3>
                    <p>Link a real game or name the two teams yourself, so players know what they're playing for.</p>
                    <div class="actions">
                        <button type="button" @click="$emit('set-up-game')">
                            {{ isCurrentDone ? 'Change the game' : 'Set up the game' }}
                        </button>
                        <button type="button" class="secondary" @click="moveOn">
                            {{ isCurrentDone ? 'Continue' : 'Skip' }}
                        </button>
                    </div>
                </template>

                <template v-else-if="current === 'claim'">
                    <h3>{{ isCurrentDone ? 'Claim another square' : 'Claim the first square' }}</h3>
                    <p v-if="isCurrentDone">Your players won't open an empty grid now. You can still take more squares.</p>
                    <p v-else>Take a square yourself so your players don't open an empty grid.</p>
                    <div class="actions">
                        <button v-if="canClaimAnySquare" type="button" @click="$emit('claim-any')">Pick one for me</button>
                        <button type="button" :class="{ secondary: canClaimAnySquare }" @click="$emit('show-grid')">
                            Choose from the grid
                        </button>
                        <button type="button" class="secondary" @click="moveOn">
                            {{ isCurrentDone ? 'Continue' : 'Skip' }}
                        </button>
                    </div>
                </template>

                <div v-else-if="current === 'invite'" class="invite">
                    <div class="invite-link">
                        <h3>Invite your players</h3>
                        <p>Send this link to your group. Players can claim squares right away, with no account.</p>
                        <template v-if="link">
                            <div class="link-field">
                                <input type="text" readonly :value="link" aria-label="Invite link"
                                       @focus="$event.target.select()"/>
                                <button type="button" @click="copyLink">
                                    <i class="fas fa-copy"></i> Copy link
                                </button>
                            </div>
                            <div class="actions">
                                <button type="button" class="secondary" @click="$emit('invite')">Text or email it</button>
                                <button type="button" class="secondary"
                                        @click="$router.push(`/pool/${pool.token}/flyer`)">Print a flyer
                                </button>
                                <button type="button" class="secondary" @click="moveOn">
                                    {{ isCurrentDone ? 'Continue' : "I've sent it" }}
                                </button>
                            </div>
                        </template>
                    </div>
                    <figure v-if="link">
                        <QrCode :text="withSource(link, 'qr')"/>
                        <figcaption>Scan to join</figcaption>
                    </figure>
                </div>

                <template v-else>
                    <h3>Your pool is ready</h3>
                    <p>Choose any step to go back to it.</p>
                </template>
            </div>
        </div>
    </section>
</template>

<script>
import QrCode from "@/components/ui/QrCode"
import toClipboard from "@/utils/toClipboard"
import sqmgrClient from "@/models/sqmgrClient"
import {withSource} from "@/utils/arrival"
import {isSetUp, setupSteps} from "@/utils/setupSteps"

const TEXT = {
    create: {title: 'Create your pool', doneNote: 'Ready to go'},
    game: {title: 'Set up your game', note: 'Teams and date', doneNote: 'Teams are set'},
    claim: {title: 'Claim the first square', note: 'Get the grid started', doneNote: 'The grid is started'},
    invite: {title: 'Invite your players', note: 'Share a link or a QR code', doneNote: 'Players are invited'},
}

export default {
    name: "SetupChecklist",
    components: {QrCode},
    props: {
        pool: {
            type: Object,
            required: true,
        },
        grids: {
            type: Array,
            required: true,
        },
        squares: {
            type: Object,
            required: true,
        },
        otherMembers: {
            type: Number,
            required: true,
        },
        userId: {
            type: Number,
            required: true,
        },
        // null until the invite has loaded
        link: {
            type: String,
            default: null,
        },
    },
    // 'visible' tells the page whether the checklist is showing
    emits: ['set-up-game', 'claim-any', 'show-grid', 'invite', 'copied', 'visible'],
    data() {
        return {
            text: TEXT,
            hidden: false,
            skipped: [],
            opened: null, // a step chosen from the list, instead of the next one
        }
    },
    created() {
        try {
            Object.assign(this, JSON.parse(localStorage.getItem(this.storageKey)))
        } catch {
            // Nothing usable was saved, so start from the beginning
        }
    },
    computed: {
        storageKey() {
            return `setup-checklist-${this.pool.token}`
        },
        steps() {
            return setupSteps(this)
        },
        current() {
            return this.opened ?? this.steps.find(step => step.next)?.key
        },
        isCurrentDone() {
            return this.steps.some(step => step.key === this.current && step.done)
        },
        doneKeys() {
            return this.steps.filter(step => step.done).map(step => step.key)
        },
        doneCount() {
            return this.doneKeys.length
        },
        isVisible() {
            return !this.hidden && !isSetUp(this)
        },
        canClaimAnySquare() {
            // A rollover pool needs a second square, which is chosen on the grid
            return this.pool.gridType !== 'roll100'
        },
    },
    watch: {
        isVisible: {
            immediate: true,
            handler(isVisible) {
                this.$emit('visible', isVisible)
            },
        },
        // Finishing the opened step leads on to the next one
        doneCount() {
            this.opened = null
        },
        doneKeys(keys, oldKeys) {
            if (this.hidden) return

            keys.filter(key => !oldKeys.includes(key))
                .forEach(key => sqmgrClient.trackEvent(this.pool.token, 'setup-done', key))
        },
    },
    beforeUnmount() {
        this.$emit('visible', false)
    },
    methods: {
        withSource,
        open(key) {
            if (key !== 'create') {
                this.opened = key
            }
        },
        save() {
            try {
                localStorage.setItem(this.storageKey, JSON.stringify({hidden: this.hidden, skipped: this.skipped}))
            } catch {
                // Storage can be full or turned off. The choice lasts until the page is reloaded.
            }
        },
        hide() {
            this.hidden = true
            this.save()
            sqmgrClient.trackEvent(this.pool.token, 'setup-hidden')
        },
        moveOn() {
            if (!this.isCurrentDone && !this.skipped.includes(this.current)) {
                // Skipping the invite step says that it's done
                if (this.current !== 'invite') {
                    sqmgrClient.trackEvent(this.pool.token, 'setup-skipped', this.current)
                }
                this.skipped = [...this.skipped, this.current]
                this.save()
            }
            this.opened = null
        },
        copyLink(event) {
            toClipboard(this.link)
            sqmgrClient.trackEvent(this.pool.token, 'invited', 'copy')
            this.$emit('copied', event)
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

.setup-checklist {
    @include card-base($radius-xl);
    overflow:      hidden;
    margin-bottom: $space-6;

    @media print { display: none; }

    .checklist-header {
        @include card-header;
        flex-wrap: wrap;
        gap:       $space-2 $space-5;

        h2 {
            margin:    0;
            font-size: $text-xl;
        }

        .progress {
            flex:        1;
            display:     flex;
            align-items: center;
            gap:         $space-3;
            font-size:   $text-sm;
            color:       $text-secondary;

            .progress-bar {
                flex:          1;
                max-width:     240px;
                height:        6px;
                background:    $light-gray;
                border-radius: $radius-full;
                overflow:      hidden;

                .progress-fill {
                    height:     100%;
                    background: $primary;
                    transition: width var(--transition-slow);
                }
            }

            span { white-space: nowrap; }
        }

        @include mobile {
            h2 { flex: 1; }

            .progress {
                flex:  0 0 100%;
                order: 1;

                .progress-bar { max-width: none; }
            }
        }
    }

    .checklist-body {
        display:               grid;
        grid-template-columns: minmax(280px, 1fr) 2fr;

        @include tablet { display: block; }

        ol {
            list-style: none;
            margin:     0;
            padding:    $space-3 0;

            li {
                .step {
                    all:        unset;
                    display:    flex;
                    gap:        $space-3;
                    box-sizing: border-box;
                    width:      100%;
                    padding:    $space-3 $space-5;
                }

                button.step {
                    cursor: pointer;

                    &:hover .title { text-decoration: underline; }

                    &:focus-visible {
                        outline:        2px solid $primary;
                        outline-offset: -2px;
                    }
                }

                .marker {
                    @include flex-center;
                    flex:          none;
                    width:         26px;
                    height:        26px;
                    border:        2px solid $border-color;
                    border-radius: $radius-full;
                    color:         #fff;
                    font-size:     $text-xs;
                }

                .title {
                    display:     block;
                    line-height: 26px;
                }

                .note {
                    display:   block;
                    font-size: $text-sm;
                    color:     $text-secondary;
                }

                &.done .marker {
                    background:   $primary;
                    border-color: $primary;
                }

                &.current {
                    background: $primary-50;

                    .title { font-weight: 700; }
                }

                &.current:not(.done) {
                    .marker {
                        border-color: $primary;
                        background:   radial-gradient(circle, $primary 5px, transparent 5.5px);
                    }
                }
            }

            .visually-hidden {
                position:  absolute;
                width:     1px;
                height:    1px;
                overflow:  hidden;
                clip-path: inset(50%);
            }
        }

        .step-panel {
            display:         flex;
            flex-direction:  column;
            justify-content: center;
            padding:         $space-6;
            background:      $primary-50;

            h3 { margin-bottom: $space-2; }

            p {
                margin-bottom: $space-4;
                line-height:   1.5;
            }

            .actions {
                display:   flex;
                flex-wrap: wrap;
                gap:       $space-2;
            }

            .invite {
                display:     flex;
                align-items: center;
                gap:         $space-8;

                .invite-link {
                    flex:      1;
                    min-width: 0;

                    .link-field {
                        display:       flex;
                        gap:           $space-2;
                        margin-bottom: $space-3;

                        input {
                            flex:          1;
                            min-width:     0;
                            text-overflow: ellipsis;
                        }

                        button { flex: none; }
                    }
                }

                figure {
                    flex:       none;
                    text-align: center;
                    font-size:  $text-sm;

                    .qr-code {
                        width:         176px;
                        height:        176px;
                        margin-bottom: $space-2;
                    }
                }

                @include mobile {
                    flex-direction: column;
                    align-items:    stretch;
                    gap:            $space-5;

                    .invite-link .link-field { flex-wrap: wrap; }

                    .invite-link .link-field input { flex-basis: 100%; }

                    .invite-link .link-field button { flex: 1; }

                    figure .qr-code { margin: 0 auto $space-2; }
                }
            }
        }
    }
}
</style>
