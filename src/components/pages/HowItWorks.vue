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
    <section class="how-it-works">
        <div class="intro">
            <h1>How SqMGR Works</h1>
            <p class="lead">Get your football squares pool up and running in just a few simple steps.</p>
        </div>

        <div class="steps-grid">
            <div class="card step">
                <div class="step-number">1</div>
                <img src="@/assets/images/how-it-works/create.webp" alt="Naming a new pool" width="600" height="375" loading="lazy">
                <h2><i class="fas fa-plus-circle"></i> Create Your Pool</h2>
                <p>Set up your pool with game details and customize settings. Choose your grid size, set the event name, and go!</p>
            </div>

            <div class="card step">
                <div class="step-number">2</div>
                <img src="@/assets/images/how-it-works/share.webp" alt="The invite message, ready to text, email or copy" width="600" height="375" loading="lazy">
                <h2><i class="fas fa-share-alt"></i> Share the Link</h2>
                <p>Invite friends and family with a simple shareable link. No account required for participants to join - just send them the link and they're in.</p>
            </div>

            <div class="card step">
                <div class="step-number">3</div>
                <img src="@/assets/images/how-it-works/claim.webp" alt="A grid with some squares claimed" width="600" height="375" loading="lazy">
                <h2><i class="fas fa-th"></i> Claim Your Squares</h2>
                <p>Players tap the squares they want and add their name. The grid updates for everyone right away.</p>
            </div>

            <div class="card step">
                <div class="step-number">4</div>
                <img src="@/assets/images/how-it-works/numbers.webp" alt="A grid with its numbers drawn" width="600" height="375" loading="lazy">
                <h2><i class="fas fa-random"></i> Numbers Are Drawn</h2>
                <p>You can either let SqMGR randomly assign numbers to your pool or you can manually pick them.</p>
            </div>

            <div class="card step">
                <div class="step-number">5</div>
                <img src="@/assets/images/how-it-works/results.webp" alt="A live score with the square that is winning now" width="600" height="375" loading="lazy">
                <h2><i class="fas fa-trophy"></i> Track Results</h2>
                <p>Link a real game and SqMGR keeps the score and marks the winning squares for you. You can also mark winners yourself, and check off who has paid.</p>
            </div>
        </div>

        <div class="cta-section">
            <router-link class="action-btn lg" to="/create">Create Your Pool</router-link>
        </div>
    </section>
</template>

<script>
    export default {
        name: "HowItWorks"
    }
</script>

<style lang="scss" scoped>
@use '../../variables.scss' as *;

section.how-it-works {
    max-width: 1100px;
    margin:    0 auto;
    padding:   $space-8 $space-5;
}

.intro {
    text-align:    center;
    margin-bottom: $space-12;

    h1 {
        font-size:      $text-4xl;
        color:          $text-color;
        margin-bottom:  $space-3;
        letter-spacing: -0.02em;
    }

    .lead {
        font-size: $text-lg;
        color:     $dark-gray;
        margin:    0;
    }
}

.steps-grid {
    display:         flex;
    flex-wrap:       wrap;
    justify-content: center;
    gap:             $space-8 $space-6;
}

.card {
    background:    $surface-elevated;
    padding:       $space-6;
    border-radius: $radius-xl;
    box-shadow:    $shadow-card;
    border:        1px solid $light-gray;
    position:      relative;
    flex:          0 1 320px;

    img {
        display:       block;
        width:         100%;
        height:        auto;
        margin-bottom: $space-5;
        border:        1px solid $light-gray;
        border-radius: $radius-lg;
    }

    .step-number {
        position:       absolute;
        top:            -14px;
        left:           $space-6;
        width:          32px;
        height:         32px;
        background:     $primary-dark;
        color:          #fff;
        border-radius:  $radius-lg;
        display:        flex;
        align-items:    center;
        justify-content: center;
        font-weight:    700;
        font-size:      $text-sm;
        box-shadow:     0 2px 8px rgba($primary, 0.3);
    }

    h2 {
        color:          $text-color;
        font-size:      $text-lg;
        margin-bottom:  $space-3;
        margin-top:     $space-2;
        display:        flex;
        align-items:    center;
        gap:            $space-3;

        i {
            color:     $primary-dark;
            font-size: $text-sm;
        }
    }

    p {
        color:       $text-secondary;
        line-height: 1.65;
        font-size:   $text-sm;
        margin:      0;
    }
}

.cta-section {
    text-align: center;
    margin-top: $space-12;


}

@include mobile {
    .intro {
        margin-bottom: $space-8;

        h1 {
            font-size: $text-3xl;
        }

        .lead {
            font-size: $text-base;
        }
    }

    .card { flex-basis: 100%; }

    .card {
        padding: $space-6 $space-5;

        h2 {
            font-size: $text-lg;
        }
    }
}
</style>
