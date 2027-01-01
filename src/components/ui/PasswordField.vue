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
    <div class="field">
        <label for="password">{{ label }}</label>
        <div class="password">
            <input id="password" ref="password" v-model="password" :type="isShown ? 'text' : 'password'"
                   name="password" autocomplete="off" autocapitalize="off" spellcheck="false"
                   :minlength="minLength" aria-describedby="password-requirement" required/>
            <button type="button" class="sm secondary" :aria-pressed="isShown" aria-controls="password"
                    @click="isShown = !isShown">
                {{ isShown ? 'Hide' : 'Show' }}
            </button>
        </div>
        <p id="password-requirement" class="requirement">At least {{ minLength }} characters. Everyone who joins uses the same one.</p>
    </div>
</template>

<script>
export default {
    name: "PasswordField",
    props: {
        label: {
            type: String,
            default: 'Join Password',
        },
        minLength: {
            type: Number,
            default: 8,
        },
        modelValue: {
            type: String,
            default: '',
        },
    },
    emits: ['update:modelValue'],
    data() {
        return {
            // People share this password, so they have to be able to read it
            isShown: false,
        }
    },
    computed: {
        password: {
            get() {
                return this.modelValue
            },
            set(password) {
                this.$emit('update:modelValue', password)
            },
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.field {
    .password {
        display:     flex;
        align-items: stretch;
        gap:         $space-2;

        input {
            flex:      1;
            min-width: 0;
            margin:    0;
        }
    }

    .requirement {
        margin:    $space-1 0 0;
        color:     $text-secondary;
        font-size: $text-sm;
    }
}
</style>
