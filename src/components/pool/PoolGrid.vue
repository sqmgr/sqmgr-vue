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
    <div :class="divClasses">
        <template v-if="grid">
            <div class="print-layout">
                <div class="page-header" :class="{ embedded }">
                    <router-link v-if="!embedded" :to="`/pool/${pool.token}`" class="breadcrumb">
                        <i class="fas fa-arrow-left"></i>
                        {{ pool.name }}
                    </router-link>
                    <!-- A linked game has its name on the scoreboard -->
                    <div v-if="!grid.bdlEvent" class="title">
                        <h2>{{ grid.name }}</h2>
                        <span v-if="eventDate" class="date">{{ eventDate }}</span>
                    </div>
                    <span v-if="!embedded" class="status-badge" :class="{ locked: isLocked }">
                        <i :class="isLocked ? 'fas fa-lock' : 'fas fa-lock-open'"></i>
                        {{ isLocked ? 'Locked' : 'Open' }}
                    </span>
                </div>

                <NextStep v-if="isManaging" :pool="pool" :grid="grid" :squares="squares" :is-locked="!!isLocked"
                          :hide-invite="hideInvite"
                          @invite="invite" @lock="lock"
                          @draw="randomlyDrawNumbersWasClicked" @draw-manually="manuallyDrawNumbersWasClicked"/>

                <!-- Print-only header -->
                <div class="print-only print-header">
                    <div class="print-header-text">
                        <p class="pool-name">Squares Pool - {{ pool.name }}</p>
                        <h3>{{ grid.name }}</h3>
                        <p v-if="eventDate" class="event-date">{{ eventDate }}</p>
                    </div>
                    <div v-if="grid.settings.brandingImageUrl" class="print-header-branding">
                        <img :src="grid.settings.brandingImageUrl"
                             :alt="grid.settings.brandingImageAlt || 'Sponsor logo'">
                    </div>
                </div>

                <div class="grid-layout">
                    <div class="grid-main">
                        <BulkEditToolbar
                            v-if="highlightState.bulkMode && isPoolManager"
                            :token="token"
                            :selected-squares="highlightState.selectedSquares"
                            :squares-data="squares"
                            @cancel="toggleBulkMode"
                        />
                        <!-- Number set legend (only for multi-set pools) -->
                        <ul v-if="hasMultipleNumberSets" class="number-legend">
                            <li v-for="setType in sortedNumberSets" :key="setType">
                                <span class="legend-color" :class="setType"></span>
                                {{ longLabel(setType) }}
                            </li>
                        </ul>

                        <!-- Strip: one row of squares, each with its own number -->
                        <div v-if="isStrip" class="squares-container">
                            <div ref="squares" :class="{ squares: true, [gridType]: true }">
                                <div data-team="away" class="team"><span>{{ grid.awayTeamName }}</span></div>
                                <div data-team="home" class="team"><span>{{ grid.homeTeamName }}</span></div>

                                <div v-for="n in numSquares" :key="n" class="strip-cell">
                                    <div :class="stripScoreClasses">
                                        <template v-if="hasMultipleNumberSets">
                                            <span v-for="setType in sortedNumberSets" :key="setType"
                                                  class="set-number" :class="setType">
                                                {{ getNumberSetScore(setType, 'home', n - 1) }}
                                            </span>
                                        </template>
                                        <template v-else>
                                            {{ score('home', n - 1) }}
                                        </template>
                                    </div>
                                    <Square
                                        :grid-id="gridIdNum"
                                        :pool-config="poolConfig"
                                        :sq-id="n"
                                        :square-data="squares[n] || {}"
                                        :annotation="annotationBySquareId(n)"
                                        is-expanded
                                        :winning-periods="getWinningPeriodsForSquare(n)"
                                        :pending-period="n === winningNow?.squareId ? winningNow.period : null"
                                        :show-payment-states="showPaymentStates"
                                    />
                                </div>
                            </div>
                            <p class="strip-rule">The winning number is the last digit of the two scores added together.</p>
                        </div>

                        <div v-else class="squares-container" :class="{ scrolls: expandedGrid }">
                            <div ref="squares"
                                 :class="squaresClasses">
                                <!-- Keeps the squares out of the top left corner -->
                                <div class="spacer">&nbsp;</div>

                                <!-- Each number set is a band that turns the corner from the home row to the away column -->
                                <div v-if="hasMultipleNumberSets" class="band-corner" aria-hidden="true">
                                    <template v-for="(setType, i) in sortedNumberSets" :key="setType">
                                        <!-- An L made of a row and a column, so the grid gap shows between bands -->
                                        <span class="band" :class="setType"
                                              :style="{ gridArea: `${i + 1} / ${i + 1} / auto / -1` }"></span>
                                        <span class="band" :class="setType"
                                              :style="{ gridArea: `${i + 1} / ${i + 1} / -1 / auto` }"></span>
                                        <span class="band-label"
                                              :style="{ gridArea: `${i + 1} / ${i + 1}` }">{{ numberSetLabels[setType] }}</span>
                                    </template>
                                </div>

                                <div data-team="home" class="team home-team"><span>{{ grid.homeTeamName }}</span></div>
                                <div data-team="home" v-for="n in 10" :key="`home-${n}`"
                                     :class="scoreClass('home', n-1)">
                                    <template v-if="hasMultipleNumberSets">
                                        <span v-for="setType in sortedNumberSets" :key="`home-set-${setType}-${n}`"
                                              class="set-number" :class="setType">
                                            {{ getNumberSetScore(setType, 'home', n - 1) }}
                                        </span>
                                    </template>
                                    <template v-else>
                                        {{ score('home', n - 1) }}
                                    </template>
                                </div>

                                <div data-team="away" class="team away-team"><span>{{ grid.awayTeamName }}</span></div>
                                <div data-team="away" v-for="n in 10" :key="`away-${n}`"
                                     :class="scoreClass('away', n-1)">
                                    <template v-if="hasMultipleNumberSets">
                                        <span v-for="setType in sortedNumberSets" :key="`away-set-${setType}-${n}`"
                                              class="set-number" :class="setType">
                                            {{ getNumberSetScore(setType, 'away', n - 1) }}
                                        </span>
                                    </template>
                                    <template v-else>
                                        {{ score('away', n - 1) }}
                                    </template>
                                </div>

                                <template v-for="n in numSquares" :key="n">
                                    <Square
                                        :grid-id="gridIdNum"
                                        :pool-config="poolConfig"
                                        :sq-id="n"
                                        :square-data="squares[n] || {}"
                                        :annotation="annotationBySquareId(n)"
                                        :is-expanded="expandedGrid"
                                        :winning-periods="getWinningPeriodsForSquare(n)"
                                        :pending-period="n === winningNow?.squareId ? winningNow.period : null"
                                        :show-payment-states="showPaymentStates"
                                    />
                                </template>
                            </div>
                        </div>

                        <PickBar v-if="canPickSquares && highlightState.picking" :pool-config="poolConfig" :squares="squares"/>

                        <button v-if="!isStrip" type="button" class="expand-btn secondary"
                                @click.prevent="expandedGrid = !expandedGrid">
                            <i :class="expandedGrid ? 'fas fa-compress-arrows-alt' : 'fas fa-expand-arrows-alt'"></i>
                            {{ expandedGrid ? 'Show the whole grid' : 'Make it bigger' }}
                        </button>
                    </div>

                    <div class="grid-side">
                        <GameScoreboard v-if="grid.bdlEvent" :grid="grid" :pool="pool" :squares="squares"/>

                        <aside class="grid-sidebar">
                            <div v-if="grid.settings.notes" class="card notes-card">
                                <div class="card-header">
                                    <i class="fas fa-sticky-note"></i>
                                    <h3>Organizer Note</h3>
                                </div>
                                <div class="notes-content">{{ grid.settings.notes }}</div>
                            </div>

                            <div v-if="grid.settings.brandingImageUrl" class="card branding-card">
                                <img :src="grid.settings.brandingImageUrl"
                                     :alt="grid.settings.brandingImageAlt || 'Sponsor logo'">
                            </div>

                            <template v-if="isManaging">
                                <ManagerTabs v-model="tab" :tabs="tabs"/>
                                <div id="manager-panel" role="tabpanel" :aria-labelledby="`manager-tab-${tab}`">
                                    <div v-if="tab === 'game'" class="manager-actions">
                                        <button type="button" class="action-btn"
                                                :class="{ 'needs-setup': needsCustomization }"
                                                @click.prevent="customizeWasClicked">
                                            <i class="fas fa-paint-brush"></i>
                                            <span class="action-text">
                                                <span class="action-label">Customize</span>
                                                <span class="action-desc">Teams, date, colors and your note</span>
                                            </span>
                                        </button>

                                        <button v-if="canAddGame" type="button" class="action-btn"
                                                @click.prevent="$emit('add-game')">
                                            <i class="fas fa-plus-circle"></i>
                                            <span class="action-text">
                                                <span class="action-label">Add Another Game</span>
                                                <span class="action-desc">Everyone keeps the same squares in it</span>
                                            </span>
                                        </button>

                                        <template v-if="!numbersAreDrawn">
                                            <button type="button" class="action-btn"
                                                    @click.prevent="randomlyDrawNumbersWasClicked">
                                                <i class="fas fa-dice"></i>
                                                <span class="action-text">
                                                    <span class="action-label">Draw the Numbers</span>
                                                    <span class="action-desc">Picked at random</span>
                                                </span>
                                            </button>
                                            <button type="button" class="action-btn"
                                                    @click.prevent="manuallyDrawNumbersWasClicked">
                                                <i class="fas fa-edit"></i>
                                                <span class="action-text">
                                                    <span class="action-label">Enter the Numbers</span>
                                                    <span class="action-desc">If you drew them yourself</span>
                                                </span>
                                            </button>
                                        </template>
                                    </div>

                                    <div v-else-if="tab === 'players'" class="manager-actions">
                                        <button type="button" class="action-btn"
                                                :class="{ active: highlightState.bulkMode }"
                                                @click.prevent="bulkEditWasClicked">
                                            <i class="fas fa-tasks"></i>
                                            <span class="action-text">
                                                <span class="action-label">{{
                                                        highlightState.bulkMode ? 'Done With Several Squares' : 'Change Several Squares'
                                                    }}</span>
                                                <span class="action-desc">Claim squares for people, or clear them</span>
                                            </span>
                                        </button>
                                    </div>

                                    <PaymentsPanel v-else-if="tab === 'payments'" :pool="pool" :grids="[grid]" :squares="squares"
                                                   @update:pool="updatePool"/>

                                    <slot name="manager-section" :section="tab"></slot>
                                </div>
                            </template>

                            <PoolDetails v-if="!isManaging || tab === 'game'" :pool="pool" :grid="grid" :squares="squares"/>

                            <YourSquares :grid="grid" :pool="pool" :squares="squares" :user-id="userId"/>
                        </aside>
                    </div>

                    <div v-if="isPoolManager" class="card logs-card">
                        <div class="card-header">
                            <i class="fas fa-history"></i>
                            <h3>Activity Log</h3>
                        </div>
                        <Logs :pool-config="poolConfig" :show-add-note="false" :logs="logs"/>
                        <div class="card-footer" v-if="numLogs > logsPerPage">
                            <Pagination :current-page="currentLogPage" :per-page="logsPerPage" :total="numLogs"
                                        @page="goToLogsPage"/>
                        </div>
                    </div>
                </div>

                <!-- Notes for print only (after grid so it appears on page 2) -->
                <div v-if="grid.settings.notes" class="notes notes-print">{{ grid.settings.notes }}</div>
            </div>
        </template>
    </div>
