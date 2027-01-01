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
    <section class="index">
        <div class="section-header">
            <h2>Why Choose SqMGR?</h2>
            <p>Everything you need to run a successful squares pool</p>
        </div>

        <div class="features-grid">
            <div class="feature-card free">
                <div class="icon-container">
                    <i class="fas fa-wallet"></i>
                </div>
                <h3>100% Free</h3>
                <p>Unlike other sites that charge upwards of $30 per pool, SqMGR is completely free.</p>
                <ul class="benefits">
                    <li>No hidden fees</li>
                    <li>No ads</li>
                    <li>No premium tiers</li>
                </ul>
            </div>

            <div class="feature-card game-day">
                <div class="icon-container">
                    <i class="fas fa-cogs"></i>
                </div>
                <h3>Built for Game Day</h3>
                <p>Link a real game and SqMGR updates the scores and highlights the winners.</p>
                <ul class="benefits">
                    <li>Live football &amp; basketball scores</li>
                    <li>10, 25, 50, or 100-square grids</li>
                    <li>Your own colors and branding</li>
                </ul>
            </div>

            <div class="feature-card easy">
                <div class="icon-container">
                    <i class="fas fa-share-nodes"></i>
                </div>
                <h3>Simple Setup</h3>
                <p>Create a pool and share it with your group in just a few clicks.</p>
                <ul class="benefits">
                    <li>No account needed to participate</li>
                    <li>Shareable invite links</li>
                    <li>Works on any device</li>
                </ul>
            </div>
        </div>

        <div v-if="isBeforeSuperBowl" class="callout super-bowl">
            <div>
                <h2>Super Bowl LXI is February 14</h2>
                <p>The game is already in SqMGR. Start your pool now, and the teams fill in once they're known.</p>
            </div>
            <div class="actions">
                <router-link class="action-btn" to="/create">Start a Super Bowl Pool</router-link>
                <router-link to="/resources/super-bowl-squares">Read the guide</router-link>
            </div>
        </div>
        <div v-else class="callout">
            <p>
                Link a whole season or the playoffs to your pool and get a grid for every game.
                <router-link to="/resources/multiple-games-and-rollover">Learn about multi-game pools</router-link>
            </p>
        </div>

        <div class="grid-showcase">
            <p class="showcase-intro">See your pool come to life with a professional, easy-to-read grid</p>
            <div class="grid-image">
                <picture>
                    <source srcset="@/assets/images/grid.webp" type="image/webp">
                    <img src="@/assets/images/grid.png"
                         alt="A finished football squares pool, with the score and the winning squares marked"
                         width="780"
                         height="540"/>
                </picture>
            </div>
        </div>
    </section>
</template>

<script setup>
const isBeforeSuperBowl = new Date() < new Date(2027, 1, 15)
</script>

<style lang="scss" scoped>
@use '../../variables.scss' as *;

section.index {
    max-width: 1100px;
    margin:    0 auto;
    padding:   $space-12 0 $space-16;
}

.section-header {
    text-align:    center;
    margin-bottom: $space-12;

    h2 {
        font-family:    'Anton', sans-serif;
        font-weight:    400;
        font-size:      $text-3xl;
        margin-bottom:  $space-3;
        color:          $text-color;
        letter-spacing: -0.02em;
    }

    p {
        font-size:   $text-lg;
        color:       $dark-gray;
        margin:      0;
        font-weight: 400;
    }
}

.features-grid {
    display:               grid;
    grid-template-columns: repeat(3, 1fr);
    grid-gap:              $space-6;
    margin-bottom:         $space-6;
}

.feature-card {
    background:    $surface-elevated;
    border:        1px solid $light-gray;
    border-radius: $radius-xl;
    padding:       $space-8;
    text-align:    left;
    box-shadow:    $shadow-card;
    position:      relative;

    .icon-container {
        width:           52px;
        height:          52px;
        background:      rgba($primary, 0.08);
        border-radius:   $radius-lg;
        display:         flex;
        align-items:     center;
        justify-content: center;
        margin-bottom:   $space-5;

        i {
            font-size: $text-xl;
            color:     $primary-dark;
        }
    }

    h3 {
        font-size:     $text-lg;
        margin-bottom: $space-3;
        color:         $text-color;
    }

    & > p {
        color:         $dark-gray;
        line-height:   1.65;
        font-size:     $text-sm;
        margin-bottom: $space-5;
    }

    ul.benefits {
        list-style: none;
        margin:     0;
        padding:    0;

        li {
            padding:     $space-1 0 $space-1 $space-6;
            position:    relative;
            color:       $text-secondary;
            font-size:   $text-sm;
            line-height: 1.5;

            &::before {
                font-family: 'Font Awesome 7 Pro';
                font-weight: 900;
                content:     '\f00c';
                position:    absolute;
                left:        0;
                color:       $primary-dark;
                font-size:   $text-xs;
                top:         7px;
            }
        }
    }
}

.callout {
    display:         flex;
    align-items:     center;
    justify-content: center;
    gap:             $space-3;
    margin-bottom:   $space-4;
    padding:         $space-4 $space-6;
    background:      $primary-50;
    border:          1px solid $primary-100;
    border-radius:   $radius-xl;

    &.super-bowl {
        justify-content: space-between;
        padding:         $space-5 $space-6;

        h2 {
            margin:    0 0 $space-1;
            font-size: $text-xl;
        }

        .actions {
            display:     flex;
            flex:        none;
            align-items: center;
            gap:         $space-4;
        }
    }

    p {
        margin:      0;
        color:       $text-secondary;
        font-size:   $text-sm;
        line-height: 1.5;

        a {
            font-weight: 500;
        }
    }
}

.grid-showcase {
    margin-top: $space-16;
    text-align: center;

    .showcase-intro {
        font-size:     $text-lg;
        color:         $dark-gray;
        margin-bottom: $space-8;
    }

    .grid-image {
        picture {
            perspective: 1200px;
            display:     block;
        }

        img {
            max-width:     100%;
            width:         780px;
            height:        auto;
            transform:     rotateX(6deg) rotateY(-2deg) rotateZ(0.5deg);
            box-shadow:    0 20px 60px rgba(0, 0, 0, 0.12), 0 8px 20px rgba(0, 0, 0, 0.06);
            border-radius: $radius-xl;
            border:        6px solid white;
            transition:    all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);

            &:hover {
                transform:  rotateX(0) rotateY(0) rotateZ(0) scale(1.015);
                box-shadow: 0 32px 80px rgba(0, 0, 0, 0.14), 0 12px 28px rgba(0, 0, 0, 0.08);
            }
        }
    }
}

@media(max-width: 900px) {
    section.index {
        padding: $space-8 0 $space-10;
    }

    .section-header {
        margin-bottom: $space-8;

        h2 {
            font-size: $text-2xl;
        }
    }

    .features-grid {
        grid-template-columns: 1fr;
        grid-gap:              $space-4;
        margin-bottom:         $space-4;
    }

    .callout.super-bowl {
        flex-direction: column;
        align-items:    flex-start;

        .actions { flex-wrap: wrap; }
    }

    .feature-card {
        padding: $space-6;
    }

    .grid-showcase {
        margin-top: $space-10;

        .grid-image {
            img {
                transform:     none;
                width:         100%;
                box-shadow:    0 8px 24px rgba(0, 0, 0, 0.1);
                border-width:  4px;
                border-radius: $radius-lg;

                &:hover {
                    transform: scale(1.01);
                }
            }
        }
    }
}
</style>