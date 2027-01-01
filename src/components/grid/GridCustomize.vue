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

// TODO - handle max lengths and notification

<template>
    <section class="grid-customize">
        <form @submit.prevent="submit">
            <template v-if="errors">
                <template v-for="(errList, errKey) in errors" :key="errKey">
                    <div class="errors">
                        <h2>Error</h2>

                        <p>Please correct the following errors:</p>

                        <ul>
                            <li>{{ errKey }}
                                <ul>
                                    <li v-for="err in errList" :key="err">{{ err }}</li>
                                </ul>
                            </li>
                        </ul>
                    </div>
                </template>
            </template>
            <fieldset>
                <legend>Game</legend>

                <!-- A linked game is unlinked before choosing another way -->
                <div v-if="!form.bdlEventId" class="event-mode-toggle" role="radiogroup" aria-label="How to add the game">
                    <label v-for="mode in eventModes" :key="mode.value" class="event-mode" :class="{ active: eventMode === mode.value }">
                        <input v-model="eventMode" type="radio" name="event-mode" :value="mode.value">
                        {{ mode.label }}
                    </label>
                </div>
                <p v-if="!form.bdlEventId" class="event-mode-hint">{{ currentMode.hint }}</p>

                <SeasonLink v-if="isSeasonMode" @change="onSeasonChanged"/>

                <PlayoffLink v-if="isPlayoffsMode" @change="playoffsLeague = $event"/>

                <EventSearch
                    v-if="eventMode === 'live' && !form.bdlEventId"
                    ref="eventSearch"
                    @selected="onEventSelected"
                    :initial-event="form.bdlEvent"
                />

                <div v-if="form.bdlEventId && !isMultipleMode" class="linked-event-notice">
                    <div class="linked-event-header">
                        <span class="linked-event-icon">
                            <i class="fas fa-link"></i>
                        </span>
                        <span class="linked-event-label">Linked Event</span>
                        <span v-if="isLinkedEventFinal" class="final-badge">
                            <i class="fas fa-flag-checkered"></i> Final
                        </span>
                        <button v-else type="button" class="sm destructive" @click="unlinkEvent">Unlink</button>
                    </div>
                    <div class="linked-event-body">
                        <div class="linked-event-matchup">
                            <span class="team-name">{{ linkedAwayTeamName }}</span>
                            <span class="at-separator">@</span>
                            <span class="team-name">{{ linkedHomeTeamName }}</span>
                        </div>
                        <div class="linked-event-meta">
                            <span v-if="form.bdlEvent?.name" class="event-tag">
                                <i class="fas fa-trophy"></i> {{ form.bdlEvent.name }}
                            </span>
                            <span v-if="linkedEventDate" class="event-tag">
                                <i class="fas fa-calendar-alt"></i> {{ linkedEventDate }}
                            </span>
                        </div>
                    </div>
                    <div v-if="isLinkedEventFinal" class="final-details">
                        This game has ended and cannot be unlinked
                    </div>
                </div>
            </fieldset>

            <template v-if="!isMultipleMode">
                <fieldset>
                    <div v-if="eventMode === 'manual'" class="teams-row">
                        <GridCustomizeTeam name="Away Team" part="name" v-model="form.awayTeam"/>
                        <GridCustomizeTeam name="Home Team" part="name" v-model="form.homeTeam"/>
                    </div>

                    <div v-if="eventMode === 'manual'" class="field">
                        <label for="event-date" class="optional">Date</label>
                        <input type="date" id="event-date" name="event-date" v-model="form.eventDate">
                    </div>

                    <div v-if="form.bdlEventId" class="field">
                        <label for="payout-config">Pays on</label>
                        <select id="payout-config" v-model="form.payoutConfig">
                            <option value="standard">{{ payoutLabel('standard') }}</option>
                            <option value="hf">{{ payoutLabel('hf') }}</option>
                            <option v-if="!isNCAAB" value="123f">{{ payoutLabel('123f') }}</option>
                        </select>
                        <small v-if="unusedPayoutNumbers" class="payout-mismatch">
                            <i class="fas fa-exclamation-triangle"></i>
                            This pool draws {{ unusedPayoutNumbers }} numbers, but this game doesn't pay those
                            periods, so those numbers won't decide any winners.
                        </small>
                    </div>

                    <div class="field radio" v-if="pool.gridType === 'roll100'">
                        <label>Rollover?</label>
                        <label><input type="radio" v-model="form.rollover" :value="false"> No</label>
                        <label><input type="radio" v-model="form.rollover" :value="true"> Yes</label>
                    </div>
                </fieldset>

                <!-- A browser can't point to a field with a mistake while it's closed -->
                <details class="more-options" :open="showMore" @toggle="showMore = $event.target.open"
                         @invalid.capture="showMore = true">
                    <summary>
                        <span>More options</span>
                        <span class="summary-hint">{{ moreOptionsHint }}</span>
                        <i class="fas fa-chevron-down"></i>
                    </summary>

                    <div class="field">
                        <label for="notes" class="optional">Note to players</label>
                        <textarea id="notes" :maxlength="notesMaxLength" name="notes"
                                  placeholder="How to pay you, or anything else they should know"
                                  v-model="form.notes"></textarea>
                    </div>

                    <div class="field">
                        <label for="label" class="optional">Game name</label>
                        <input type="text" id="label" name="label" placeholder="Week 1, Super Bowl…" v-model="form.label">
                    </div>

                    <div v-if="eventMode === 'manual'" class="teams-row">
                        <GridCustomizeTeam name="Away Team" part="colors" v-model="form.awayTeam"/>
                        <GridCustomizeTeam name="Home Team" part="colors" v-model="form.homeTeam"/>
                    </div>

                    <div class="branding-section">
                        <div class="branding-fields">
                            <div class="field">
                                <label for="branding-image-url" class="optional">Logo address</label>
                                <input type="url" id="branding-image-url" name="branding-image-url"
                                       placeholder="https://example.com/logo.png"
                                       v-model="form.brandingImageUrl">
                                <small class="helper-text">An image that's already online, such as a sponsor's logo. It's shown next to the grid.</small>
                            </div>

                            <div class="field" v-if="form.brandingImageUrl">
                                <label for="branding-image-alt" class="optional">Logo description</label>
                                <input type="text" id="branding-image-alt" name="branding-image-alt"
                                       placeholder="For people who can't see it"
                                       v-model="form.brandingImageAlt">
                            </div>
                        </div>

                        <div class="branding-preview" v-if="form.brandingImageUrl">
                            <span class="preview-label">Preview</span>
                            <img :src="form.brandingImageUrl" :alt="form.brandingImageAlt || 'Branding image'"
                                 @error="onImageError" @load="onImageLoad" :class="{ 'image-error': imageError }">
                            <small v-if="imageError" class="error-text">Unable to load image. Please check the URL.</small>
                        </div>
                    </div>
                </details>
            </template>

            <div class="buttons">
                <button type="button" class="secondary" @click.prevent="didClickCancel">Cancel</button>
                <button type="submit" name="submit" :disabled="submitDisabled">{{ submitLabel }}</button>
            </div>
        </form>
    </section>
