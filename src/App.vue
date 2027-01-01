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
    <div id="app">
        <header>
            <div class="content">
                <div class="logo-link">
                    <router-link to="/">
                        <img
                            class="logo"
                            src="/images/logo@2x.png"
                            srcset="/images/logo.png,
                                     /images/logo@2x.png 2x,
                                     /images/logo@3x.png 3x"
                            alt="SqMGR"
                            width="135"
                            height="42"
                        />
                    </router-link>
                </div>
                <nav>
                    <ul>
                        <li>
                            <router-link to="/">Home</router-link>
                        </li>

                        <template v-if="isAuthenticated">
                            <li>
                                <router-link to="/account">Your Account</router-link>
                            </li>
                            <li><a href="#" @click.prevent="logout">Logout</a></li>
                        </template>
                        <template v-else>
                            <li><a href="#" @click.prevent="login">Log in / Sign up</a></li>
                            <li v-if="isGuest">
                                <router-link to="/guest-account">Joined Pools</router-link>
                            </li>
                        </template>
                        <li>
                            <router-link to="/tipjar">Tip Jar</router-link>
                        </li>
                    </ul>
                </nav>
            </div>
            <router-view name="header"/>
        </header>
        <main>
            <div class="content">
                <router-view v-slot="{ Component }">
                    <component :is="Component"/>
                </router-view>
            </div>
        </main>
        <footer>
            <div class="content">
                <Footer :version="version"/>
            </div>
        </footer>
        <Modal/>
        <cookies-disclaimer/>
    </div>
</template>

<script>
import Footer from "@/components/ui/Footer"
import Modal from "@/components/ui/Modal"
import CookiesDisclaimer from "@/components/ui/CookiesDisclaimer"
import accessTokenManager from "@/models/accessTokenManager"

export default {
    name: 'app',
    components: {
        CookiesDisclaimer,
        Modal,
        Footer,
    },
    data() {
        return {
            isGuest: !!accessTokenManager.getGuestAccessToken(),
            isAuthenticated: this.$auth.isAuthenticated,
            version: __APP_VERSION__,
        }
    },
    async created() {
        if (window.location.pathname === '/callback') return
        try {
            await this.$auth.loadProfile()
        } catch {
            // not logged in
        }
    },
    methods: {
        logout() {
            this.$auth.logout()
        },
        login() {
            this.$auth.loginWithRedirect({
                target: this.$route.query.target,
            })
        },
        handleLoginEvent(data) {
            this.isAuthenticated = data.loggedIn
            this.profile = data.profile
        },
        handleGuestJoinEvent() {
            this.isGuest = true
        },
    },
}
</script>

<style lang="scss">
@use "sass:color";
@use 'variables.scss' as *;


* {
    padding:    0;
    margin:     0;
    box-sizing: border-box;
}

/* Accessibility: Focus-visible styles for keyboard navigation */
:focus {
    outline: none;
}

:focus-visible {
    outline:        2px solid var(--primary);
    outline-offset: 2px;
}

button:focus-visible,
a.btn:focus-visible {
    outline:        2px solid var(--primary-darkest);
    outline-offset: 2px;
    box-shadow:     0 0 0 4px rgba(46, 139, 62, 0.25);
}

:root {
    --minimal-spacing:    4px;
    --spacing:            20px;

    --midnight-gray:      #{$midnight};
    --light-gray:         #{$light-gray};
    --gray:               #{$gray};
    --dark-gray:          #{$dark-gray};
    --red:                #{$red};
    --red-darker:         #{$red-dark};
    --border-color:       #{$border-color};
    --hr-color:           #{$light-gray};
    --font:               'Outfit';
    --primary:            #{$primary};
    --primary-light:      #{$primary-light};
    --primary-darker:     #{$primary-dark};
    --primary-darkest:    #{$primary-dark};
    --accent:             #{$yellow};
    --success:            #{$blue};
    --warning:            #{$yellow};

    /* Shadow System */
    --shadow-xs:          0 1px 2px rgba(0, 0, 0, 0.04);
    --shadow-sm:          0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04);
    --shadow-md:          0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -1px rgba(0, 0, 0, 0.04);
    --shadow-lg:          0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.03);
    --shadow-xl:          0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 10px 10px -5px rgba(0, 0, 0, 0.03);
    --shadow-primary:     0 4px 14px rgba(46, 139, 62, 0.35);

    /* Transition */
    --transition-fast:    150ms ease;
    --transition-base:    200ms ease;
    --transition-slow:    300ms ease;

    /* Border Radius */
    --radius-sm:          4px;
    --radius-md:          6px;
    --radius-lg:          8px;
    --radius-xl:          12px;
    --radius-2xl:         16px;

    /* Alert Colors */
    --alert-error-bg:     #{$alert-error-bg};
    --alert-error-text:   #{$alert-error-text};
    --alert-success-bg:   #{$alert-success-bg};
    --alert-success-text: #{$alert-success-text};

    /* Card Shadow */
    --shadow-card:        0 1px 3px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.04);
}

