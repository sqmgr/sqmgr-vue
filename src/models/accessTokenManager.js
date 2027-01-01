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

import authService from "@/models/authService";
import sqmgrClient from "@/models/sqmgrClient";

const storageKey = 'guestAccessToken'

class accessTokenManager {
    async getAccessToken(createGuestToken) {
        try {
            return await authService.getTokenSilently()
        } catch {
            // no-op
        }

        const accessToken = this.getGuestAccessToken()
        if (!accessToken) {
            if (!createGuestToken) {
                throw new Error('access token not found')
            }

            return this.createGuestAccessToken()
        }

        return accessToken
    }

    createGuestAccessToken() {
       return new Promise((resolve, reject) => {
           sqmgrClient.createGuestUser()
               .then(data => {
                   localStorage.setItem(storageKey, JSON.stringify(data))
                   resolve(data.jwt)
               }, reject)
       })
    }

    getGuestAccessToken() {
        try {
            const data = JSON.parse(localStorage.getItem(storageKey) || sessionStorage.getItem(storageKey))
            if (data.expiresAt * 1000 > Date.now()) {
                return data.jwt
            }
        } catch {
            // no-op
        }

        return;
    }

    deleteGuestAccessToken() {
        localStorage.removeItem(storageKey)
        sessionStorage.removeItem(storageKey)
    }
}

// Guests used to be forgotten when they closed the tab. Keep the ones from before that changed.
try {
    const earlier = sessionStorage.getItem(storageKey)
    if (earlier && !localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, earlier)
    }
    sessionStorage.removeItem(storageKey)
} catch {
    // storage is turned off
}

export default new accessTokenManager()
