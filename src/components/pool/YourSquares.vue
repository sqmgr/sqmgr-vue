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
    <section v-if="rows.length" class="card your-squares">
        <div class="card-header">
            <h3>Your squares</h3>
            <span class="count">{{ rows.length }}</span>
        </div>

        <p v-if="!isDrawn" class="waiting">You'll see your numbers here once they're drawn.</p>
        <p v-else-if="hasSets" class="waiting">Numbers are for {{ teamNames.away }}, then {{ teamNames.home }}.</p>
        <ul>
            <li v-for="row in shownRows" :key="row.squareId" :class="{ leading: row.isLeading, won: row.wins.length }">
                <span class="square-number">{{ row.squareId }}</span>
                <span class="square-info">
                    <span v-if="showNames" class="claimant">{{ row.claimant }}</span>
                    <span v-for="set in row.sets" :key="set.key" class="numbers">
                        <span v-if="set.label" class="set-label" :class="set.key">{{ set.label }}</span>
                        {{ set.text }}
                    </span>
                    <span v-if="row.wins.length" class="status win">Won the {{ row.wins.join(' and ') }}</span>
                    <span v-if="row.isLeading" class="status leading">Winning for now</span>
                    <span v-else-if="row.needs" class="status">Needs {{ row.needs }}</span>
                </span>
            </li>
        </ul>
        <div v-if="rows.length > limit" class="card-footer">
            <button type="button" class="sm secondary" @click="showAll = !showAll">
                {{ showAll ? 'Show fewer' : `Show all ${rows.length}` }}
            </button>
        </div>
    </section>
</template>

<script>
import {boardNumberSets} from "@/utils/numberSets"
import {
    nextPayout, numbersForPeriod, payoutPeriods, periodShortLabel, periodWinner, pointsUntil, squareNumbers, winningNow,
} from "@/utils/gameScores"
import {isDrawn} from "@/utils/nextStep"
import {isStrip} from "@/utils/strip"

const LONG_LABELS = {q1: '1st quarter', q2: '2nd quarter', half: 'first half', q3: '3rd quarter', final: 'final'}

