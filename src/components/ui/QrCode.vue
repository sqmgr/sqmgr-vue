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
    <svg class="qr-code" role="img" :aria-label="label" :viewBox="svg.viewBox" shape-rendering="crispEdges">
        <path :d="svg.path"/>
    </svg>
</template>

<script>
import {qrSvg} from "@/utils/qrSvg"

export default {
    name: "QrCode",
    props: {
        text: {
            type: String,
            required: true,
        },
        label: {
            type: String,
            default: 'QR code for the invite link',
        },
    },
    computed: {
        svg() {
            return qrSvg(this.text)
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

// Always dark on white, whatever is behind it, so that cameras can read it
.qr-code {
    display:            block;
    background:         #fff;
    border:             1px solid $border-color;
    border-radius:      $radius-lg;
    print-color-adjust: exact;

    path { fill: $midnight; }
}
</style>
