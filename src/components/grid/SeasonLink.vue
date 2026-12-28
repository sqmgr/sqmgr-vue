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
    <div class="season-link">
        <div class="season-hint">
            <i class="fas fa-wand-magic-sparkles"></i>
            Pick a team and a grid will be created for each of their remaining games.
        </div>

        <div class="field">
            <label for="season-league">League</label>
            <select id="season-league" v-model="selectedLeague" @change="leagueWasChanged">
                <option value="">Select a league...</option>
                <option value="nfl">NFL</option>
                <option value="ncaaf">NCAAF</option>
            </select>
            <small class="helper-text">Only NFL and NCAAF seasons can be linked.</small>
        </div>

        <div class="loading" v-if="loading">
            Loading teams...
        </div>

        <div class="field" v-if="selectedLeague && !loading && teams.length > 0">
            <label for="season-team">Team</label>
            <select id="season-team" v-model="selectedTeamId" @change="teamWasChanged">
                <option value="">Select a team...</option>
                <option v-for="team in teams" :key="team.id" :value="team.id">{{ teamName(team) }}</option>
            </select>
        </div>

        <div class="no-teams" v-if="selectedLeague && !loading && teams.length === 0">
            No teams found for this league.
        </div>
    </div>
</template>

<script>
import sqmgrClient from "@/models/sqmgrClient"
import ModalController from "@/controllers/ModalController"

export default {
    name: "SeasonLink",
    emits: ['change'],
    data() {
        return {
            selectedLeague: '',
            selectedTeamId: '',
            teams: [],
            loading: false,
        }
    },
    methods: {
        teamName(team) {
            return team.fullName || team.name || team.abbreviation || team.id
        },
        leagueWasChanged() {
            this.selectedTeamId = ''
            this.emitChange()
            this.loadTeams()
        },
        teamWasChanged() {
            this.emitChange()
        },
        emitChange() {
            this.$emit('change', {
                league: this.selectedLeague,
                teamId: this.selectedTeamId,
            })
        },
        async loadTeams() {
            if (!this.selectedLeague) {
                this.teams = []
                this.loading = false
                return
            }

            // responses can come back out of order when the league is changed quickly,
            // so only the response for the currently selected league is applied
            const league = this.selectedLeague
            this.loading = true

            try {
                const response = await sqmgrClient.getBDLTeams(league)
                if (league !== this.selectedLeague) return

                const teams = response.teams || []

                // Undetermined playoff opponents are stored as placeholder teams named "TBD".
                // They aren't real teams; Link to Playoffs covers those games.
                this.teams = teams
                    .filter((team) => this.teamName(team).trim().toLowerCase() !== 'tbd')
                    .sort((a, b) => this.teamName(a).localeCompare(this.teamName(b)))
            } catch (err) {
                if (league !== this.selectedLeague) return

                ModalController.showError(err)
                this.teams = []
            } finally {
                if (league === this.selectedLeague) {
                    this.loading = false
                }
            }
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

.season-link {
    margin-bottom: $standard-spacing;

    .season-hint {
        @include hint-box;
    }

    .loading {
        @include picker-message;
    }

    .no-teams {
        @include picker-message;
        font-style: italic;
    }

    .helper-text {
        @include helper-text;
    }
}
</style>
