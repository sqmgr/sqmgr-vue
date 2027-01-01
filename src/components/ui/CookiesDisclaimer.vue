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
    <transition name="slide-up" appear>
    <section v-if="!choice.value" class="cookies-disclaimer">
        <p>SqMGR uses cookies to keep you signed in. Can we also use Google Analytics to see how the site is used?
            <router-link to="/cookies">Cookies Policy</router-link></p>

        <p v-if="policiesAreChanging">Our <router-link to="/terms">Terms of Service</router-link> and
            <router-link to="/privacy">Privacy Policy</router-link> change on January 15, 2027.</p>

        <div class="buttons">
            <button type="button" @click="choice.allow()">Allow</button>
            <button type="button" class="secondary" @click="choice.decline()">Decline</button>
        </div>
    </section>
    </transition>
</template>

<script>
    import cookieChoice from "@/models/cookieChoice"

    export default {
        name: "CookiesDisclaimer",
        data() {
            return {
                choice: cookieChoice,
                policiesAreChanging: new Date() < new Date(2027, 0, 15),
            }
        },
    }
</script>

<style scoped lang="scss">
    @use '../../variables.scss' as *;

    section.cookies-disclaimer {
        background-color: $text-color;
        box-shadow:       0 4px 20px rgba(black, 0.3);
        padding:          $standard-spacing;
        font-size:        $text-sm;
        color:            $light-gray;
        position:         fixed;
        max-width:        400px;
        bottom:           $standard-spacing;
        right:            $standard-spacing;
        border-radius:    $radius-lg;

        @media print { display: none; }

        // A phone needs the space for the page
        @include mobile {
            right:         0;
            bottom:        0;
            left:          0;
            max-width:     none;
            padding:       $space-3 $space-4;
            border-radius: 0;
            font-size:     $text-sm;

            p { margin-bottom: $space-2; }

            .buttons button { min-height: 40px; padding-block: $space-2; }
        }

        p {
            line-height: 1.4;
        }

        a {
            color: #8fdc9c;
            text-decoration: underline;

            &:hover {
                color: #fff;
            }
        }

        .buttons {
            display: flex;

            button {
                flex:       1;
                box-shadow: none;

                // The global style is for light backgrounds
                &.secondary {
                    color:        $light-gray;
                    border-color: $gray;
                }
            }
        }
    }

    /* Slide-up entrance animation */
    .slide-up-enter-active {
        animation: slideUp 0.4s ease-out;
    }

    .slide-up-leave-active {
        animation: slideUp 0.3s ease-in reverse;
    }

    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
</style>