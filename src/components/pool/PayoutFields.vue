/*
Copyright 2027 Tom Peters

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
    <div class="payout-fields">
        <div v-for="period in periods" :key="period.key" class="field">
            <label :for="`${idPrefix}-${period.key}`">
                {{ period.label }} <span v-if="period.note" class="note">({{ period.note }})</span>
            </label>
            <input :id="`${idPrefix}-${period.key}`" type="text" inputmode="decimal" :value="modelValue[period.key]"
                   @input="$emit('update:modelValue', {...modelValue, [period.key]: $event.target.value})">
        </div>
    </div>
</template>

<script>
/** A box for what each period pays */
export default {
    name: "PayoutFields",
    props: {
        // What's typed for each period, by its key
        modelValue: {
            type: Object,
            required: true,
        },
        periods: {
            type: Array,
            required: true,
        },
        idPrefix: {
            type: String,
            required: true,
        },
    },
    emits: ['update:modelValue'],
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.payout-fields {
    display:               grid;
    grid-template-columns: repeat(auto-fit, minmax(40%, 1fr));
    gap:                   0 $space-4;
    // Keeps the boxes in line when a label takes two lines
    align-items:           end;

    .note {
        color:       $text-secondary;
        font-weight: 400;
        white-space: nowrap;
    }
}
</style>
