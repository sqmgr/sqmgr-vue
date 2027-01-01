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
    <section v-if="step" class="next-step">
        <p>
            <strong>{{ text.title }}</strong>
            <span>{{ text.note }}</span>
        </p>
        <div class="actions">
            <button type="button" @click="$emit(text.action)">
                <i :class="`fas ${text.icon}`" aria-hidden="true"></i> {{ text.button }}
            </button>
            <button v-if="text.otherAction" type="button" class="secondary" @click="$emit(text.otherAction)">
                <i :class="`fas ${text.otherIcon}`" aria-hidden="true"></i> {{ text.otherButton }}
            </button>
        </div>
    </section>
</template>

<script>
import {nextStep} from "@/utils/nextStep"

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

/** The one thing an organizer should do next, above the grid */
export default {
    name: "NextStep",
    props: {
        pool: {
            type: Object,
            required: true,
        },
        // null on a page with several games
        grid: {
            type: Object,
            default: null,
        },
        squares: {
            type: Object,
            default: null,
        },
        isLocked: {
            type: Boolean,
            required: true,
        },
        // The setup checklist already asks for invites
        hideInvite: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['invite', 'lock', 'draw', 'draw-manually', 'payments'],
    computed: {
        step() {
            const step = nextStep(this)
            return step?.key === 'invite' && this.hideInvite ? null : step
        },
        text() {
            const {key, open, unpaid} = this.step
            return {
                invite: {
                    title: `${count(open, 'square is', 'squares are')} still open`,
                    note: 'Share your pool so more people can claim one.',
                    button: 'Invite players',
                    icon: 'fa-share-alt',
                    action: 'invite',
                },
                lock: {
                    title: 'Every square is taken',
                    note: 'Lock them so nobody can change theirs, then draw the numbers.',
                    button: 'Lock squares',
                    icon: 'fa-lock',
                    action: 'lock',
                },
                draw: {
                    title: 'Time to draw the numbers',
                    note: 'The squares are locked, so each row and column can get its number.',
                    button: 'Draw the numbers',
                    icon: 'fa-dice',
                    action: 'draw',
                    otherButton: 'Enter them yourself',
                    otherIcon: 'fa-edit',
                    otherAction: 'draw-manually',
                },
                payments: {
                    title: `${count(unpaid, "square isn't", "squares aren't")} paid for yet`,
                    note: 'Mark off each person once they pay you.',
                    button: 'Go to payments',
                    icon: 'fa-dollar-sign',
                    action: 'payments',
                },
            }[key]
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables' as *;

.next-step {
    @include card-base($radius-xl);
    display:         flex;
    flex-wrap:       wrap;
    align-items:     center;
    justify-content: space-between;
    gap:             $space-3 $space-5;
    margin-bottom:   $space-5;
    padding:         $space-4 $space-5;

    p {
        display:        flex;
        flex:           1 1 280px;
        flex-direction: column;
        margin:         0;

        span {
            color:     $text-secondary;
            font-size: $text-sm;
        }
    }

    .actions {
        display:   flex;
        flex-wrap: wrap;
        gap:       $space-2;

        // The same width when they don't fit side by side
        button { flex: 1 1 auto; }
    }
}

@media print {
    .next-step { display: none; }
}
</style>