html, body {
    background-color:        var(--midnight-gray);
    color:                   $text-color;
    font-family:             'Outfit', sans-serif;
    -webkit-font-smoothing:  antialiased;
    -moz-osx-font-smoothing: grayscale;
}

main {
    background-color: $page-background;
    min-height:       400px;
    padding:          calc(var(--spacing) * 1.5) 0 calc(3 * var(--spacing));
    position:         relative;
}

main ul,
main ol {
    margin-left:   calc(2 * var(--spacing));
    margin-bottom: var(--spacing);
}

main ol ol {
    margin-bottom: 0;
}

a {
    color:           var(--primary-darker);
    text-decoration: none;
    transition:      color var(--transition-fast);
}

a:hover {
    text-decoration: underline;
    color:           var(--primary-darkest);
}

footer {
    color:       $on-dark-muted;
    min-height:  100px;
    font-size:   $text-sm;
    padding-top: calc(var(--spacing) * 1.5);
    position:    relative;
    text-align:  center;
    background:  linear-gradient(180deg, rgba(0, 0, 0, 0.15) 0%, transparent 100%);
}


header {
    background:    linear-gradient(180deg, $midnight 0%, $midnight 100%);
    color:         #fff;
    padding:       calc(var(--spacing) * 1.1) 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);

    & > div {
        position:        relative;
        display:         flex;
        justify-content: space-between;
        align-items:     center;
    }

    img.logo {
        display: block;
        height:  42px;
    }

    nav {
        ul {
            list-style:      none;
            display:         flex;
            flex-wrap:       wrap;
            gap:             $space-1;
            align-items:     center;
            justify-content: center;
        }

        ul li a {
            display:        block;
            color:          rgba(255, 255, 255, 0.75);
            font-weight:    500;
            line-height:    42px;
            padding:        0 $space-3;
            border-radius:  $radius-md;
            transition:     all var(--transition-fast);
            font-size:      $text-base;
            letter-spacing: 0.01em;

            &:hover {
                color:           #fff;
                background:      rgba(255, 255, 255, 0.08);
                text-decoration: none;
            }

            &.router-link-exact-active {
                color:      #fff;
                background: rgba(255, 255, 255, 0.1);
            }
        }
    }


    h1 {
        border:      none;
        font-size:   $text-3xl;
        font-weight: 400;
        margin:      0;
        text-align:  center;
        font-family: 'Anton', sans-serif;
    }

    a {
        color:           var(--primary-light);
        text-decoration: none;
    }

    p {
        margin-top: var(--spacing);
        text-align: center;
    }
}

h1, h2, h3, h4, h5, h6 {
    margin-bottom: var(--spacing);
    font-weight:   600;
    line-height:   1.3;
}

// Only for large headings, as it's hard to read when it's small
h1 {
    font-family:    'Anton', sans-serif;
    font-weight:    400;
    letter-spacing: -0.01em;
}

p {
    margin-bottom: var(--spacing);
}

h1 {
    font-size: $text-3xl;
}

h2 {
    font-size: $text-2xl;
}

h3 {
    font-size: $text-2xl;
}

h4 {
    font-size: $text-lg;
}

h5 {
    font-size: 1.0em;
}

div.content {
    padding:   0 var(--spacing);
    max-width: 1280px;
    margin:    0 auto;
}

hr {
    border:        none;
    border-top:    1px solid var(--border-color);
    margin-bottom: var(--spacing);
}

section.error {
    font-size:  $text-2xl;
    text-align: center;
}

div.error {
    color: $red-dark;
}

.columns {
    display:               grid;
    grid-gap:              var(--spacing);
    grid-template-columns: repeat(4, 1fr);
    align-items:           start;
}

.col-2 {
    grid-column: span 2;
}

.col-3 {
    grid-column: span 3;
}

.col-4 {
    grid-column: span 4;
}

.small {
    max-width: 600px;
    margin:    0 auto;
}

div.table-container {
    width:         100%;
    overflow:      auto;
    border-radius: $radius-lg;
    border:        1px solid var(--light-gray);
    margin-bottom: var(--spacing);
}

table {
    border-collapse: collapse;
    width:           100%;
}

th, td {
    padding: $space-3 $space-4;
}

th {
    background-color: var(--midnight-gray);
    color:            #fff;
    text-align:       left;
    font-weight:      600;
    font-size:        $text-sm;
    text-transform:   uppercase;
    letter-spacing:   0.04em;
}

tr:nth-child(odd) td {
    background-color: #fff;
}

tr:nth-child(even) td {
    background-color: var(--light-gray);
}

td {
    border-bottom: 1px solid var(--border-color);
    font-size:     $text-base;
}

p.generated-by {
    font-size: $text-sm;
    color:     var(--dark-gray);
}

@include tablet {
    div.columns {
        display: block;
    }
    div.columns > * {
        margin-bottom: var(--spacing);
    }
    div.columns > *:last-child {
        margin-bottom: 0;
    }

    header h1 {
        font-size: $text-2xl;
        margin:    var(--spacing) 0;
    }
}

