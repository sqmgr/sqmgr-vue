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
            <h2 class="event-name">{{ title }}</h2>
            <span v-if="isLive" class="game-state live">
                <span class="live-dot"></span> Live<template v-if="clock"> · {{ clock }}</template>
            </span>
            <span v-else class="game-state">{{ isOver ? 'Final' : startTime }}</span>
        </div>

        <div class="teams">
            <div v-for="team in teams" :key="team.key" class="team-row" :class="{ behind: team.behind }"
                 :style="{ '--team-color': team.color }">
                <span class="team-name">{{ team.name }}</span>
                <span v-if="hasStarted" class="team-score">{{ team.score }}</span>
            </div>
        </div>

        <ol v-if="hasStarted" class="periods" :class="{ paid: hasPayouts }">
            <li v-for="period in periods" :key="period.key" :class="{ over: period.score }" :style="{ '--period-color': period.color }">
                <span class="marker"></span>
                <span class="period-name">{{ period.label }}</span>
                <span v-if="hasPayouts" class="period-payout">{{ period.payout ? formatMoney(period.payout) : '' }}</span>
                <span class="period-score">{{ period.score }}</span>
                <span v-if="period.squareId" class="period-winner">{{ nameOf(period.squareId) }}</span>
            </li>
        </ol>
    </section>
</template>

<script>
import {PERIOD_COLORS} from "@/constants/periodColors"
import {formatMoney} from "@/utils/money"
import {
    gameClock, payoutFor, payoutPeriods, periodScores, periodShortLabel, periodWinner,
} from "@/utils/gameScores"
import {colorOnDark} from "@/utils/teamColors"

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
                {key: 'away', name: this.grid.awayTeamName, color: colorOnDark(settings.awayTeamColor1, settings.awayTeamColor2), score: away, behind: this.isOver && away < home},
                {key: 'home', name: this.grid.homeTeamName, color: colorOnDark(settings.homeTeamColor1, settings.homeTeamColor2), score: home, behind: this.isOver && home < away},
            ]
        },
        hasPayouts() {
            return this.periods.some(period => period.payout)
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
                    payout: payoutFor(this.pool, key),
                }
            })
        },
    },
    methods: {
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
    display:       grid;
    gap:           $space-3 $space-6;
    margin-bottom: $space-5;
    padding:       $space-4 $space-5;
    border-radius: $radius-xl;
    background:    $midnight;
    color:         #fff;

    // As wide as the names need, so the scores are next to them
    @media (min-width: 720px) {
        grid-template-columns: fit-content(50%) 1fr;
        column-gap:            $space-12;
    }

    .board-top {
        grid-column:     1 / -1;
        display:         flex;
        flex-wrap:       wrap;
        align-items:     center;
        justify-content: space-between;
        gap:             $space-1 $space-4;

        .event-name {
            margin:         0;
            color:          $on-dark-muted;
            font-family:    inherit;
            font-size:      $text-sm;
            font-weight:    500;
            letter-spacing: 0;
        }

        .game-state {
            font-size:   $text-sm;
            font-weight: 600;

            &.live {
                display:       inline-flex;
                align-items:   center;
                gap:           $space-2;
                padding:       $space-1 $space-3;
                border-radius: $radius-full;
                background:    $red-dark;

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
        align-self:  center;
        // So that both scores line up
        line-height: 1.1;

        .team-row {
            display:         flex;
            align-items:     center;
            justify-content: space-between;
            gap:             $space-4;
            padding-left:    $space-3;
            border-left:     6px solid var(--team-color);
            font-size:       $text-xl;
            font-weight:     600;

            .team-name {
                min-width:     0;
                overflow-wrap: anywhere;
            }

            .team-score {
                font-size:            $text-3xl;
                font-weight:          700;
                font-variant-numeric: tabular-nums;
            }

            &.behind { color: $on-dark-muted; }

            @media (min-width: 720px) { gap: $space-6; }
        }
    }

    // One line per period, marked like its square on the grid
    .periods {
        display:               grid;
        grid-template-columns: auto auto auto 1fr;
        align-self:            center;
        gap:                   0 $space-3;
        margin:                0;
        list-style:            none;

        // One more column for the payouts
        &.paid { grid-template-columns: auto auto auto auto 1fr; }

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
                width:      14px;
                height:     14px;
                margin-top: calc((1lh - 14px) / 2);
                border:     1px solid rgba(#fff, 0.3);
            }

            .period-payout { color: $on-dark-muted; }

            .period-score { font-weight: 600; }

            .period-winner {
                min-width:     0;
                overflow-wrap: anywhere;
            }

            &.over .marker {
                border-color: var(--period-color);
                background:   var(--period-color);
            }

            &:not(.over) { color: $on-dark-muted; }
        }

        // Side by side where there's room
        @include split {
            &,
            &.paid {
                grid-template-columns: none;
                grid-auto-columns:     minmax(0, 1fr);
                grid-auto-flow:        column;
                gap:                   $space-6;
            }

            li {
                grid-column:           auto;
                grid-template-columns: auto auto 1fr;
                align-content:         start;
                column-gap:            $space-2;
                padding:               0;

                .period-score,
                .period-winner { grid-column: 1 / -1; }

                .period-score {
                    min-height: 1lh;
                    font-size:  $text-xl;
                }
            }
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
