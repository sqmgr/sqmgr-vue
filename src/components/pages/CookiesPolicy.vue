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
    <section class="cookies-policy">
        <h1>Cookies Policy</h1>

        <p>Last updated: December 31, 2026</p>

        <p>SqMGR ("us", "we", or "our") uses cookies on the https://sqmgr.com website (the "Service"). We
            only use analytics cookies if you allow them.</p>

        <p>Our Cookies Policy explains what cookies are, how we use cookies, how third-parties we may partner with may
            use cookies on the Service, your choices regarding cookies and further information about cookies.</p>

        <h2>What are cookies</h2>

        <p>Cookies are small pieces of text sent to your web browser by a website you visit. A cookie file is stored in
            your web browser and allows the Service or a third-party to recognize you and make your next visit easier
            and the Service more useful to you.</p>

        <p>Cookies can be "persistent" or "session" cookies. Persistent cookies remain on your personal computer or
            mobile device when you go offline, while session cookies are deleted as soon as you close your web
            browser.</p>

        <h2>How SqMGR uses cookies</h2>

        <p>When you use and access the Service, we may place a number of cookies files in your web browser.</p>

        <p>We use cookies for the following purposes:</p>

        <ul>
            <li>
                <p>To enable certain functions of the Service</p>
            </li>
            <li>
                <p>To provide analytics</p>
            </li>
            <li>
                <p>To store your preferences</p>
            </li>
        </ul>

        <p>We use both session and persistent cookies on the Service and we use different types of cookies to run the
            Service:</p>

        <ul>
            <li>
                <p>Essential cookies. We may use cookies to remember information that changes the way the Service
                    behaves or looks, such as the name you last used to claim a square. Some of this is kept in your
                    browser's storage instead of a cookie.</p>
            </li>
            <li>
                <p>Accounts-related cookies. We may use accounts-related cookies to authenticate users and prevent
                    fraudulent use of user accounts. We may use these cookies to remember information that changes the
                    way the Service behaves or looks, such as the "remember me" functionality.</p>
            </li>
            <li>
                <p>Analytics cookies. If you allow them, we use analytics cookies to see how the Service is used so that
                    we can make improvements.</p>
            </li>
        </ul>

        <h2>Third-party cookies</h2>

        <p>In addition to our own cookies, Auth0 uses cookies to sign you in. If you allow it, Google Analytics uses
            cookies to report how the Service is used. We do not show advertisements.</p>

        <h2 id="your-choice">What are your choices regarding cookies</h2>

        <p>You can allow or decline analytics cookies. Either way, you can use everything on the Service.</p>

        <p><button type="button" class="secondary" @click="choice.forget()">Change Your Choice</button></p>

        <p>If you'd like to delete cookies or instruct your web browser to delete or refuse cookies, please visit the
            help pages of your web browser.</p>

        <p>Please note, however, that if you delete cookies or refuse to accept them, you might not be able to use all
            of the features we offer, you may not be able to store your preferences, and some of our pages might not
            display properly.</p>

        <ul>
            <li>
                <p>For the Chrome web browser, please visit this page from Google: <a
                        href="https://support.google.com/accounts/answer/32050">https://support.google.com/accounts/answer/32050</a>
                </p>
            </li>
            <li>
                <p>For the Internet Explorer web browser, please visit this page from Microsoft: <a
                        href="http://support.microsoft.com/kb/278835">http://support.microsoft.com/kb/278835</a></p>
            </li>
            <li>
                <p>For the Firefox web browser, please visit this page from Mozilla: <a
                        href="https://support.mozilla.org/en-US/kb/delete-cookies-remove-info-websites-stored">https://support.mozilla.org/en-US/kb/delete-cookies-remove-info-websites-stored</a>
                </p>
            </li>
            <li>
                <p>For the Safari web browser, please visit this page from Apple: <a
                        href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac">https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac</a>
                </p>
            </li>
            <li>
                <p>For any other web browser, please visit your web browser's official web pages.</p>
            </li>
        </ul>

        <h2>Where can you find more information about cookies</h2>

        <p>You can learn more about cookies and the following third-party websites:</p>

        <ul>
            <li>
                <p>AllAboutCookies: <a href="http://www.allaboutcookies.org/">http://www.allaboutcookies.org/</a></p>
            </li>
            <li>
                <p>Network Advertising Initiative: <a href="http://www.networkadvertising.org/">http://www.networkadvertising.org/</a>
                </p>
            </li>
        </ul>
    </section>
</template>

<script>
    import cookieChoice from "@/models/cookieChoice"

    export default {
        name: "CookiesPolicy",
        data() {
            return {choice: cookieChoice}
        },
    }
</script>

<style scoped>

</style>