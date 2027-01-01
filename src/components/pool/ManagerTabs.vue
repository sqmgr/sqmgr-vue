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
    <div class="tabs manager-tabs" role="tablist" aria-label="Manage this pool" @keydown="move">
        <button v-for="tab in tabs" :id="`manager-tab-${tab.key}`" :key="tab.key" ref="buttons" type="button" role="tab"
                :class="{ active: tab.key === modelValue }" :aria-selected="tab.key === modelValue"
                aria-controls="manager-panel" :tabindex="tab.key === modelValue ? 0 : -1"
                @click="$emit('update:modelValue', tab.key)">
            {{ tab.label }}
        </button>
    </div>
</template>

<script>
/** The sections of the organizer's tools. The panel next to it needs the id "manager-panel". */
export default {
    name: "ManagerTabs",
    props: {
        tabs: {
            type: Array, // of {key, label}
            required: true,
        },
        modelValue: {
            type: String,
            required: true,
        },
    },
    emits: ['update:modelValue'],
    methods: {
        move(event) {
            const step = {ArrowRight: 1, ArrowLeft: -1}[event.key]
            if (!step) return

            event.preventDefault()
            const current = this.tabs.findIndex(tab => tab.key === this.modelValue)
            const next = (current + step + this.tabs.length) % this.tabs.length
            this.$emit('update:modelValue', this.tabs[next].key)
            this.$refs.buttons[next].focus()
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.manager-tabs {
    margin-top:    0;
    margin-bottom: $space-4;

    button {
        flex:            1;
        justify-content: center;
        padding:         $space-3 $space-2;
        text-align:      center;
    }
}
</style>