</template>

<script>
import GridCustomizeTeam from './GridCustomizeTeam.vue'
import EventSearch from '../admin/EventSearch.vue'
import SeasonLink from './SeasonLink.vue'
import PlayoffLink from './PlayoffLink.vue'
import ModalController from '@/controllers/ModalController'
import sqmgrClient from "@/models/sqmgrClient"
import sqmgrConfig from "@/models/sqmgrConfig"
import {unusedRotationSets, periodList} from "@/utils/payoutMismatch"
import {linkSummary} from "@/utils/linkSummary"
import {payoutLabel} from "@/utils/gridLabels"

const EVENT_MODES = [
    {value: 'live', label: 'Find a game', hint: 'Teams, colors and scores fill in on their own, and the winning squares are marked for you.'},
    {value: 'season', label: 'Whole season', multiple: true, hint: "Pick a team to add all of its games for the season."},
    {value: 'playoffs', label: 'Playoffs', multiple: true, hint: 'Pick a league to add every playoff game. Teams fill in as the bracket does.'},
    {value: 'manual', label: 'Type it in', hint: "For a game that isn't listed. You'll mark the winners yourself."},
]

export default {
    name: "GridCustomize",
    components: {GridCustomizeTeam, EventSearch, SeasonLink, PlayoffLink},
    props: {
        token: {
            type: String,
            required: true,
        },
        pool: {
            type: Object,
            required: true,
        },
        grid: {
            type: Object,
            required: false,
        },
    },
    data() {
        return {
            ModalController,
            errors: null,
            notesMaxLength: 200,
            config: null,
            imageError: false,
            eventMode: 'live',
            linkSubmitting: false,
            showMore: false,
            season: {
                league: '',
                teamId: '',
            },
            playoffsLeague: '',
            form: {
                eventDate: '0000-00-00',
                notes: '',
                rollover: false,
                label: '',
                brandingImageUrl: '',
                brandingImageAlt: '',
                bdlEventId: null,
                bdlEvent: null,
                payoutConfig: 'standard',
                awayTeam: {
                    name: '',
                    color1: '',
                    color2: '',
                },
                homeTeam: {
                    name: '',
                    color1: '',
                    color2: '',
                },
            },
        }
    },
    computed: {
        // linking a season or the playoffs creates several grids at once, so it's only offered when creating a new grid
        canLinkMultiple() {
            return !this.grid
        },
        eventModes() {
            return EVENT_MODES.filter(mode => this.canLinkMultiple || !mode.multiple)
        },
        currentMode() {
            return EVENT_MODES.find(mode => mode.value === this.eventMode)
        },
        // Says what's already filled in, as it's out of sight
        moreOptionsHint() {
            const {notes, label, brandingImageUrl} = this.form
            const used = [notes && 'note', label && 'game name', brandingImageUrl && 'logo'].filter(Boolean)
            if (used.length) return `You have a ${used.join(', ')}`
            return this.eventMode === 'manual' ? 'Note, game name, colors, logo' : 'Note, game name, logo'
        },
        isSeasonMode() {
            return this.eventMode === 'season'
        },
        isPlayoffsMode() {
            return this.eventMode === 'playoffs'
        },
        isMultipleMode() {
            return this.isSeasonMode || this.isPlayoffsMode
        },
        submitLabel() {
            if (!this.isMultipleMode) return 'Save'
            return this.linkSubmitting ? 'Creating…' : 'Create Grids'
        },
        submitDisabled() {
            if (!this.isMultipleMode) return false
            if (this.linkSubmitting) return true
            if (this.isPlayoffsMode) return !this.playoffsLeague
            return !this.season.league || !this.season.teamId
        },
        linkedAwayTeamName() {
            if (!this.form.bdlEvent) return 'Away'
            return this.form.bdlEvent.awayTeam?.fullName || this.form.bdlEvent.awayTeam?.name || 'Away'
        },
        linkedHomeTeamName() {
            if (!this.form.bdlEvent) return 'Home'
            return this.form.bdlEvent.homeTeam?.fullName || this.form.bdlEvent.homeTeam?.name || 'Home'
        },
        linkedEventDate() {
            if (!this.form.bdlEvent?.eventDate) return null
            const date = new Date(this.form.bdlEvent.eventDate)
            return date.toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
            })
        },
        isLinkedEventFinal() {
            return this.form.bdlEvent?.status === 'final'
        },
        isNCAAB() {
            return this.form.bdlEvent?.league === 'ncaab'
        },
        // Periods the pool's rotation draws numbers for that this game's
        // payouts never use, e.g. "1st Quarter, 2nd Quarter and 3rd Quarter"
        unusedPayoutNumbers() {
            if (!this.config) {
                return ''
            }
            return periodList(this.config, unusedRotationSets(this.config, this.pool?.numberSetConfig, this.form.payoutConfig))
        },
    },
    watch: {
        // SeasonLink and PlayoffLink are unmounted whenever the mode changes, so drop the selection they were
        // holding. Otherwise switching away and back would leave a stale selection behind empty selects.
        eventMode() {
            this.season.league = ''
            this.season.teamId = ''
            this.playoffsLeague = ''
        },
    },
    created() {
        sqmgrConfig()
            .then(config => {
                this.notesMaxLength = config.notesMaxLength
                this.config = config
            })
            .catch(err => ModalController.showError(err))
    },
    beforeMount() {
        if (this.grid) {
            const date = this.grid.eventDate.substr(0, 10)
            this.form.eventDate = date === '0001-01-01' ? '' : date
            this.form.notes = this.grid.settings.notes
            this.form.rollover = this.grid.rollover
            this.form.label = this.grid.label
            this.form.brandingImageUrl = this.grid.settings.brandingImageUrl || ''
            this.form.brandingImageAlt = this.grid.settings.brandingImageAlt || ''
            this.form.awayTeam.name = this.grid.awayTeamName
            this.form.awayTeam.color1 = this.grid.settings.awayTeamColor1
            this.form.awayTeam.color2 = this.grid.settings.awayTeamColor2
            this.form.homeTeam.name = this.grid.homeTeamName
            this.form.homeTeam.color1 = this.grid.settings.homeTeamColor1
            this.form.homeTeam.color2 = this.grid.settings.homeTeamColor2

            // Load BDL event if linked
            if (this.grid.bdlEventId) {
                this.form.bdlEventId = this.grid.bdlEventId
                this.form.bdlEvent = this.grid.bdlEvent || null
                this.eventMode = 'live'
                // Load payout config if set, otherwise use pool default
                this.form.payoutConfig = this.grid.payoutConfig || this.pool?.numberSetConfig || 'standard'
            } else {
                // Only switch to manual if the user has actually customized the grid
                const hasCustomTeams = (this.grid.homeTeamName && this.grid.homeTeamName !== 'Home Team') ||
                    (this.grid.awayTeamName && this.grid.awayTeamName !== 'Away Team')
                if (hasCustomTeams) {
                    this.eventMode = 'manual'
                }
            }
        }
    },
    methods: {
        payoutLabel,
        submit() {
            if (this.isSeasonMode) {
                this.doLinkSeason()
                return
            }

            if (this.isPlayoffsMode) {
                this.doLinkPlayoffs()
                return
            }

            // Check if branding image URL is broken
            if (this.form.brandingImageUrl && this.imageError) {
                ModalController.showPrompt(
                    'Broken Image URL',
                    'The branding image URL could not be loaded. Would you like to fix the URL or remove it?',
                    {
                        cancelButton: 'Fix it',
                        actionButton: 'Remove it and Save',
                        warning: 'If you remove it, the grid will be saved without a branding image.',
                        cancelAction: () => {
                            this.showMore = true
                            this.$nextTick(() => {
                                const input = document.getElementById('branding-image-url')
                                if (input) input.focus()
                            })
                        },
                        action: () => {
                            this.form.brandingImageUrl = ''
                            this.form.brandingImageAlt = ''
                            this.imageError = false
                            ModalController.hide()
                            this.doSave()
                        },
                    },
                )
                return
            }

            this.doSave()
        },
        doSave() {
            this.errors = null

            const id = this.grid ? this.grid.id : 0
            const data = {
                eventDate: this.form.eventDate,
                notes: this.form.notes,
                label: this.form.label,
                homeTeamName: this.form.homeTeam.name,
                homeTeamColor1: this.form.homeTeam.color1,
                homeTeamColor2: this.form.homeTeam.color2,
                awayTeamName: this.form.awayTeam.name,
                awayTeamColor1: this.form.awayTeam.color1,
                awayTeamColor2: this.form.awayTeam.color2,
                brandingImageUrl: this.form.brandingImageUrl,
                brandingImageAlt: this.form.brandingImageAlt,
                bdlEventId: this.form.bdlEventId,
                // Only save payoutConfig when an event is linked; clear it otherwise
                payoutConfig: this.form.bdlEventId ? this.form.payoutConfig : '',
            }

            if (this.pool.gridType === 'roll100') data.rollover = this.form.rollover

            sqmgrClient.saveGrid(this.token, id, data)
                .then(grid => {
                    this.$emit('saved', grid)
                })
                .catch(err => {
                    if (err.response && err.response.data && err.response.data.result) {
                        this.errors = err.response.data.result
                    }

                    ModalController.showError(err)
                })
        },
        onSeasonChanged({league, teamId}) {
            this.season.league = league
            this.season.teamId = teamId
        },
        doLinkSeason() {
            if (this.submitDisabled) return

            this.linkGames(sqmgrClient.linkSeason(this.token, this.season.league, this.season.teamId), {
                title: 'Season Linked',
                added: 'for the rest of the season',
                nothingNew: 'Every upcoming game for that team is already in this pool.',
                noGames: /no upcoming games/i,
                noGamesMessage: 'No upcoming games were found for that team.',
            })
        },
        doLinkPlayoffs() {
            if (this.submitDisabled) return

            this.linkGames(sqmgrClient.linkPlayoffs(this.token, this.playoffsLeague), {
                title: 'Playoffs Linked',
                added: 'for the playoffs',
                nothingNew: 'Every upcoming playoff game is already in this pool.',
                noGames: /no upcoming playoff games/i,
                noGamesMessage: 'No upcoming playoff games were found. The schedule may not be out yet, or the playoffs may be over.',
            })
        },
        // Waits for a request that creates several grids and reports how it went
        linkGames(request, {title, added, nothingNew, noGames, noGamesMessage}) {
            this.errors = null
            this.linkSubmitting = true

            request
                .then(res => {
                    ModalController.hide()
                    ModalController.showPrompt(title, linkSummary(res, {added, nothingNew}), {
                        dismissButton: 'OK',
                    })
                })
                .catch(err => {
                    // the API rejects the request outright when there's nothing left to schedule
                    if (noGames.test(err.message || '')) {
                        ModalController.showPrompt('No Upcoming Games', noGamesMessage, {
                            dismissButton: 'OK',
                        })
                        return
                    }

                    if (err.validationErrors) {
                        this.errors = err.validationErrors
                    }

                    ModalController.showError(err)
                })
                .finally(() => this.linkSubmitting = false)
        },
        didClickCancel() {
            this.$emit('canceled')
            ModalController.abort()
        },
        onImageError() {
            this.imageError = true
        },
        onImageLoad() {
            this.imageError = false
        },
        onEventSelected(event) {
            // Block changing if current event is final
            if (this.isLinkedEventFinal) {
                // Reset EventSearch to show original event
                this.$refs.eventSearch?.resetToEvent(this.form.bdlEvent)
                return
            }

            // If already linked to a different event, confirm before changing
            if (this.form.bdlEventId && this.form.bdlEventId !== event.id) {
                const currentEventName = this.linkedEventDescription
                const newAway = event.awayTeam?.name || 'Away'
                const newHome = event.homeTeam?.name || 'Home'
                const newEventName = `${newAway} @ ${newHome}`

                ModalController.showPrompt(
                    'Change Linked Event?',
                    `You are about to change the linked event from "${currentEventName}" to "${newEventName}". This will affect score tracking.`,
                    {
                        cancelButton: 'Cancel',
                        actionButton: 'Change Event',
                        action: () => {
                            ModalController.hide()
                            this.applyEventSelection(event)
                        },
                        cancelAction: () => {
                            // Reset EventSearch to show original event
                            this.$refs.eventSearch?.resetToEvent(this.form.bdlEvent)
                        },
                    },
                )
                return
            }

            this.applyEventSelection(event)
        },
        applyEventSelection(event) {
            this.form.bdlEventId = event.id
            this.form.bdlEvent = event

            // Auto-populate event name if available (e.g., "Super Bowl LX")
            if (event.name) {
                this.form.label = event.name
            }

            // Auto-populate team names and colors from event
            if (event.homeTeam) {
                this.form.homeTeam.name = event.homeTeam.fullName || event.homeTeam.name || ''
                if (event.homeTeam.color) {
                    this.form.homeTeam.color1 = '#' + event.homeTeam.color
                }
                if (event.homeTeam.alternateColor) {
                    this.form.homeTeam.color2 = '#' + event.homeTeam.alternateColor
                }
            }
            if (event.awayTeam) {
                this.form.awayTeam.name = event.awayTeam.fullName || event.awayTeam.name || ''
                if (event.awayTeam.color) {
                    this.form.awayTeam.color1 = '#' + event.awayTeam.color
                }
                if (event.awayTeam.alternateColor) {
                    this.form.awayTeam.color2 = '#' + event.awayTeam.alternateColor
                }
            }

            // Auto-populate event date
            if (event.eventDate) {
                const date = new Date(event.eventDate)
                const year = date.getFullYear()
                const month = String(date.getMonth() + 1).padStart(2, '0')
                const day = String(date.getDate()).padStart(2, '0')
                this.form.eventDate = `${year}-${month}-${day}`
            }

            // Set payout config to match pool's number rotation format
            let payoutConfig = this.pool?.numberSetConfig || 'standard'

            // For NCAAB, don't allow 123f (1st, 2nd, 3rd, Final)
            if (event.league === 'ncaab' && payoutConfig === '123f') {
                payoutConfig = 'hf' // Default to Half, Final for NCAAB
            }

            this.form.payoutConfig = payoutConfig
        },
        unlinkEvent() {
            this.form.bdlEventId = null
            this.form.bdlEvent = null
            this.form.payoutConfig = this.pool?.numberSetConfig || 'standard'
        },
    },
}
</script>

