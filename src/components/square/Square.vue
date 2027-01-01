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
    <div :class="divClasses" :style="winnerStyle" @click.prevent="didClickSquare" @mouseenter="enter"
         @mouseleave="leave">
        <!-- Top left: winner badge OR owned indicator -->
        <span v-if="winningPeriods.length" class="winner-badge" :title="winnerTooltip">
            <span v-for="(item, index) in winnerPeriodsStyled" :key="item.period"
                  class="winner-period-label">
                {{ item.label }}<span v-if="index < winnerPeriodsStyled.length - 1" class="winner-separator">,</span>
            </span>
        </span>
        <span v-else-if="pendingPeriod" class="pending-badge" :title="pendingTooltip">{{ periodLabels[pendingPeriod] }}</span>
        <i v-else-if="isOwned" class="fas fa-asterisk owned"></i>

        <!-- Top right: annotation icon OR square ID -->
        <i :class="`annotation-icon fas fa-${annotationIcon}`" v-if="annotationIcon"></i>
        <span class="square-id" v-else>{{ sqId }}</span>

        <span class="name" :style="nameStyle">{{ squareData.claimant }}</span>
        <span class="initials" aria-hidden="true">{{ shortName }}</span>

        <!-- Payment status badge (admin only, toggleable) -->
        <i
            v-if="paymentStateBadge"
            :class="['payment-badge', paymentStateBadge.icon]"
            :style="{ color: paymentStateBadge.color }"
            :title="paymentStateBadge.tooltip">
        </i>
    </div>
</template>

<script>
import Claim from './Claim.vue'
import SquareDetails from './SquareDetails.vue'
import ModalController from '@/controllers/ModalController'
import sqmgrClient from "@/models/sqmgrClient"
import sqmgrConfig from "@/models/sqmgrConfig"
import { getLongLabelSync } from "@/models/periodLabels"
import { useSquareHighlight } from "@/composables/useSquareHighlight"
import { PERIOD_COLORS } from "@/constants/periodColors"
import { initials } from "@/utils/initials"