</template>

<script>
import Square from '../square/Square.vue'
import Logs from './Logs.vue'
import GridCustomize from '../grid/GridCustomize.vue'
import GameScoreboard from './GameScoreboard.vue'
import ManagerTabs from './ManagerTabs.vue'
import NextStep from './NextStep.vue'
import PaymentsPanel from './PaymentsPanel.vue'
import PickBar from './PickBar.vue'
import PoolDetails from './PoolDetails.vue'
import YourSquares from './YourSquares.vue'
import BulkEditToolbar from './BulkEditToolbar.vue'

import ModalController from '@/controllers/ModalController'
import {lockSquares} from '@/controllers/lockController'
import sqmgrClient from "@/models/sqmgrClient"
import EventBus from "@/models/EventBus"
import {SQUARE_UPDATED, GRID_UPDATED, POOL_UPDATED} from "@/constants/events"
import Pagination from "@/components/ui/Pagination"
import sqmgrConfig from "@/models/sqmgrConfig"
import ManualDraw from "@/components/grid/ManualDraw"
import DrawConfirmation from "@/components/grid/DrawConfirmation"
import normalizeColor from "@/utils/normalizeColor" // utility to normalize color values
import {getLongLabelSync, getShortLabelSync} from "@/models/periodLabels"
import {useSquareHighlight} from "@/composables/useSquareHighlight"
import {usePoolEvents} from "@/composables/usePoolEvents"
import {isStrip} from "@/utils/strip"
import {boardNumberSets} from "@/utils/numberSets"
import {squareRefresher} from "@/utils/squareRefresher"
import {formatEventDate, isDateSet} from "@/utils/dates"
import {winningNow} from "@/utils/gameScores"
import {isDrawn} from "@/utils/nextStep"
import {textOn} from "@/utils/teamColors"

