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
    <section class="pool-flyer">
        <div class="flyer-options">
            <div class="options-header">
                <router-link :to="`/pool/${token}`"><i class="fas fa-arrow-left"></i> {{ pool.name }}</router-link>
                <button type="button" :disabled="!link" @click="print"><i class="fas fa-print"></i> Print</button>
            </div>
            <label for="flyer-note" class="optional">Your note</label>
            <textarea id="flyer-note" v-model="note" rows="2" maxlength="160"
                      placeholder="Price, prizes, or who to pay"></textarea>
            <p v-if="pool.passwordRequired" class="hint">
                Changing the pool's join password makes the code on printed flyers stop working.
            </p>
        </div>

        <LoadingIndicator v-if="!link" text="Loading..."/>

        <!-- Everything is sized from the sheet's width, so it looks the same on a phone and on paper -->
        <div v-else class="flyer-frame">
            <article class="flyer">
                <div class="flyer-body">
                    <p class="pool-name">{{ pool.name }}</p>
                    <h1>Grab a square</h1>
                    <p v-if="summary.game || summary.date" class="game">
                        <span v-if="summary.game">{{ summary.game }}</span>
                        <strong v-if="summary.date">{{ summary.date }}</strong>
                    </p>
                    <div class="how-to-join">
                        <QrCode :text="link"/>
                        <ol>
                            <li>Scan with your phone's camera</li>
                            <li>Pick an open square</li>
                            <li>Add your name</li>
                        </ol>
                    </div>
                    <p v-if="note.trim()" class="note">{{ note }}</p>
                </div>
                <div class="flyer-footer">
                    <span>No account or app needed</span>
                    <span>Made with sqmgr.com</span>
                </div>
            </article>
        </div>
    </section>
</template>

<script>
import ModalController from "@/controllers/ModalController"
import LoadingIndicator from "@/components/ui/LoadingIndicator"
import QrCode from "@/components/ui/QrCode"
import sqmgrClient from "@/models/sqmgrClient"
import {withSource} from "@/utils/arrival"
import {gameSummary, inviteLink} from "@/utils/invite"

export default {
    name: "PoolFlyer",
    components: {LoadingIndicator, QrCode},
    props: {
        token: {
            type: String,
            required: true,
        },
        initialPool: {
            type: Object,
            required: true,
        },
    },
    data() {
        return {
            pool: this.initialPool,
            grids: [],
            link: null,
            note: '',
        }
    },
    created() {
        // Only managers can get the invite link
        if (!this.pool.isPoolManager) {
            this.$router.replace(`/pool/${this.token}`)
            return
        }

        document.title = `Flyer: ${this.pool.name} - SqMGR`
        Promise.all([
            sqmgrClient.getPoolGridsByToken(this.token),
            sqmgrClient.getPoolInviteToken(this.token),
        ])
            .then(([{grids}, {token}]) => {
                this.grids = grids
                this.link = withSource(inviteLink(window.location.origin, this.pool, token), 'flyer')
            })
            .catch(err => ModalController.showError(err))
    },
    computed: {
        summary() {
            return gameSummary(this.grids)
        },
    },
    methods: {
        print() {
            sqmgrClient.trackEvent(this.token, 'invited', 'flyer')
            window.print()
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

// One inch on a sheet of US Letter paper, which is 8.5 inches wide
@function inches($n) {
    @return calc(100cqw / 8.5 * #{$n});
}

.pool-flyer {
    max-width: 816px;
    margin:    0 auto;

    .flyer-options {
        margin-bottom: $space-6;

        .options-header {
            display:         flex;
            align-items:     center;
            justify-content: space-between;
            gap:             $space-4;
            margin-bottom:   $space-4;
        }

        .hint { @include helper-text; }
    }

    .flyer-frame {
        container-type: inline-size;

        .flyer {
            display:            flex;
            flex-direction:     column;
            aspect-ratio:       8.5 / 11;
            overflow:           hidden;
            background:         #fff;
            border-top:         inches(0.3) solid $primary-dark;
            box-shadow:         $shadow-card;
            color:              #0f1218;
            font-size:          inches(0.31);
            line-height:        1.35;
            print-color-adjust: exact;

            p { margin: 0; }

            .flyer-body {
                flex:            1;
                min-height:      0;
                display:         flex;
                flex-direction:  column;
                align-items:     center;
                justify-content: space-evenly;
                padding:         inches(0.3) inches(0.6);
                text-align:      center;
                overflow-wrap:   anywhere;

                .pool-name { font-weight: 600; }

                h1 {
                    margin:      0;
                    font-size:   inches(1.4);
                    line-height: 1.04;
                }

                .game {
                    span,
                    strong { display: block; }
                }

                .how-to-join {
                    display:     flex;
                    align-items: center;
                    gap:         inches(0.35);
                    text-align:  left;

                    .qr-code {
                        flex:   none;
                        width:  inches(3);
                        height: inches(3);
                    }

                    ol {
                        margin:      0;
                        list-style:  none;
                        font-size:   inches(0.26);
                        font-weight: 500;
                        line-height: 1.25;

                        li {
                            display:           flex;
                            align-items:       center;
                            gap:               inches(0.18);
                            counter-increment: step;

                            &:not(:last-child) { margin-bottom: inches(0.22); }

                            &::before {
                                @include flex-center;
                                content:       counter(step);
                                flex:          none;
                                width:         inches(0.5);
                                height:        inches(0.5);
                                border-radius: $radius-full;
                                background:    $primary-dark;
                                color:         #fff;
                            }
                        }
                    }
                }

                .note {
                    font-size: inches(0.25);
                    color:     inherit;
                }
            }

            .flyer-footer {
                display:         flex;
                justify-content: space-between;
                margin:          0 inches(0.6);
                padding:         inches(0.18) 0 inches(0.45);
                border-top:      inches(0.02) solid #0f1218;
                font-size:       inches(0.19);
            }
        }
    }
}

// A named page, so that other pages keep their own print margins
@page flyer {
    margin: 0;
}

@media print {
    .pool-flyer {
        page: flyer;

        .flyer-options { display: none; }

        // Covers the page, without the space around the app's content
        .flyer-frame {
            position: fixed;
            inset:    0;

            .flyer {
                height:       100%;
                aspect-ratio: auto;
                box-shadow:   none;
            }
        }
    }
}
</style>
