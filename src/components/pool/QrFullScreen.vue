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
    <!-- Modals are positioned with a transform, which would trap a full-screen child -->
    <Teleport to="body">
        <div class="qr-full-screen" role="dialog" aria-modal="true" :aria-label="`Scan to join ${poolName}`"
             @click="close">
            <h2>{{ poolName }}</h2>
            <QrCode :text="link"/>
            <p>Point your phone's camera here to join</p>
            <button ref="close" type="button" class="secondary" @click.stop="close">Close</button>
        </div>
    </Teleport>
</template>

<script>
import ModalController from "@/controllers/ModalController"
import QrCode from "@/components/ui/QrCode"

export default {
    name: "QrFullScreen",
    components: {QrCode},
    props: {
        poolName: {
            type: String,
            required: true,
        },
        link: {
            type: String,
            required: true,
        },
    },
    mounted() {
        this.$refs.close.focus()
    },
    methods: {
        close() {
            ModalController.hide()
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

.qr-full-screen {
    position:        fixed;
    inset:           0;
    z-index:         110; // above the modal that opened it
    display:         flex;
    flex-direction:  column;
    align-items:     center;
    justify-content: center;
    gap:             $space-5;
    padding:         $space-5;
    background:      #fff;
    text-align:      center;

    h2 {
        margin:        0;
        max-width:     100%;
        overflow-wrap: anywhere;
    }

    .qr-code {
        width:  min(90vw, 65vh);
        height: min(90vw, 65vh);
    }

    p {
        margin:    0;
        font-size: $text-xl;
    }
}
</style>