<style scoped lang="scss">
@use "sass:color";
@use '../../variables.scss' as *;

section.grid-customize {
    form {
        padding: 0;
        background-color: transparent;
        border: none;
    }
}

.event-mode-toggle {
    display:       flex;
    flex-wrap:     wrap;
    gap:           $space-2;
    margin-bottom: $space-2;

    .event-mode {
        flex:          1 0 auto;
        margin:        0;
        padding:       $space-2 $space-4;
        border:        1px solid $border-color;
        border-radius: $radius-lg;
        background:    #fff;
        color:         $text-color;
        font-size:     $text-base;
        text-align:    center;
        cursor:        pointer;

        &.active {
            border-color: $primary-dark;
            box-shadow:   inset 0 0 0 1px $primary-dark;
            background:   $primary-50;
            color:        $primary-dark;
        }

        &:has(:focus-visible) {
            outline:        2px solid $primary-dark;
            outline-offset: 2px;
        }

        input {
            position: absolute;
            opacity:  0;
            width:    0;
            height:   0;
        }
    }
}

.event-mode-hint {
    margin:    0 0 $space-4;
    color:     $text-secondary;
    font-size: $text-sm;
}

.more-options {
    margin-bottom: $standard-spacing;
    border-top:    1px solid $border-color;

    summary {
        display:     flex;
        align-items: baseline;
        gap:         $space-3;
        padding:     $space-4 0;
        font-weight: 600;
        cursor:      pointer;
        list-style:  none;

        &::-webkit-details-marker { display: none; }

        .summary-hint {
            flex:        1;
            color:       $text-secondary;
            font-size:   $text-sm;
            font-weight: 400;
        }

        i {
            color:      $text-secondary;
            transition: transform var(--transition-fast);
        }
    }

    &[open] summary i { transform: rotate(180deg); }
}