const intColor = (color) => {
    if (!Array.isArray(color) || color.length !== 4) {
        throw new Error(`${color} is not a valid color array`)
    }

    return (
        color[0] * Math.pow(2, 24) +
        color[1] * Math.pow(2, 16) +
        color[2] * Math.pow(2, 8) +
        color[3]
    )
}

const whiteIntColor = intColor([255, 255, 255, 255])

// nonWhiteColor is used because we don't want a white color when printing.
const nonWhiteColor = (color) => {
    let normalizedIntColor
    try {
        normalizedIntColor = intColor(normalizeColor(color))
    } catch (e) {
        console.warn(`could not get normalized color: ${e}`)
    }

    if (normalizedIntColor !== whiteIntColor) {
        return color
    }

    return '#777'
}

const textColorOn = (color) => {
    try {
        return textOn(normalizeColor(color))
    } catch {
        return '#fff'
    }
}

export default {
    name: "PoolGrid",
    setup(props) {
        const {state: highlightState, setPrimarySquare, toggleBulkMode, clearSelection} = useSquareHighlight()
        // Only establish SSE when PoolGrid is a top-level route (not embedded in Pool.vue)
        if (!props.embedded) {
            usePoolEvents(props.token)
        }
        return {highlightState, setPrimarySquare, toggleBulkMode, clearSelection}
    },
    components: {
        Pagination,
        Square,
        Logs,
        BulkEditToolbar,
        GameScoreboard,
        ManagerTabs,
        NextStep,
        PaymentsPanel,
        PickBar,
        PoolDetails,
        YourSquares,
    },
    props: {
        token: {
            type: String,
            required: true,
        },
        initialPool: {
            type: Object,
            required: true,
        },
        gridId: {
            type: String,
            required: true,
        },
        embedded: {
            type: Boolean,
            default: false,
        },
        canAddGame: {
            type: Boolean,
            default: false,
        },
        // Whether players can claim squares here. Turned off where several grids
        // share a page.
        picksSquares: {
            type: Boolean,
            default: true,
        },
        // The setup checklist already asks the organizer to invite players
        hideInvite: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['add-game', 'squares-loaded', 'invite', 'update:pool'],
    data() {
        return {
            pool: this.initialPool,
            grid: null,
            squares: {},
            logs: [],
            userId: null,
            tab: 'game',

            logsPerPage: 25,
            currentLogPage: 1,
            numLogs: 0,

            expandedGrid: false,
            config: null,
        }
    },
    created() {
        if (!this.embedded) {
            document.title = `${this.pool.name} - SqMGR`
        }
        this.refreshSquares = squareRefresher({
            token: this.token,
            load: () => sqmgrClient.getPoolSquares(this.token),
            get: () => this.squares,
            set: squares => this.squares = squares,
        })
        EventBus.on(SQUARE_UPDATED, this.squareUpdated)
        EventBus.on(GRID_UPDATED, this.gridUpdated)
    },
    beforeUnmount() {
        EventBus.off(SQUARE_UPDATED, this.squareUpdated)
        EventBus.off(GRID_UPDATED, this.gridUpdated)
        // Exit bulk mode when leaving the grid
        if (this.highlightState.bulkMode) {
            this.toggleBulkMode()
        }
    },
    beforeMount() {
        // ensure store is fresh
        this.setPrimarySquare(null)

        Promise.all(
            [
                sqmgrClient.getUser(),
                sqmgrClient.getPoolGridByTokenAndGridId(this.token, this.gridId),
                sqmgrClient.getPoolSquares(this.token),
            ],
        ).then(values => {
            this.userId = values[0].id
            this.grid = values[1]
            this.squares = values[2]
            // A phone shows the whole grid, with initials for names. It can be made bigger.
            this.expandedGrid = this.pool.gridType === 'std100' && !window.matchMedia('(max-width: 600px)').matches
        })

        this.fetchLogs()

        sqmgrConfig().then(config => this.config = config)
    },
    computed: {
        poolConfig() {
            return {
                token: this.token,
                isLocked: this.isLocked,
                hasManagerVisibility: this.pool.hasManagerVisibility,
                isPoolManager: this.isPoolManager,
                userId: this.userId,
                gridType: this.pool.gridType,
                canPickSquares: this.canPickSquares,
                squarePrice: this.pool.squarePrice,
                notes: this.grid.settings.notes,
                isDrawn: this.numbersAreDrawn,
            }
        },
        canPickSquares() {
            // Managers claim from the square's details, where they have more to do.
            // Rollover claims take two squares, and start there too.
            return this.picksSquares && !this.isPoolManager && !this.isLocked && this.gridType !== 'roll100'
        },
        gridIdNum() {
            return parseInt(this.gridId, 10)
        },
        eventDate() {
            return formatEventDate(this.grid.eventDate)
        },
        isLocked() {
            return isDateSet(this.pool.locks) && new Date(this.pool.locks) < new Date()
        },
        numbersAreDrawn() {
            return isDrawn(this.grid)
        },
        winningNow() {
            return winningNow(this.grid, this.pool)
        },
        tabs() {
            return [
                {key: 'game', label: 'Game'},
                {key: 'players', label: 'Players'},
                {key: 'payments', label: 'Payments'},
                // The rest of a pool's settings are on its own page
                ...(this.embedded ? [{key: 'settings', label: 'Settings'}] : []),
            ]
        },
        showPaymentStates() {
            return this.isManaging && this.tab === 'payments'
        },
        hasMultipleNumberSets() {
            return this.sortedNumberSets.length > 0
        },
        sortedNumberSets() {
            // A strip's number cells stay plain until the draw
            if (this.isStrip && !this.numbersAreDrawn) return []
            return boardNumberSets(this.pool.numberSetConfig, this.grid)
        },
        numberSetLabels() {
            // Use the centralized config for labels, with fallbacks
            const labels = {}
            const periods = ['q1', 'q2', 'q3', 'q4', 'half', 'final']
            for (const period of periods) {
                labels[period] = getShortLabelSync(this.config, period)
            }
            return labels
        },
        isPoolManager() {
            return this.pool.isPoolManager
        },
        // The page that shows every grid is for reading and printing
        isManaging() {
            return this.isPoolManager && this.picksSquares
        },
        needsCustomization() {
            return this.grid?.homeTeamName === 'Home Team' && this.grid?.awayTeamName === 'Away Team'
        },
        numSquares() {
            return Object.values(this.squares).length
        },
        gridType() {
            return this.pool.gridType
        },
        isStrip() {
            return isStrip(this.gridType)
        },
        squaresClasses() {
            const classes = ['squares', this.gridType]
            if (this.expandedGrid) {
                classes.push('expanded-grid')
            }
            if (this.hasMultipleNumberSets) {
                classes.push('banded', `banded-${this.sortedNumberSets.length}`)
            }

            return classes
        },
        stripScoreClasses() {
            return this.hasMultipleNumberSets
                ? ['score', 'multi-set', `multi-set-${this.sortedNumberSets.length}`]
                : ['score']
        },
        rollover() {
            return this.grid && this.grid.rollover && this.pool.gridType === 'roll100'
        },
        divClasses() {
            const classes = {}
            classes[`grid-type-${this.gridType}`] = true
            classes.rollover = this.rollover
            classes['is-locked'] = this.isLocked

            return classes
        },
        winningSquaresMap() {
            // Map from squareId -> array of winning period types
            const map = {}
            if (!this.grid?.winningSquares) return map

            for (const [periodType, squareId] of Object.entries(this.grid.winningSquares)) {
                if (!map[squareId]) {
                    map[squareId] = []
                }
                map[squareId].push(periodType)
            }
            return map
        },
    },
    watch: {
        // The pool page replaces its pool when a setting changes, such as the
        // number rotation
        initialPool(newPool) {
            this.pool = newPool
        },
        squares(newSquares) {
            this.$emit('squares-loaded', newSquares)
        },
        grid(newGrid) {
            if (!this.embedded) {
                document.title = `${this.pool.name}: ${newGrid.name} - SqMGR`
            }
            this.updateTeamColors()
        },
    },
    mounted() {
        this.updateTeamColors()
    },
    updated() {
        this.updateTeamColors()
    },
    methods: {
        updatePool(pool) {
            this.pool = pool
            this.$emit('update:pool', pool)
        },
        invite() {
            // The invite is made on the pool's own page
            if (this.embedded) {
                this.$emit('invite')
            } else {
                this.$router.push(`/pool/${this.token}`)
            }
        },
        lock() {
            lockSquares(this.token, this.squares, this.updatePool)
        },
        bulkEditWasClicked() {
            this.toggleBulkMode()
            // On a phone the grid is above these buttons
            if (this.highlightState.bulkMode) {
                this.$nextTick(() => this.$el.querySelector('.grid-main').scrollIntoView({behavior: 'smooth', block: 'start'}))
            }
        },
        scoreClass(homeAway, n) {
            const classes = ['score', `${homeAway}-score`, `${homeAway}-score-${n}`]
            if (this.hasMultipleNumberSets) {
                classes.push('multi-set', `multi-set-${this.sortedNumberSets.length}`)
            }

            return classes
        },
        fetchLogs() {
            if (!this.isPoolManager) {
                return
            }

            const offset = (this.currentLogPage - 1) * this.logsPerPage
            sqmgrClient.getPoolLogs(this.token, offset, this.logsPerPage)
                .then(res => {
                    this.logs = res.logs
                    this.numLogs = res.total
                })
        },
        goToLogsPage(page) {
            this.currentLogPage = page
            this.fetchLogs()
        },
        squareUpdated(event) {
            this.refreshSquares(event)
                .catch(err => ModalController.showError(err))

            this.fetchLogs()
        },
        gridUpdated() {
            sqmgrClient.getPoolGridByTokenAndGridId(this.token, this.gridId)
                .then(res => this.grid = res)
                .catch(err => ModalController.showError(err))
        },
        customizeWasClicked() {
            sqmgrClient.getPoolGridByTokenAndGridId(this.token, this.grid.id)
                .then(grid => {
                    ModalController.show('Customize Grid', GridCustomize, {
                        grid,
                        token: this.token,
                        pool: this.pool,
                    }, {
                        saved() {
                            ModalController.hide()
                            ModalController.showPrompt('Changes Saved', 'Changes saved successfully.', {
                                dismissButton: 'OK',
                            })
                        },
                    })

                })
                .catch(err => ModalController.showError(err))
        },
        checkAllSquaresClaimed() {
            let allClaimed = true
            for (const key of Object.keys(this.squares)) {
                const square = this.squares[key]
                if (square.state === 'unclaimed') {
                    allClaimed = false
                    break
                }
            }

            return allClaimed
        },
        numbersWereDrawn(response) {
            this.grid = response
            if (response.poolLocks) {
                this.pool.locks = response.poolLocks
            }
            // Drawing also changes the pool (it may now be locked, and its number
            // rotation can no longer be changed), so have the pool page refetch it.
            // The server sends pool_updated over SSE too; this covers a dropped
            // connection.
            EventBus.emit(POOL_UPDATED, true)
        },
        manuallyDrawNumbersWasClicked() {
            ModalController.show('Manually Draw Numbers', ManualDraw, {
                allSquaresClaimed: this.checkAllSquaresClaimed(),
                isLocked: this.isLocked,
                grid: this.grid,
                pool: this.pool,
            }, {
                draw: (nums, lockPool) => {
                    sqmgrClient.drawManualNumbers(this.token, this.grid.id, nums.homeNumbers, nums.awayNumbers, lockPool)
                        .then(response => {
                            this.numbersWereDrawn(response)
                            ModalController.hide()
                        })
                        .catch(err => ModalController.showError(err))
                },
                drawMultiSet: (numberSets, lockPool) => {
                    sqmgrClient.drawManualNumbersMultiSet(this.token, this.grid.id, numberSets, lockPool)
                        .then(response => {
                            this.numbersWereDrawn(response)
                            ModalController.hide()
                        })
                        .catch(err => ModalController.showError(err))
                },
            })
        },
        randomlyDrawNumbersWasClicked() {
            const allClaimed = this.checkAllSquaresClaimed()

            ModalController.show('Draw the Numbers', DrawConfirmation, {
                allSquaresClaimed: allClaimed,
                isLocked: this.isLocked,
            }, {
                confirm: (lockPool) => {
                    sqmgrClient.drawNumbers(this.token, this.grid.id, lockPool)
                        .then(response => {
                            this.numbersWereDrawn(response)
                            ModalController.hide()
                        })
                        .catch(err => ModalController.showError(err))
                },
            })
        },
        score(team, index) {
            const numbers = this.grid[`${team}Numbers`]
            if (numbers === null) {
                return ''
            }

            return numbers[index]
        },
        longLabel(setType) {
            return getLongLabelSync(this.config, setType)
        },
        getNumberSetScore(setType, team, index) {
            if (!this.grid.numberSets || !this.grid.numberSets[setType]) {
                return ''
            }
            const numbers = this.grid.numberSets[setType][`${team}Numbers`]
            if (!numbers) {
                return ''
            }
            return numbers[index]
        },
        updateTeamColors() {

            const squares = this.$refs.squares
            if (squares) {
                // Set all four team colors at container level for owned square animation
                squares.style.setProperty('--home-primary', this.grid.settings.homeTeamColor1)
                squares.style.setProperty('--home-secondary', this.grid.settings.homeTeamColor2)
                squares.style.setProperty('--away-primary', this.grid.settings.awayTeamColor1)
                squares.style.setProperty('--away-secondary', this.grid.settings.awayTeamColor2)

                squares.querySelectorAll('[data-team="home"]').forEach(el => {
                    el.style.setProperty('--team-primary', this.grid.settings.homeTeamColor1)
                    el.style.setProperty('--team-secondary', this.grid.settings.homeTeamColor2)
                    el.style.setProperty('--team-text', textColorOn(this.grid.settings.homeTeamColor1))
                    el.style.setProperty('--team-secondary-no-white', nonWhiteColor(this.grid.settings.homeTeamColor2))
                })

                squares.querySelectorAll('[data-team="away"]').forEach(el => {
                    el.style.setProperty('--team-primary', this.grid.settings.awayTeamColor1)
                    el.style.setProperty('--team-secondary', this.grid.settings.awayTeamColor2)
                    el.style.setProperty('--team-text', textColorOn(this.grid.settings.awayTeamColor1))
                    el.style.setProperty('--team-secondary-no-white', nonWhiteColor(this.grid.settings.awayTeamColor2))
                })
            }
        },
        annotationBySquareId(squareId) {
            if (!this.grid) {
                return
            }

            return this.grid.annotations[squareId]
        },
        getWinningPeriodsForSquare(squareId) {
            return this.winningSquaresMap[squareId] || []
        },
    },
}
</script>

<style>
@property --spin-angle {
    syntax:        '<angle>';
    inherits:      false;
    initial-value: 0deg;
}

:root {
    --team-primary:   #000;
    --team-secondary: #5b6270;
    --grid-gray:      #d4d6db;
}
</style>
<style lang="scss" scoped>
@use '../../variables' as *;
@use "sass:color";

$expand-size: 8in;

// Phones: the score, the grid, then the rest. The activity log comes last.
div.grid-layout {
    display:        flex;
    flex-direction: column;
    gap:            $space-5;

    @include split {
        display:               grid;
        grid-template-columns: minmax(0, 1fr) minmax(320px, 380px);
        grid-template-rows:    auto 1fr;
        align-items:           start;
        gap:                   $space-5 $space-6;
    }
}

.grid-main {
    display:        flex;
    flex-direction: column;
    gap:            $space-3;
    min-width:      0;
    // Where the page scrolls to for changing several squares
    scroll-margin:  $space-3;

    @include split {
        grid-column: 1;
        grid-row:    1;
    }
}

.grid-side {
    // On phones, the grid goes between the score and the rest
    display: contents;

    @include split {
        display:        flex;
        flex-direction: column;
        gap:            $space-5;
        grid-column:    2;
        grid-row:       1 / span 2;
        min-width:      0;
    }

    .scoreboard { order: -1; }
}

.grid-sidebar { min-width: 0; }

.logs-card {
    min-width: 0;

    @include split {
        grid-column: 1;
        grid-row:    2;
    }
}

div.squares-container {
    // Fits on a laptop screen, as long as names stay readable
    width:          min(100%, max(600px, 100svh - 200px));
    margin:         0 auto;
    container-type: inline-size;
}

div.squares {
    background-color:      transparent;
    display:               grid;
    grid-gap:              2px;
    width:                 100%;
    aspect-ratio:          1;
    grid-template-columns: repeat(2, 0.5fr) repeat(10, 1fr);
    grid-template-rows:    repeat(2, 0.5fr) repeat(10, 1fr);
}

// Wider than the screen, so the team and numbers on the side stay in view while
// it scrolls sideways. Up and down scrolls the page.
@media screen and (max-width: 8.5in) {
    div.squares-container.scrolls {
        overflow-x: auto;
        overflow-y: hidden;

        div.squares {
            // The height of the team names, half as high as a square
            --edge: calc((#{$expand-size} - 22px) / (21 + var(--band-count, 1)));
            width:  $expand-size;

            div.away-team,
            div.away-score,
            div.spacer,
            div.band-corner {
                position: sticky;
                left:     0;
                z-index:  20;
            }

            // Names would show in the gaps between these as they pass under
            div.away-score,
            div.band-corner {
                left:       calc(var(--edge) + 2px);
                box-shadow: 0 0 0 2px $page-background;
            }

            div.away-score.multi-set,
            div.band-corner,
            div.spacer { background-color: $page-background; }

            // The name along the top stays on the screen, clear of the corner
            div.home-team span {
                position: sticky;
                left:     calc(var(--edge) * (1 + var(--band-count, 1)) + #{$space-4});
                right:    $space-4;
            }
        }
    }
}

div.spacer {
    background-color: transparent;
    grid-column:      1/ span 2;
    grid-row:         1/ span 2;
}

div.team {
    @include flex-center;
    background:  var(--team-primary);
    color:       var(--team-text, #fff);
    font-family: 'Barlow Condensed', sans-serif;
    font-weight: 700;
    font-size:   clamp(0.8125rem, 3.4cqi, 1.5rem);
    line-height: 1;

    &.home-team {
        grid-column-start: 3;
        grid-column-end:   13;
        // The name is centered in the part without the stripe
        padding-top:       4px;
        box-shadow:        inset 0 4px var(--team-secondary);
    }

    &.away-team {
        grid-row-start: 3;
        grid-row-end:   13;
        padding-left:   4px;
        box-shadow:     inset 4px 0 var(--team-secondary);

        span {
            writing-mode: vertical-rl;
            transform:    rotate(180deg);
        }
    }

    span { white-space: nowrap; }
}

div.std25 div.square span.name {
    font-size: clamp(0.75rem, 3cqi, 1.5rem);
}

div.score {
    background-color: var(--grid-gray);
    display:          flex;
    align-items:      center;
    justify-content:  center;
    font-size:        clamp(0.75rem, 2.4cqi, 1.125rem);
    font-weight:      700;

    &.home-score { grid-row-start: 2 }

    &.home-score-0 { grid-column-start: 3 }

    &.home-score-1 { grid-column-start: 4 }

    &.home-score-2 { grid-column-start: 5 }

    &.home-score-3 { grid-column-start: 6 }

    &.home-score-4 { grid-column-start: 7 }

    &.home-score-5 { grid-column-start: 8 }

    &.home-score-6 { grid-column-start: 9 }

    &.home-score-7 { grid-column-start: 10 }

    &.home-score-8 { grid-column-start: 11 }

    &.home-score-9 { grid-column-start: 12 }

    &.away-score { grid-column-start: 2 }

    &.away-score-0 { grid-row-start: 3 }

    &.away-score-1 { grid-row-start: 4 }

    &.away-score-2 { grid-row-start: 5 }

    &.away-score-3 { grid-row-start: 6 }

    &.away-score-4 { grid-row-start: 7 }

    &.away-score-5 { grid-row-start: 8 }

    &.away-score-6 { grid-row-start: 9 }

    &.away-score-7 { grid-row-start: 10 }

    &.away-score-8 { grid-row-start: 11 }

    &.away-score-9 { grid-row-start: 12 }

    &.multi-set {
        display:               grid;
        gap:                   2px;
        align-items:           stretch;
        color:                 #fff;
        grid-template-rows: 1fr;
        grid-template-columns: 1fr 1fr;

        &.away-score {
            grid-template-rows: 2fr 2fr;
            grid-template-columns: 1fr;
        }

        &.multi-set-4 {
            grid-template-columns: 1fr 1fr;
            grid-template-rows: 1fr 1fr;
        }

        span {
            @include period-backgrounds;
            display:         flex;
            justify-content: center;
            align-items:     center;
        }
    }
}

// Every number set gets a band of its own: a row across the top and a column
// down the side, joined by the corner. The first set is outermost.
div.squares.banded {
    @for $n from 1 through 4 {
        &.banded-#{$n} {
            --band-count:          #{$n};
            grid-template-columns: 0.5fr #{$n * 0.5}fr repeat(10, 1fr);
            grid-template-rows:    0.5fr #{$n * 0.5}fr repeat(10, 1fr);

            // Too small to read, so leave it to the legend
            @container (max-width: #{$n * 18px}) {
                .band-label { visibility: hidden; }
            }
        }
    }

    // The teams only run alongside their numbers, not the corner
    div.home-team { grid-row: 1; }

    div.away-team { grid-column: 1; }

    div.score.multi-set {
        grid-template-columns: 1fr;
        grid-template-rows:    repeat(var(--band-count), 1fr);
        background-color:      transparent;
        font-size:             clamp(0.625rem, 1.8cqi, 1rem);
        line-height:           1;

        &.away-score {
            grid-template-columns: repeat(var(--band-count), 1fr);
            grid-template-rows:    1fr;
        }
    }

    div.band-corner {
        grid-column:           2;
        grid-row:              2;
        display:               grid;
        gap:                   2px;
        grid-template-columns: repeat(var(--band-count), 1fr);
        grid-template-rows:    repeat(var(--band-count), 1fr);
        container-type:        size;

        .band {
            @include period-backgrounds;
        }

        .band-label {
            @include flex-center;
            min-width:          0;
            color:              #fff;
            font-size:          min(0.75rem, calc(100cqi / var(--band-count) / 2.7));
            font-weight:        700;
            line-height:        1;
            print-color-adjust: exact;
        }
    }
}

div.square {
    border:          1px solid var(--grid-gray);
    display:         flex;
    font-family:     'Barlow Condensed', sans-serif;
    font-size:       clamp(0.75rem, 2.1cqi, 1.125rem);
    font-weight:     500;
    align-items:     center;
    justify-content: center;
    position:        relative;
    overflow:        hidden;
    padding:         3px;
    transition:      transform 100ms ease, box-shadow 100ms ease;
    // Keeps its contents under the side team while the grid scrolls
    isolation:       isolate;

    :deep(i.owned) {
        color:     $yellow;
        font-size: $text-sm;
        position:  absolute;
        top:       2px;
        left:      2px;

        @media not print {
            display: none;
        }
    }

    &:hover {
        border-color:        #000;
        box-shadow:          0 4px 12px rgba(0, 0, 0, 0.15);
        cursor:              pointer;
        user-select:         none;
        -webkit-user-select: none;
        -ms-user-select:     none;
        -moz-user-select:    none;
        transform:           scale(1.02);
        z-index:             10;
    }

    &.unclaimed:hover {
        border-color: var(--success);
        box-shadow:   0 4px 12px rgba(33, 150, 243, 0.25);
    }

    &.unclaimed { background: repeating-linear-gradient(135deg, #fff, #fff 5px, rgba($primary, 0.07) 5px, rgba($primary, 0.07) 10px); }

    &.unclaimed.held {
        border-color: var(--primary);
    }

    &.highlighted {
        box-shadow: 0 0 1px 1px var(--primary);
    }

    &.annotated {
        background:   linear-gradient(rgba($primary, 0.1), rgba($primary, 0.05));
        border-color: $primary;
        box-shadow:   0 0 2px $primary;
    }

    @media not print {
        &.owned { background: $own; }
    }

    &.winner {
        border:     2px solid transparent;
        background: var(--winner-background) border-box; // or stripes start over under the border
        color:      #fff;

        :deep(.square-id) { color: #fff; }

        // Browsers leave out backgrounds when printing
        @media print {
            border:     3px solid var(--winner-color);
            background: none;
            color:      $text-color;
        }

        // A win of your own keeps the highlighter on the name
        @media not print {
            &.owned {
                :deep(.name),
                :deep(.initials) {
                    flex:       1;
                    margin:     0 -3px;
                    padding:    1px 3px;
                    background: $own;
                    color:      $text-color;
                    text-align: center;
                }
            }
        }
    }

    // Dashed in the color it's filled with if the score stays as it is
    &.pending {
        border: 3px dashed var(--pending-color);

        &:not(.winner, .owned) { background: color-mix(in srgb, var(--pending-color) 8%, #fff); }

        // Keeps the color of what it has already won inside the dashes
        &.winner { background-clip: padding-box; }
    }

    @at-root .rollover &.secondary {
        & > :deep(span.name),
        & > :deep(.owned),
        & > :deep(.square-id) {
            opacity: 0.2;
        }
    }

    @at-root .is-locked.rollover &.secondary {
        & > :deep(span.name),
        & > :deep(.owned) {
            opacity: 0;
        }
    }

    :deep(span.square-id) {
        position:  absolute;
        top:       2px;
        right:     3px;
        font-size: $text-sm;
        color:     var(--dark-gray);
        z-index:   1;
    }

    :deep(span.name),
    :deep(span.initials) {
        position: relative;
        z-index:  2;
    }
}

div.std25 div.square {
    grid-row-start:    span 2;
    grid-column-start: span 2;
}

div.std50 div.square {
    grid-row-start:    span 1;
    grid-column-start: span 2;
}

div.squares.strip10 {
    width:                 100%;
    max-width:             1000px;
    aspect-ratio:          auto;
    grid-template-columns: repeat(10, 1fr);
    grid-template-rows:    auto;

    @media (max-width: 800px) { // tablet breakpoint
        grid-template-columns: repeat(5, 1fr);
    }

    // The two teams share the full width whatever the number of columns
    div.team {
        grid-column: span 5;
        height:      3rem;
        overflow:    hidden;
        font-size:   $text-2xl;
        box-shadow:  inset 0 4px var(--team-secondary);
    }

    div.strip-cell {
        display:        flex;
        flex-direction: column;
        gap:            2px;
        min-width:      0;
    }

    div.score {
        height:    3rem;
        font-size: $text-2xl;

        &.multi-set {
            font-size: $text-base;
        }
    }

    div.square {
        aspect-ratio: 1;
        font-size:    $text-base;

        @include mobile {
            font-size: $text-sm;
        }
    }
}

p.strip-rule {
    margin:     $space-3 0 0;
    text-align: center;
    font-size:  $text-sm;
    color:      $text-secondary;
}

div.notes.notes-print::before {
    content:   'Note from organizer:';
    display:   block;
    font-size: $text-sm;
    color:     var(--dark-gray);
}

div.notes.notes-print {
    margin-bottom: var(--spacing);
    white-space:   pre-wrap;
    word-break:    break-word;
}

// Hide print-only notes on screen
.notes-print {
    display: none;
}

// Branding print section
.branding-print {
    display: none;
}

div.branding.branding-print {
    margin-bottom: var(--spacing);
    text-align:    center;

    img {
        max-width:  300px;
        max-height: 100px;
        object-fit: contain;
    }
}

// Game name, for grids without a scoreboard
.page-header {
    display:       flex;
    flex-wrap:     wrap;
    align-items:   center;
    gap:           $space-2 $space-4;
    margin-bottom: $space-4;

    &.embedded { margin-top: -$space-3; }

    &.embedded:not(:has(.title)) { display: none; }

    .breadcrumb {
        display:     inline-flex;
        align-items: center;
        gap:         $space-2;
        min-height:  32px;

        i { font-size: $text-xs; }
    }

    .title {
        display:     flex;
        flex-wrap:   wrap;
        align-items: baseline;
        gap:         $space-1 $space-4;
        flex:        1 1 100%;
        order:       1;

        h2 {
            margin:    0;
            font-size: $text-2xl;
        }

        .date { color: $text-secondary; }
    }
}

.status-badge {
    @include status-badge;
    background: $primary-100;
    color:      $primary-dark;

    &.locked { @include amber-tint; }

    i { font-size: $text-xs; }
}

// Print-only elements
.print-only {
    display: none;
}

// Card Styles
.card {
    @include card-base($radius-xl);
    overflow:      hidden;
    margin-bottom: $space-5;
}

.card-header {
    @include card-header;
    gap: $space-3;

    h3 {
        margin:    0;
        font-size: $text-lg;
    }

    > i {
        color:     $text-secondary;
        font-size: $text-base;
    }
}

.card-footer {
    @include card-footer;
}

.manager-actions {
    display:        flex;
    flex-direction: column;
    gap:            $space-2;
    margin-bottom:  $space-5;

    .action-btn {
        display:       flex;
        align-items:   center;
        gap:           $space-3;
        width:         100%;
        padding:       $space-3;
        background:    #fff;
        border:        1px solid $light-gray;
        border-radius: $radius-lg;
        box-shadow:    none;
        text-align:    left;

        &:hover {
            background:   $primary-50;
            border-color: $primary;
            transform:    none;
        }

        &.active,
        &.needs-setup {
            background:   $primary-100;
            border-color: $primary-dark;
        }

        > i {
            @include flex-center;
            flex:          none;
            width:         36px;
            height:        36px;
            background:    $light-gray;
            border-radius: $radius-md;
            color:         $text-secondary;
        }

        .action-text {
            display:        flex;
            flex-direction: column;

            .action-label { color: $text-color; }

            .action-desc {
                color:       $text-secondary;
                font-size:   $text-sm;
                font-weight: 400;
            }
        }
    }
}

.branding-card {
    @include flex-center;
    padding: $space-4 $space-5;

    img {
        max-width:  100%;
        max-height: 150px;
        object-fit: contain;
    }
}

.notes-card {
    background:   rgba($yellow, 0.08);
    border-color: rgba($yellow, 0.35);

    .card-header {
        background:   rgba($yellow, 0.12);
        border-color: rgba($yellow, 0.25);

        i { color: $amber-dark; }
    }

    .notes-content {
        padding:       $space-4 $space-5;
        overflow-wrap: break-word;
        white-space:   pre-wrap;
        line-height:   1.5;
    }
}

// Number set legend
.number-legend {
    display:    flex;
    flex-wrap:  wrap;
    gap:        $space-2 $space-5;
    margin:     0;
    padding:    0;
    list-style: none;
    font-size:  $text-sm;

    li {
        display:     flex;
        align-items: center;
        gap:         $space-2;
        margin:      0;
    }

    .legend-color {
        @include period-backgrounds;
        width:         16px;
        height:        16px;
        border-radius: $radius-sm;
    }
}

// Expand Button
.expand-btn {
    width:           100%;
    display:         flex;
    align-items:     center;
    justify-content: center;
    gap:             $space-2;

    @media (min-width: 8.5in) {
        display: none;
    }
}


.logs-card :deep(section.audit-log) { margin-top: 0; }

@media print {
    @page {
        margin: 0.5in;
    }

    .print-layout {
        display: block;
    }

    div.grid-layout {
        display: block;
    }

    // Show print-only elements
    .print-only {
        display: block;
    }

    .print-header {
        display:          flex;
        justify-content:  space-between;
        align-items:      flex-start;
        margin-bottom:    var(--spacing);
        page-break-after: avoid;

        .print-header-text {
            flex: 1;

            .pool-name {
                font-size:     1.0em;
                font-weight:   normal;
                margin-bottom: 0;
            }

            h3 {
                font-size:     $text-2xl;
                font-weight:   bold;
                margin-bottom: 0;
            }

            .event-date {
                margin-bottom: 0;
                font-size:     $text-xs;
                color:         var(--dark-gray);
            }
        }

        .print-header-branding {
            flex-shrink: 0;
            margin-left: var(--spacing);

            img {
                max-width:  150px;
                max-height: 80px;
                object-fit: contain;
            }
        }
    }

    .page-header,
    .grid-sidebar,
    .logs-card,
    .expand-btn { display: none; }

    .notes-print {
        display:           block;
        margin-top:        var(--spacing);
        page-break-before: always;
    }

    .squares-container {
        page-break-inside: avoid;
    }

    div.score {
        background:  transparent;
        border:      2px solid var(--team-secondary-no-white);
        color:       var(--team-secondary-no-white);
        font-weight: bold;

        &.multi-set {
            border: none;
        }
    }

    div.std25.squares,
    div.std50.squares,
    div.std100.squares,
    div.roll100.squares {
        width:        100%;
        max-width:    7.5in;
        height:       auto;
        aspect-ratio: 1;
    }

    div.squares.strip10 {
        max-width:             7.5in;
        grid-template-columns: repeat(10, 1fr);

        div.score {
            border-color: $dark-gray;
            color:        #000;

            &.multi-set {
                color: #fff;
            }
        }
    }

    div.team {
        background:  transparent;
        text-shadow: none;
        color:       var(--team-primary);

        &.away-team {
            background: transparent;
        }
    }

    div.std25.squares div.square span.name {
        font-size: clamp(10px, 2.5vw, 2.5vw);
    }

    div.square {
        span.name {
            font-size: clamp(10px, 1.5vw, 1.5vw);
        }

        span.square-id {
            font-size: $text-xs;
        }

        &:hover {
            border:     1px solid $border-color;
            box-shadow: none;
            transform:  none;
        }

        &::after {
            display: none;
        }
    }
}
</style>