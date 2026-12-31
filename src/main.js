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
along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import AuthPlugin from './plugins/auth'
import accessTokenManager from "@/models/accessTokenManager"
import sqmgrClient from "@/models/sqmgrClient"
import authService from "@/models/authService"
import installChunkReload from "@/utils/chunkReload"
import {applyPageHead} from "@/utils/pageHead"
import {publicPage} from "@/utils/publicPages"
import './assets/forms.css'

// Keep eager: Home, HomeHeader, Auth0Callback (critical path)
import Home from "@/components/pages/Home"
import HomeHeader from "@/components/pages/HomeHeader"
import Auth0Callback from "@/components/auth/Auth0Callback"

// Lazy load everything else
const ResourcesIndex = () => import("@/components/pages/resources/ResourcesIndex")
const HowSquaresWork = () => import("@/components/pages/resources/HowSquaresWork")
const SettingUpPool = () => import("@/components/pages/resources/SettingUpPool")
const LinkedEventsAndPayouts = () => import("@/components/pages/resources/LinkedEventsAndPayouts")
const MultipleGamesAndRollover = () => import("@/components/pages/resources/MultipleGamesAndRollover")
const BestNumbers = () => import("@/components/pages/resources/BestNumbers")
const SuperBowlSquares = () => import("@/components/pages/resources/SuperBowlSquares")
const About = () => import("@/components/pages/About")
const HowItWorks = () => import("@/components/pages/HowItWorks")
const TermsOfService = () => import("@/components/pages/TermsOfService")
const PrivacyPolicy = () => import("@/components/pages/PrivacyPolicy")
const CookiesPolicy = () => import("@/components/pages/CookiesPolicy")
const ReleaseNotes = () => import("@/components/pages/ReleaseNotes")
const LogIn = () => import("@/components/auth/LogIn")
const OAuthAuthorize = () => import("@/components/auth/OAuthAuthorize")
const TipJar = () => import("@/components/pages/TipJar.vue")
const YourAccount = () => import("@/components/auth/YourAccount")
const GuestAccount = () => import("@/components/auth/GuestAccount")
const CreatePool = () => import("@/components/pool/CreatePool")
const Pool = () => import("@/components/pool/Pool")
const PoolFlyer = () => import("@/components/pool/PoolFlyer")
const PoolJoin = () => import("@/components/pool/PoolJoin")
const PoolGrid = () => import("@/components/pool/PoolGrid")
const PoolGridAll = () => import("@/components/pool/PoolGridAll")
const Admin = () => import("@/components/admin/Admin")
const AdminUser = () => import("@/components/admin/AdminUser")
const AdminPool = () => import("@/components/admin/AdminPool")
const NotFound = () => import("@/components/pages/NotFound")

// Unregister any existing service workers from previous versions
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
        registrations.forEach(registration => registration.unregister())
    })
}

// A page that search engines can find. Its title and description are in publicPages.js.
const publicRoute = (path, component) => ({path, component, meta: {page: publicPage(path)}})

const routes = [
    {
        path: '/',
        components: {
            default: Home,
            header: HomeHeader,
        },
        meta: {page: publicPage('/')},
    },
    {path: '/callback', component: Auth0Callback},
    publicRoute('/resources', ResourcesIndex),
    publicRoute('/resources/how-squares-work', HowSquaresWork),
    publicRoute('/resources/setting-up-a-pool', SettingUpPool),
    publicRoute('/resources/linking-live-events-and-payouts', LinkedEventsAndPayouts),
    publicRoute('/resources/multiple-games-and-rollover', MultipleGamesAndRollover),
    publicRoute('/resources/best-numbers-in-football-squares', BestNumbers),
    publicRoute('/resources/super-bowl-squares', SuperBowlSquares),
    publicRoute('/about', About),
    publicRoute('/how-it-works', HowItWorks),
    publicRoute('/terms', TermsOfService),
    publicRoute('/privacy', PrivacyPolicy),
    publicRoute('/cookies', CookiesPolicy),
    publicRoute('/release-notes', ReleaseNotes),
    {path: '/login', component: LogIn, meta: {title: 'Login'}},
    {path: '/oauth/authorize', component: OAuthAuthorize, meta: {title: 'Authorize Application'}},
    publicRoute('/tipjar', TipJar),
    {path: '/account', component: YourAccount, meta: {requireLogin: true, title: 'Your Account'}},
    {path: '/guest-account', component: GuestAccount, meta: {requireGuestAccount: true, title: 'Guest Account'}},
    {path: '/create', component: CreatePool, meta: {requireLogin: true, title: 'Create Squares Pool'}},
    {path: '/pool/:token', component: Pool, props: true, meta: {requirePoolMembership: true}},
    {path: '/pool/:token/flyer', component: PoolFlyer, props: true, meta: {requirePoolMembership: true}},
    {path: '/pool/:token/join', component: PoolJoin, props: true},
    {path: '/pool/:token/game/all', component: PoolGridAll, props: true, meta: {requirePoolMembership: true}},
    {path: '/pool/:token/game/:gridId', component: PoolGrid, props: true, meta: {requirePoolMembership: true}},
    {path: '/admin', component: Admin, meta: {requireSiteAdmin: true, title: 'Admin'}},
    {path: '/admin/user/:userId', component: AdminUser, props: true, meta: {requireSiteAdmin: true, title: 'Admin - User Details'}},
    {path: '/admin/pool/:token', component: AdminPool, props: true, meta: {requireSiteAdmin: true, title: 'Admin - Pool Details'}},
    {path: '/:pathMatch(.*)*', component: NotFound, meta: {title: 'Page Not Found'}},
]

// Prerendered pages come with their structured data, which each page adds itself
document.querySelectorAll('script[data-prerendered]').forEach(script => script.remove())

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) {
            return savedPosition
        } else if (to.hash) {
            return {el: to.hash}
        } else {
            return {left: 0, top: 0}
        }
    },
})

// Recover from stale lazy-loaded chunks after a deploy
installChunkReload(router)

router.beforeEach(async (to) => {
    applyPageHead(document, to.meta)

    if (to.meta.requireLogin) {
        try {
            await authService.loadProfile()
        } catch {
            return `/login?target=${encodeURIComponent(to.path)}`
        }

        return true
    }

    if (to.meta.requireSiteAdmin) {
        try {
            await authService.loadProfile()
            const user = await sqmgrClient.getUser()
            if (!user.is_site_admin) {
                return '/'
            }
        } catch {
            return '/'
        }

        return true
    }

    if (to.meta.requireGuestAccount) {
        if (!accessTokenManager.getGuestAccessToken()) {
            return '/'
        }

        return true
    }

    if (to.meta.requirePoolMembership) {
        try {
            await accessTokenManager.getAccessToken(true)
            to.params.initialPool = await sqmgrClient.getPoolByToken(to.params.token)
        } catch {
            return `/pool/${to.params.token}/join?target=${encodeURIComponent(to.path)}`
        }
    }

    return true
})

authService.initAuth0()
    .catch((err) => {
        console.warn('Auth0 init failed:', err)
    })
    .then(() => {
        const app = createApp(App)
        app.use(router)
        app.use(AuthPlugin)
        app.mount('#app')
    })