/** The player's own squares with their numbers, and the points each needs in a live game */
export default {
    name: "YourSquares",
    props: {
        grid: {
            type: Object,
            required: true,
        },
        pool: {
            type: Object,
            required: true,
        },
        squares: {
            type: Object,
            required: true,
        },
        userId: {
            type: Number,
            default: null,
        },
    },
    data() {
        return {
            showAll: false,
            limit: 5,
        }
    },
    computed: {
        isDrawn() {
            return isDrawn(this.grid)
        },
        // "Chiefs", not "Kansas City Chiefs", when it's known
        teamNames() {
            const {bdlEvent, homeTeamName, awayTeamName} = this.grid
            const short = (team, name) => team?.name && name?.endsWith(team.name) ? team.name : name
            return {home: short(bdlEvent?.homeTeam, homeTeamName), away: short(bdlEvent?.awayTeam, awayTeamName)}
        },
        // A strip only has one number
        hasSets() {
            return !this.isStrip && boardNumberSets(this.pool.numberSetConfig, this.grid).length > 1
        },
        isStrip() {
            return isStrip(this.pool.gridType)
        },
        mine() {
            return Object.values(this.squares)
                .filter(square => this.userId && square.state !== 'unclaimed' && square.userId === this.userId)
                // The second square of a rollover claim sits out of rollover games
                .filter(square => !(this.grid.rollover && square.parentSquareId > 0))
        },
        // Organizers claim squares for other people too
        showNames() {
            return new Set(this.mine.map(square => square.claimant)).size > 1
        },
        rows() {
            const {grid, pool} = this
            const event = grid.bdlEvent
            const payoutConfig = grid.payoutConfig || pool.numberSetConfig
            const next = event?.status === 'in_progress' && event.homeScore != null ? nextPayout(event, payoutConfig) : null
            const leader = winningNow(grid, pool)?.squareId

            return this.mine.map(({squareId, claimant}) => {
                const digits = next && squareNumbers(pool.gridType, numbersForPeriod(grid, pool.numberSetConfig, next), squareId)
                const points = digits && this.pointsNeeded(digits, event)
                return {
                    squareId,
                    claimant,
                    sets: this.numbersOf(squareId),
                    wins: payoutPeriods(payoutConfig).filter(key => periodWinner(grid, key) === squareId).map(key => LONG_LABELS[key]),
                    isLeading: squareId === leader,
                    needs: points?.text,
                    distance: points ? points.total : 0,
                }
            }).sort((a, b) => a.distance - b.distance || a.squareId - b.squareId)
        },
        shownRows() {
            return this.showAll ? this.rows : this.rows.slice(0, this.limit)
        },
    },
    methods: {
        numbersOf(squareId) {
            if (!this.isDrawn) return []

            const sets = boardNumberSets(this.pool.numberSetConfig, this.grid)
            return (sets.length ? sets : ['final']).map(key => {
                const digits = squareNumbers(this.pool.gridType, numbersForPeriod(this.grid, this.pool.numberSetConfig, key), squareId)
                return {key, label: sets.length ? periodShortLabel(key) : '', text: digits ? this.describe(digits) : ''}
            })
        },
        describe({home, away}) {
            if (this.isStrip) return `Scores adding up to end in ${home[0]}`
            if (this.hasSets) return `${away.join(' or ')} – ${home.join(' or ')}`
            return `${this.teamNames.away} ${away.join(' or ')}, ${this.teamNames.home} ${home.join(' or ')}`
        },
        pointsNeeded({home, away}, event) {
            if (this.isStrip) {
                const total = pointsUntil(event.homeScore + event.awayScore, home)
                return {total, text: `${total} more ${total === 1 ? 'point' : 'points'} from either team`}
            }

            const homePoints = pointsUntil(event.homeScore, home)
            const awayPoints = pointsUntil(event.awayScore, away)
            const text = [[this.teamNames.away, awayPoints], [this.teamNames.home, homePoints]]
                .filter(([, points]) => points > 0)
                .map(([team, points]) => `${team} +${points}`)
                .join(' and ')
            return {total: homePoints + awayPoints, text}
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.your-squares {
    @include card-base($radius-xl);
    overflow:      hidden;
    margin-bottom: $space-5;

    .card-header {
        @include card-header;
        justify-content: space-between;

        h3 {
            margin:    0;
            font-size: $text-lg;
        }

        .count {
            color:       $text-secondary;
            font-weight: 600;
        }
    }

    .waiting {
        margin:    0;
        padding:   $space-3 $space-5 0;
        color:     $text-secondary;
        font-size: $text-sm;
    }

    ul {
        margin:     0;
        padding:    $space-2 0;
        list-style: none;

        li {
            display: flex;
            gap:     $space-3;
            padding: $space-2 $space-5;

            .square-number {
                @include flex-center;
                @include own-corner(40%);
                position:    relative;
                flex:        none;
                width:       36px;
                height:      36px;
                border:      1px solid $border-color;
                font-weight: 600;
                // Keeps the corner behind the number
                isolation:   isolate;

                &::after { z-index: -1; }
            }

            .square-info {
                display:        flex;
                flex-direction: column;
                justify-content: center;
                min-width:      0;
                font-size:      $text-sm;

                .claimant { font-weight: 600; }

                .numbers {
                    display:     flex;
                    align-items: center;
                    gap:         $space-2;

                    .set-label {
                        @include period-backgrounds;
                        flex:          none;
                        min-width:     40px;
                        border-radius: $radius-sm;
                        color:         #fff;
                        font-size:     $text-xs;
                        font-weight:   600;
                        text-align:    center;
                    }
                }

                .status {
                    color: $text-secondary;

                    &.win {
                        color:       $primary-dark;
                        font-weight: 600;
                    }

                    &.leading {
                        color:       $text-color;
                        font-weight: 600;
                    }
                }
            }

            // Like on the grid, where it's dashed until the period is over
            &.leading:not(.won) .square-number { border: 2px dashed $text-color; }
        }
    }

    .card-footer { @include card-footer; }
}

@media print {
    .your-squares { display: none; }
}
</style>
