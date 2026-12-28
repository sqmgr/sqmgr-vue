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
    <div class="playoff-link">
        <div class="playoff-hint">
            <i class="fas fa-wand-magic-sparkles"></i>
            A grid will be created for every playoff game that hasn't started yet. Teams that aren't decided
            show as TBD and are filled in as the playoffs progress.
        </div>

        <div class="field">
            <label for="playoff-league">Playoffs</label>
            <select id="playoff-league" v-model="selectedLeague" @change="$emit('change', selectedLeague)">
                <option value="">Select a league...</option>
                <option value="nfl">NFL Playoffs</option>
                <option value="ncaaf">College Football Playoff (NCAAF)</option>
            </select>
            <small v-if="selectedLeague === 'ncaaf'" class="helper-text">Other bowl games aren't included.</small>
        </div>
    </div>
</template>

<script>
export default {
    name: "PlayoffLink",
    emits: ['change'],
    data() {
        return {
            selectedLeague: '',
        }
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

.playoff-link {
    margin-bottom: $standard-spacing;

    .playoff-hint {
        @include hint-box;
    }

    .helper-text {
        @include helper-text;
    }
}
</style>