.teams-row {
    display: flex;
    gap: $standard-spacing;

    @include mobile {
        flex-direction: column;
    }

    > :deep(*) {
        flex: 1;
    }
}

.linked-event-notice {
    border: 1px solid $primary-light;
    border-radius: $radius-lg;
    margin-top: var(--spacing);
    margin-bottom: $standard-spacing;
    overflow: hidden;
    box-shadow: 0 1px 4px rgba($primary, 0.1);

    .linked-event-header {
        display: flex;
        align-items: center;
        gap: $space-2;
        padding: $space-2 $space-4;
        background: linear-gradient(135deg, $primary-50, rgba($primary, 0.08));
        border-bottom: 1px solid rgba($primary, 0.12);

        @include mobile {
            padding: $space-2 $space-3;
        }
    }

    .linked-event-icon {
        @include flex-center;
        flex-shrink: 0;
        width: 24px;
        height: 24px;
        background-color: $primary;
        border-radius: $radius-full;
        color: #fff;
        font-size: $text-xs;
    }

    .linked-event-label {
        font-weight: 600;
        font-size: $text-sm;
        color: $primary-dark;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    .final-badge {
        margin-left: auto;
        font-size: $text-xs;
        font-weight: 600;
        color: $text-secondary;
        background-color: $light-gray;
        padding: $space-1 $space-2;
        border-radius: $radius-full;

        i {
            margin-right: 2px;
        }
    }

    button {
        flex-shrink: 0;
        margin-left: auto;
    }

    .linked-event-body {
        padding: $space-3 $space-4;

        @include mobile {
            padding: $space-3;
        }
    }

    .linked-event-matchup {
        display: flex;
        align-items: baseline;
        gap: $space-2;
        font-size: $text-base;
        font-weight: 600;
        color: $text-color;
        line-height: 1.4;

        @include mobile {
            flex-wrap: wrap;
            justify-content: center;
            text-align: center;
        }
    }

    .at-separator {
        color: $text-secondary;
        font-weight: 400;
        font-size: $text-sm;
    }

    .linked-event-meta {
        display: flex;
        flex-wrap: wrap;
        gap: $space-2;
        margin-top: $space-2;

        @include mobile {
            justify-content: center;
        }
    }

    .event-tag {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: $text-sm;
        color: $text-secondary;
        background-color: $surface-sunken;
        padding: 2px $space-2;
        border-radius: $radius-sm;

        i {
            font-size: $text-sm;
        }
    }

    .final-details {
        padding: $space-2 $space-4;
        background-color: $surface-sunken;
        border-top: 1px solid $light-gray;
        font-size: $text-sm;
        color: $text-secondary;
        font-style: italic;
        text-align: center;
    }
}

.helper-text {
    @include helper-text;
}

.payout-mismatch {
    display:    block;
    margin-top: 4px;
    color:      color.adjust($yellow, $lightness: -30%);
    font-size:  $text-sm;

    i {
        color: $yellow;
    }
}

.error-text {
    display:    block;
    margin-top: 4px;
    color:      $red;
    font-size:  $text-sm;
}

.branding-section {
    display:     flex;
    gap:         $standard-spacing;
    align-items: flex-start;

    @include mobile {
        gap: 0;
        flex-direction: column;
        margin-bottom: $standard-spacing;
    }
}

.branding-fields {
    flex: 1;
}

.branding-preview {
    flex-shrink: 0;
    width:       150px;

    .preview-label {
        display:       block;
        margin-bottom: calc(var(--minimal-spacing) * 1.5);
        font-weight:   500;
    }

    img {
        background-color: white;
        padding:          calc(var(--minimal-spacing) * 2.5);
        display:          block;
        max-width:        100%;
        max-height:       150px;
        border:           1px solid var(--border-color);
        border-radius:    6px;
        object-fit:       contain;

        &.image-error {
            display: none;
        }
    }
}
</style>