export default {
    name: "Square.vue",
    props: {
        poolConfig: {
            type: Object,
            required: true,
        },
        gridId: {
            type: Number,
            required: true,
        },
        sqId: {
            type: Number,
            required: true,
        },
        squareData: {
            type: Object,
            required: true,
        },
        annotation: {
            type: Object,
        },
        isExpanded: {
            type: Boolean,
            required: true,
        },
        winningPeriods: {
            type: Array,
            default: () => [],
        },
        // What the square wins if the score of a live game stays as it is
        pendingPeriod: {
            type: String,
            default: null,
        },
        showPaymentStates: {
            type: Boolean,
            default: false,
        },
    },
    setup() {
        const { state: highlightState, setPrimarySquare, setHighlightSquares, toggleSquareSelection } = useSquareHighlight()
        return { highlightState, setPrimarySquare, setHighlightSquares, toggleSquareSelection }
    },
    data() {
        return {
            sqmgrConfig: null,
            periodLabels: {q1: '1', q2: '2', q3: '3', half: 'H', final: 'F', all: 'F'},
        }
    },
    computed: {
        annotationIcon() {
            if (!this.sqmgrConfig || !this.annotation) {
                return
            }

            return this.sqmgrConfig.gridAnnotationIcons[this.annotation.icon].name
        },
        isHeld() {
            const primarySquare = this.highlightState.primarySquare
            if (!primarySquare) {
                return
            }

            return primarySquare.squareId === this.sqId
        },
        isSecondary() {
            return this.squareData.parentSquareId > 0
        },
        isHighlighted() {
            return this.highlightState.highlightSquares[this.sqId]
        },
        isBulkSelected() {
            return this.highlightState.selectedSquares.has(this.sqId) && this.isBulkSelectable
        },
        isBulkSelectable() {
            if (this.highlightState.picking) return this.squareData.state === 'unclaimed'
            if (!this.highlightState.bulkMode) return true
            return !(this.poolConfig.gridType === 'roll100' && this.isSecondary)
        },
        isOwned() {
            return this.squareData.userId === this.poolConfig.userId
        },
        // Long names get smaller letters, so words aren't cut in two and it all fits
        nameStyle() {
            const name = this.squareData.claimant || ''
            const longest = Math.max(...name.split(/[\s-]+/).map(word => word.length))
            const scale = Math.max(0.65, Math.min(1, 8 / longest, 14 / name.length))
            return scale < 1 ? {fontSize: `${scale.toFixed(2)}em`} : {}
        },
        shortName() {
            return initials(this.squareData.claimant)
        },
        divClasses() {
            const obj = {
                square: true,
                held: this.isHeld,
                secondary: this.isSecondary,
                highlighted: this.isHighlighted,
                annotated: this.annotation,
                expanded: this.isExpanded,
                owned: this.isOwned,
                winner: this.winningPeriods.length > 0,
                pending: this.pendingPeriod,
                'bulk-selected': this.isBulkSelected,
                'bulk-not-selectable': !this.isBulkSelectable,
            }

            // Add specific winner classes for each period
            this.winningPeriods.forEach(period => {
                obj[`winner-${period}`] = true
            })

            if (this.poolConfig.gridType !== 'roll100' || !this.isSecondary) {
                obj[this.squareData.state] = true
            }

            return obj
        },
        sortedWins() {
            const order = ['q1', 'half', 'q2', 'q3', 'final', 'all']
            return this.winningPeriods.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b))
        },
        winnerPeriodsStyled() {
            return this.sortedWins.map(period => ({period, label: this.periodLabels[period] || period}))
        },
        winnerTooltip() {
            return 'Winner: ' + this.winningPeriods.map(p => getLongLabelSync(this.sqmgrConfig, p)).join(', ')
        },
        pendingTooltip() {
            return `Winning for now: ${getLongLabelSync(this.sqmgrConfig, this.pendingPeriod)}`
        },
        // A stripe of each period's color
        winnerStyle() {
            const pending = this.pendingPeriod ? {'--pending-color': PERIOD_COLORS[this.pendingPeriod]} : {}
            if (!this.winningPeriods.length) return pending

            const colors = this.sortedWins.map(period => PERIOD_COLORS[period] || PERIOD_COLORS.final)
            const width = 100 / colors.length
            const stripes = colors.map((color, i) => `${color} ${i * width}% ${(i + 1) * width}%`)
            return {
                ...pending,
                '--winner-color': colors.at(-1),
                '--winner-background': `linear-gradient(90deg, ${stripes.join(', ')})`,
            }
        },
        paymentStateBadge() {
            // Only show if admin has toggled the feature on
            if (!this.showPaymentStates || !this.poolConfig.hasManagerVisibility) {
                return null
            }

            const state = this.squareData.state

            // No badge needed for unclaimed squares (handled by pulsing background)
            if (state === 'unclaimed') {
                return null
            }

            const badges = {
                'claimed': {
                    color: '#d1d5db',
                    icon: 'fas fa-circle-user',
                    tooltip: 'Claimed - Payment pending'
                },
                'paid-partial': {
                    color: '#f5a623',
                    icon: 'fas fa-adjust',
                    tooltip: 'Partially paid'
                },
                'paid-full': {
                    color: '#1e6b2e',
                    icon: 'fas fa-check-circle',
                    tooltip: 'Fully paid'
                },
            }

            return badges[state] || null
        },
    },
    mounted() {
        sqmgrConfig()
            .then(res => this.sqmgrConfig = res)
            .catch(err => ModalController.showError(err))
    },
    methods: {
        updateHighlightSquares(highlight) {
            const highlightSquares = { ...this.highlightState.highlightSquares }
            const {parentSquareId, childSquareIds} = this.squareData
            if (parentSquareId > 0) {
                highlightSquares[parentSquareId] = highlight
            }

            if (childSquareIds) {
                childSquareIds.forEach(id => highlightSquares[id] = highlight)
            }

            this.setHighlightSquares(highlightSquares)
        },
        enter() {
            this.updateHighlightSquares(true)
        },
        leave() {
            this.updateHighlightSquares(false)
        },
        didClickSquare() {
            if (this.highlightState.bulkMode || this.highlightState.picking) {
                if (!this.isBulkSelectable) {
                    return
                }
                this.toggleSquareSelection(this.sqId)
                return
            }

            if (this.isHeld) {
                this.setPrimarySquare(null)
                return
            }

            // An open square has no details a player needs, so go straight to claiming it
            if (this.poolConfig.canPickSquares && this.squareData.state === 'unclaimed') {
                ModalController.show(`Claim Square ${this.sqId}`, Claim, {
                    poolConfig: this.poolConfig,
                    squareIds: [this.sqId],
                    canPickMore: true,
                })
                return
            }

            sqmgrClient.getSquareByTokenAndSquareId(this.poolConfig.token, this.sqId, this.gridId)
                .then(data => {
                    ModalController.show('Square Details', SquareDetails, {
                        data,
                        annotation: this.annotation,
                        gridId: this.gridId,
                        poolConfig: this.poolConfig,
                    })
                })
                .catch(err => ModalController.showError(err))
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

div.square {
    .annotation-icon {
        position:  absolute;
        top:       2px;
        right:     2px;
        z-index:   1;
        color:     $primary-dark;
        font-size: $text-xs;
    }

    .winner-badge,
    .pending-badge {
        position:    absolute;
        top:         2px;
        left:        3px;
        z-index:     1;
        font-size:   $text-xs;
        font-weight: 700;
        line-height: 1;
    }

    .winner-badge { display: flex; }

    .pending-badge { color: var(--pending-color); }

    &.winner .annotation-icon { color: inherit; }

    .name {
        display:         block;
        width:           100%;
        max-height:      100%;
        overflow:        hidden;
        line-height:     1.1;
        overflow-wrap:   break-word;
        text-align:      center;
        text-align-last: center;
        text-wrap:       balance;
    }

    // Leaves the top to the square's number
    &.expanded .name { margin-top: 0.7em; }

    .initials { display: none; }

    .payment-badge {
        position:    absolute;
        bottom:      2px;
        right:       2px;
        z-index:     3;
        // Keeps its color on a winning square
        padding:     1px;
        border-radius: 50%;
        background:  #fff;
        font-size:   $text-xs;
        line-height: 1;

        @media print { display: none; }
    }

    // Outranks the styles for winners and the player's own squares
    &.bulk-selected {
        outline:    3px solid $bulk;
        background: rgba($bulk, 0.12);
        color:      $text-color;
        animation:  none;
    }

    &.bulk-not-selectable {
        cursor:  not-allowed;
        opacity: 0.4;
    }

    // The whole grid on a phone, where a square only has room for initials
    &:not(.expanded) {
        @media screen and (max-width: $breakpoint-md) {
            padding:   1px;
            font-size: clamp(0.625rem, 3.2cqi, 1rem);

            .name,
            .square-id,
            .annotation-icon,
            .winner-separator { display: none; }

            .initials {
                display:     block;
                font-weight: 700;
                line-height: 1;
            }

            .winner-badge,
            .pending-badge {
                top:       1px;
                left:      2px;
                font-size: 0.5625rem;
            }

            &.winner .initials,
            &.pending .initials { transform: translateY(3px); }

            .payment-badge {
                bottom:    0;
                right:     0;
                font-size: 0.5625rem;
            }
        }
    }
}
</style>
