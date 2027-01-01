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

        <p v-if="now" class="winning-now">
            <span class="label">Winning now</span>
            <span><strong>{{ nameOf(now.squareId) }}</strong> · Square {{ now.squareId }}</span>
            <span class="winning-what">for the {{ longLabels[now.period] }}<template
                v-if="payoutFor(pool, now.period)"> ({{ formatMoney(payoutFor(pool, now.period)) }})</template></span>
        </p>

        <ol v-if="hasStarted" class="periods">
            <li v-for="period in periods" :key="period.key" :class="{ pending: !period.score }">
                <span class="period-name">{{ period.label }}
                    <template v-if="period.payout">{{ formatMoney(period.payout) }}</template></span>
                <span class="period-score">{{ period.score || '–' }}</span>
                <span v-if="period.winner" class="period-winner">{{ nameOf(period.winner) }}</span>
            </li>
        </ol>
    </section>
</template>

<script>
import {formatMoney} from "@/utils/money"
import {
    gameClock, payoutFor, payoutPeriods, periodScores, periodShortLabel, periodWinner, winningNow,
} from "@/utils/gameScores"

/** The score of a grid's linked game, who has won so far and who is winning */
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
    data() {
        return {
            longLabels: {q1: '1st quarter', q2: '2nd quarter', half: 'half', q3: '3rd quarter', final: 'final score'},
        }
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
                {key: 'away', name: this.grid.awayTeamName, color: settings.awayTeamColor1, score: away, behind: this.isOver && away < home},
                {key: 'home', name: this.grid.homeTeamName, color: settings.homeTeamColor1, score: home, behind: this.isOver && home < away},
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
                    score: score && `${score.away}–${score.home}`,
                    winner: periodWinner(this.grid, key),
                    payout: payoutFor(this.pool, key),
                }
            })
        },
        now() {
            return winningNow(this.grid, this.pool)
        },
    },
    methods: {
        formatMoney,
        payoutFor,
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

    @include split {
        grid-template-columns: minmax(280px, 2fr) 3fr;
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
        }
    }

    .winning-now {
        display:       flex;
        flex-wrap:     wrap;
        align-items:   baseline;
        align-self:    center;
        gap:           $space-1 $space-3;
        margin:        0;
        padding:       $space-3 $space-4;
        border-radius: $radius-lg;
        background:    rgba(#fff, 0.1);
        font-size:     $text-lg;

        .label {
            flex-basis:  100%;
            color:       $accent;
            font-size:   $text-sm;
            font-weight: 600;
        }

        .winning-what {
            color:     $on-dark-muted;
            font-size: $text-sm;
        }
    }

    .periods {
        grid-column:           1 / -1;
        display:               grid;
        grid-template-columns: repeat(auto-fit, minmax(64px, 1fr));
        gap:                   $space-2;
        margin:                0;
        list-style:            none;

        li {
            display:        flex;
            flex-direction: column;
            gap:            2px;
            min-width:      0;
            padding-top:    $space-2;
            border-top:     1px solid rgba(#fff, 0.16);
            font-size:      $text-sm;

            .period-name {
                color:     $on-dark-muted;
                font-size: $text-sm;
            }

            .period-score {
                font-size:            $text-lg;
                font-weight:          600;
                font-variant-numeric: tabular-nums;
            }

            .period-winner {
                overflow:      hidden;
                text-overflow: ellipsis;
                white-space:   nowrap;
            }

            &.pending { color: $on-dark-muted; }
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
