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
    <div class="invite-players">
        <div class="message">
            <label for="invite-message">Your message</label>
            <textarea id="invite-message" v-model="message" rows="5"></textarea>
            <p class="hint">Your invite link is added at the end.</p>
        </div>

        <button v-if="canShare" type="button" class="lg share" @click="share">
            <i class="fas fa-share-alt"></i> Share
        </button>

        <div class="ways">
            <button type="button" class="secondary" @click="open('text', smsLink(text))">Text</button>
            <button type="button" class="secondary" 
                    @click="open('email', mailtoLink(`Squares: ${pool.name}`, text))">Email</button>
            <button type="button" class="secondary" @click="copy">{{ copied ? 'Copied' : 'Copy link' }}</button>
        </div>

        <div class="in-person">
            <h3>Together in person?</h3>
            <QrCode :text="qrLink"/>
            <p>Players point their camera here to join.</p>
            <div class="ways">
                <button type="button" class="secondary" @click="showFullScreen">Full screen</button>
                <button type="button" class="secondary" @click="printFlyer">Print a flyer</button>
            </div>
        </div>
    </div>
</template>

<script>
import ModalController from "@/controllers/ModalController"
import QrCode from "@/components/ui/QrCode"
import QrFullScreen from "@/components/pool/QrFullScreen"
import sqmgrClient from "@/models/sqmgrClient"
import toClipboard from "@/utils/toClipboard"
import {withSource} from "@/utils/arrival"
import {gameSummary, inviteMessage, mailtoLink, smsLink, withLink} from "@/utils/invite"

export default {
    name: "InvitePlayers",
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
        link: {
            type: String,
            required: true,
        },
    },
    data() {
        return {
            message: inviteMessage(this.pool.name, gameSummary(this.grids)),
            canShare: typeof navigator.share === 'function',
            copied: false,
        }
    },
    beforeUnmount() {
        clearTimeout(this.copiedTimer)
    },
    computed: {
        text() {
            return withLink(this.message, this.link)
        },
        qrLink() {
            return withSource(this.link, 'qr')
        },
    },
    methods: {
        smsLink,
        mailtoLink,
        track(way) {
            sqmgrClient.trackEvent(this.pool.token, 'invited', way)
        },
        share() {
            // The link stays in the text: some apps drop the text when they are
            // also given a separate link
            navigator.share({text: this.text})
                .then(() => this.track('share'))
                .catch(err => {
                    // Closing the share sheet isn't a failure
                    if (err.name !== 'AbortError') {
                        ModalController.showError(err)
                    }
                })
        },
        open(way, href) {
            this.track(way)
            window.location.href = href
        },
        copy() {
            toClipboard(this.link)
            this.track('copy')
            this.copied = true
            clearTimeout(this.copiedTimer)
            this.copiedTimer = setTimeout(() => this.copied = false, 1600)
        },
        showFullScreen() {
            this.track('qr')
            ModalController.show('Scan to join', QrFullScreen, {
                poolName: this.pool.name,
                link: this.qrLink,
            })
        },
        printFlyer() {
            ModalController.hideAll()
            this.$router.push(`/pool/${this.pool.token}/flyer`)
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

.invite-players {
    display:        flex;
    flex-direction: column;
    gap:            $space-4;
    width:          440px;
    max-width:      100%;

    .message {
        textarea { resize: vertical; }

        .hint {
            @include helper-text;
            margin-bottom: 0;
        }
    }

    .ways {
        display: flex;
        gap:     $space-2;
        width:   100%;

        button {
            flex:    1;
            padding: $space-2;
        }
    }

    .in-person {
        display:        flex;
        flex-direction: column;
        align-items:    center;
        gap:            $space-3;
        padding:        $space-5;
        background:     $primary-50;
        border:         1px solid $primary-100;
        border-radius:  $radius-lg;

        h3 {
            margin:    0;
            font-size: $text-lg;
        }

        .qr-code {
            width:  190px;
            height: 190px;
        }

        p {
            margin:     0;
            text-align: center;
        }
    }
}
</style>