// The header is one row on a phone when its links fit
@include mobile {
    header {
        padding: $space-2 0;

        & > div {
            flex-wrap:       wrap;
            justify-content: space-between;
            gap:             0 $space-2;
        }

        img.logo {
            width:  auto;
            height: 30px;
        }

        nav {
            margin-right: -6px;

            ul {
                gap: 0;

                li a {
                    padding:     0 6px;
                    font-size:   $text-sm;
                    line-height: 40px;
                }
            }
        }
    }
}

@keyframes spin {
    0% {
        transform: rotateY(0deg);
    }
    25% {
        transform: rotateY(540deg);
    }
    50% {
        transform: rotateZ(180deg);
    }
    75%, 100% {
        transform: rotate(360deg);
    }
}

@keyframes reveal {
    0% {
        opacity: 0;
    }
    100% {
        opacity: 1;
    }
}

@mixin sqmgrButton($color) {
    border:         none;
    border-radius:  $radius-lg;
    color:          #fff;
    font:           1em 'Outfit', sans-serif;
    font-weight:    600;
    padding:        $space-3 $space-6;
    background:     $color;
    box-shadow:     0 1px 2px rgba(0, 0, 0, 0.1), 0 1px 0 rgba(255, 255, 255, 0.06) inset;
    cursor:         pointer;
    transition:     all var(--transition-fast);
    min-height:     42px;
    letter-spacing: 0.01em;

    &:hover {
        background:      color.adjust($color, $lightness: 6%);
        color:           white;
        transform:       translateY(-1px);
        box-shadow:      0 4px 12px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.08) inset;
        text-decoration: none;
    }

    &:active {
        transform:  translateY(0);
        background: color.adjust($color, $lightness: -4%);
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) inset;
    }

    &:disabled {
        opacity:    0.5;
        background: $color;
        cursor:     not-allowed;
        transform:  none;
        box-shadow: none;
    }
}

button.destructive {
    @include sqmgrButton($red);
}

$secondary-border: 1px;

button.secondary, .action-btn.secondary {
    background: transparent;
    color:      $primary-dark;
    box-shadow: none;
    border:     $secondary-border solid color.adjust($primary, $alpha: -0.6);
    // Makes room for the border, so these are the same size as other buttons
    padding:    calc($space-3 - $secondary-border) calc($space-6 - $secondary-border);

    &.lg {
        padding: calc($space-4 - $secondary-border) calc($space-8 - $secondary-border);
    }

    &.sm {
        padding: calc($space-2 - $secondary-border) calc($space-3 - $secondary-border);
    }

    &:hover {
        color: $primary-dark;
        border-color: $primary;
        background:   rgba($primary, 0.06);
        transform:    translateY(-1px);
        box-shadow:   none;
    }

    &:active {
        background: rgba($primary, 0.1);
        transform:  translateY(0);
    }
}

button, .action-btn {
    @include sqmgrButton($primary-dark);

    &.lg {
        padding:    $space-4 $space-8;
        font-size:  $text-lg;
        min-height: 48px;
    }

    &.small {
        box-shadow: none;
    }

    &.sm {
        padding:     $space-2 $space-3;
        font-size:   $text-sm;
        display:     inline-flex;
        align-items: center;
        gap:         $space-1;
        min-height:  34px;
    }
}

a.action-btn {
    display:         inline-flex;
    align-items:     center;
    justify-content: center;
    gap:             $space-2;
    text-decoration: none;
}

.tabs {
    display:       flex;
    gap:           $space-1;
    margin-top:    $standard-spacing;
    margin-bottom: $standard-spacing;
    border-bottom: 2px solid $light-gray;

    button {
        all:           unset;
        display:       inline-flex;
        align-items:   center;
        gap:           $space-2;
        padding:       $space-3 $space-4;
        font-size:     $text-base;
        font-weight:   500;
        color:         $dark-gray;
        cursor:        pointer;
        border-bottom: 2px solid transparent;
        margin-bottom: -2px;
        transition:    color var(--transition-fast), border-color var(--transition-fast);
        border-radius: $radius-sm $radius-sm 0 0;

        i {
            font-size: 1em;
        }

        &:hover:not(.active) {
            color:      $text-color;
            background: rgba(0, 0, 0, 0.02);
        }

        &.active {
            color:        var(--primary-darker);
            border-color: var(--primary);
            font-weight:  600;
        }

        // "all: unset" above also removes the global focus outline
        &:focus-visible {
            outline:        2px solid var(--primary-darkest);
            outline-offset: -2px;
        }
    }
}

// A dialog is open, so the page behind it doesn't scroll
html.has-modal { overflow: hidden; }

@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        animation-duration:        0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration:       0.01ms !important;
        scroll-behavior:           auto !important;
    }
}

@media print {
    header { display: none; }
    footer { display: none; }
    html, body { background-color: #fff; }
}

</style>