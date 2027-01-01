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
    <div class="content">
        <section class="home-header">
            <div class="hero-content">
                <p class="proof">
                    <strong>11,000+ pools</strong> run on SqMGR in 2026
                </p>
                <h1>The <span class="highlight">Easiest Way</span> to Run Your Football and Basketball Squares Pool</h1>
                <p class="subtitle">Create professional pools in minutes. Share with friends. No spreadsheets
                    required.</p>

                <div class="cta-container">
                    <router-link class="action-btn lg" to="/create">Create Your Pool</router-link>
                    <router-link class="action-btn secondary lg" to="/how-it-works">See How It Works</router-link>
                </div>

                <p class="trusted-by">100% free. Trusted by
                    <Transition name="slide-up" mode="out-in">
                        <span :key="trustedBy" class="trusted-item">{{ trustedBy }}</span>
                    </Transition>
                </p>
            </div>
        </section>
    </div>
</template>

<script setup>
import {onMounted, onUnmounted, ref} from "vue"

const trustedByList = [
    "Pool Managers Everywhere",
    "Football Fanatics Everywhere",
    "My Brother",
    "Almost All of My Friends",
    "Stat Nerds",
    "Prop Bet Experts",
    "Scoreboard Watchers",
    "Bandwagon Fans",
    "My Mom and Dad",
    "Your One Friend From High School",
    "That One Dude on Your Street",
    "Kim, You Don't Know Her",
    "Square Aficionados Everywhere",
    "That Actor Whose Name You Forgot",
    "People Who Still Call It \"The Big Game\"",
    "Guys Who Bet on the Coin Toss",
    "That Guy Who Always Claims the Same Square",
    "AI, at Least for Now",
    "9 out of 10 Dentists",
    "Guys Named Gary",
    "Your Fantasy Football Group Chat",
    "Your Uncle Who Definitely Has a System",
    "Someone's Cousin, Probably",
    "Halftime Snack Table Enthusiasts",
    "People Who Only Know Two Player Names",
    "Your Lucky Friend Who Wins Everything",
]
const trustedBy = ref(trustedByList[0])

let intervalId

onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    intervalId = setInterval(() => {
        trustedBy.value = trustedByList[Math.floor(Math.random() * trustedByList.length)]
    }, 5000)
})

onUnmounted(() => {
    if (intervalId) clearInterval(intervalId)
})
</script>

<style lang="scss" scoped>
@use '../../variables.scss' as *;

section.home-header {
    text-align: center;
    padding:    $space-16 0 $space-12;
    margin:     0 auto;
    position:   relative;

    &::before {
        content:        '';
        position:       absolute;
        inset:          0;
        pointer-events: none;
    }

    .hero-content {
        max-width: 720px;
        margin:    0 auto;
        position:  relative;
    }

    p.proof {
        display:       inline-block;
        margin:        0 0 $space-6;
        padding:       $space-2 $space-5;
        border:        1px solid rgba(#fff, 0.16);
        border-radius: $radius-full;
        color:         $on-dark-muted;

        strong { color: #fff; }
    }

    h1 {
        font-size:      3em;
        margin-bottom:  $space-5;
        font-weight:    400;
        letter-spacing: -0.025em;
        line-height:    1.4;
        font-family:    'Anton', sans-serif;

        .highlight {
            color:    $accent;
            position: relative;
            display:  inline-block;

            &::after {
                content:       '';
                position:      absolute;
                bottom:        2px;
                left:          -2px;
                right:         -2px;
                height:        6px;
                background:    rgba($accent, 0.3);
                border-radius: 3px;
                transform:     skewX(-3deg);
            }
        }
    }

    p.subtitle {
        font-size:   $text-lg;
        color:       rgba(255, 255, 255, 0.7);
        margin:      $space-6 auto;
        font-weight: 400;
        line-height: 1.6;
        max-width:   560px;
    }

    .cta-container {
        display:         flex;
        justify-content: center;
        gap:             $space-4;
        margin-bottom:   $space-6;
    }

    .action-btn.lg {
        // The global style is for light backgrounds
        &.secondary {
            border-color: rgba(#fff, 0.4);
            color:        #fff;

            &:hover { background: rgba(#fff, 0.1); }
        }
    }

    p.trusted-by {
        margin:    0;
        color:     $on-dark-muted;
        font-size: $text-sm;

        .trusted-item { display: inline-block; }
    }
}

@include tablet {
    section.home-header {
        padding: $space-4 0 $space-8;

        p.proof { margin-bottom: $space-4; }

        h1 {
            font-size: $text-3xl;
        }

        p.subtitle {
            font-size: $text-base;
        }

        .cta-container {
            flex-direction: column;
            align-items:    center;
            gap:            $space-3;
        }

        .action-btn {
            width:     100%;
            max-width: 300px;
        }


    }
}

.slide-up-enter-active,
.slide-up-leave-active {
    transition: all 0.5s ease;
}

.slide-up-enter-from {
    opacity:   0;
    transform: translateY(8px);
}

.slide-up-leave-to {
    opacity:   0;
    transform: translateY(-8px);
}
</style>