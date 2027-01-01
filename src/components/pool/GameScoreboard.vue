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
    <section class="scoreboard" :class="{ live: isLive }" aria-label="Scoreboard">
        <div class="board-top">
            <div class="event">
                <h2 class="event-name">{{ title }}</h2>
                <span class="event-date">{{ hasStarted ? formatDate(event.eventDate) : startTime }}</span>
            </div>
            <span v-if="isLive" class="game-state live">
                <span class="live-dot"></span> Live<template v-if="clock"> · {{ clock }}</template>
            </span>
            <span v-else-if="isOver" class="game-state">Final</span>
        </div>

        <div class="teams">
            <div v-for="team in teams" :key="team.key" class="team-row" :class="{ behind: team.behind }"
                 :style="{ '--team-color': team.color, '--team-accent': team.accent }">
                <span class="team-colors"></span>
                <span class="team-name">{{ team.name }}</span>
                <span v-if="hasStarted" class="team-score">{{ team.score }}</span>
            </div>
        </div>

        <ol v-if="hasStarted" class="periods">
            <li v-for="period in periods" :key="period.key" :class="{ over: period.score }" :style="{ '--period-color': period.color }">
                <span class="marker"></span>
                <span class="period-name">{{ period.label }}</span>
                <span class="period-score">{{ period.score }}</span>
                <span class="period-winner">{{ period.squareId ? nameOf(period.squareId) : '' }}</span>
                <span v-if="period.payout" class="period-payout">{{ formatMoney(period.payout) }}</span>
            </li>
        </ol>
    </section>
</template>

<script>
import {PERIOD_COLORS} from "@/constants/periodColors"
import {formatDate} from "@/utils/dates"
import {formatMoney} from "@/utils/money"
import {
    gameClock, payoutFor, payoutPeriods, periodScores, periodShortLabel, periodWinner,
} from "@/utils/gameScores"

/** The score of a grid's linked game, and who has won so far */
export default {
    name: "GameScoreboard",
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
    },
    computed: {
        event() {
            return this.grid.bdlEvent
        },
        isLive() {
            return this.event.status === 'in_progress'
        },
        isOver() {
            return this.event.status === 'final'
        },
        hasStarted() {
            return this.isLive || this.isOver
        },
        title() {
            return this.grid.label || this.event.name || this.grid.name
        },
        clock() {
            return gameClock(this.event)
        },
        startTime() {
            return new Date(this.event.eventDate).toLocaleString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
            })
        },
        teams() {
            const {settings} = this.grid
            const away = this.event.awayScore ?? 0
            const home = this.event.homeScore ?? 0
            return [
                {key: 'away', name: this.grid.awayTeamName, color: settings.awayTeamColor1, accent: settings.awayTeamColor2, score: away, behind: this.isOver && away < home},
                {key: 'home', name: this.grid.homeTeamName, color: settings.homeTeamColor1, accent: settings.homeTeamColor2, score: home, behind: this.isOver && home < away},
            ]
        },
        periods() {
            const payoutConfig = this.grid.payoutConfig || this.pool.numberSetConfig
            const scores = periodScores(this.event, payoutConfig)
            return payoutPeriods(payoutConfig).map(key => {
                const score = scores.find(s => s.key === key)
                return {
                    key,
                    label: periodShortLabel(key),
                    color: PERIOD_COLORS[key],
                    score: score ? `${score.away}–${score.home}` : '',
                    squareId: periodWinner(this.grid, key),
                    payout: payoutFor(this.pool, key, this.grid),
                }
            })
        },
    },
    methods: {
        formatDate,
        formatMoney,
        nameOf(squareId) {
            const square = this.squares[squareId]
            return square?.claimant || `Square ${squareId} (open)`
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.scoreboard {
    @include card-base($radius-xl);
    overflow: hidden;

    .board-top {
        @include card-header;
        justify-content: space-between;
        gap:             $space-4;

        .event {
            min-width: 0;

            .event-name {
                margin:        0;
                font-size:     $text-lg;
                overflow-wrap: anywhere;
            }

            .event-date {
                color:     $text-secondary;
                font-size: $text-sm;
            }
        }

        .game-state {
            flex:        none;
            color:       $text-secondary;
            font-size:   $text-sm;
            font-weight: 600;

            &.live {
                display:       inline-flex;
                align-items:   center;
                gap:           $space-2;
                padding:       0 $space-3;
                border-radius: $radius-full;
                background:    $red-dark;
                color:         #fff;

                .live-dot {
                    width:         8px;
                    height:        8px;
                    border-radius: 50%;
                    background:    #fff;
                    animation:     pulse 1.5s ease-in-out infinite;
                }
            }
        }
    }

    .teams {
        display:     grid;
        gap:         $space-2;
        padding:     $space-4 $space-5;
        line-height: 1.1;

        .team-row {
            display:     flex;
            align-items: center;
            gap:         $space-3;
            font-size:   $text-xl;
            font-weight: 600;

            // Like the team's band on the grid
            .team-colors {
                flex:          0 0 auto;
                width:         18px;
                height:        18px;
                border:        1px solid rgba(#000, 0.15);
                border-radius: $radius-sm;
                background:    linear-gradient(var(--team-accent) 30%, var(--team-color) 30%) border-box;
            }

            .team-name {
                flex:          1;
                min-width:     0;
                overflow-wrap: anywhere;
            }

            .team-score {
                font-size:            $text-3xl;
                font-weight:          700;
                font-variant-numeric: tabular-nums;
            }

            &.behind { color: $text-secondary; }
        }
    }

    // One line per period, marked like its square on the grid
    .periods {
        display:               grid;
        grid-template-columns: auto auto auto 1fr auto;
        gap:                   0 $space-3;
        margin:                0 $space-5;
        padding:               $space-3 0;
        border-top:            1px solid $border-color;
        list-style:            none;

        @media (max-width: 380px) {
            column-gap: $space-2;
            font-size:  $text-sm;
        }

        li {
            grid-column:           1 / -1;
            display:               grid;
            grid-template-columns: subgrid;
            align-items:           baseline;
            margin:                0;
            padding:               $space-1 0;
            font-variant-numeric:  tabular-nums;

            .marker {
                align-self: start;
                width:      18px;
                height:     18px;
                margin-top: calc((1lh - 18px) / 2);
                border:     1px solid $border-color;
            }

            .period-score { font-weight: 600; }

            .period-winner {
                min-width:     0;
                overflow-wrap: anywhere;
            }

            .period-payout {
                color:      $text-secondary;
                text-align: right;
            }

            &.over .marker {
                border-color: var(--period-color);
                background:   var(--period-color);
            }

            &:not(.over) { color: $text-secondary; }
        }
    }
}

@keyframes pulse {
    50% { opacity: 0.4; }
}

@media print {
    .scoreboard { display: none; }
}
</style>
