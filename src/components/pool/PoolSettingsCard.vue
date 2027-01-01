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
    <div class="card pool-settings-card">
        <div class="card-header">
            <h3>{{ section === 'players' ? 'Players' : 'Pool settings' }}</h3>
        </div>

        <div v-if="section === 'players'" class="settings-list">
            <div class="setting-item">
                <label>Claimed Squares</label>
                <div class="setting-value">
                    <div class="progress-info">
                        <span class="progress-text">{{ claimed }} of {{ total }}</span>
                        <div class="progress-bar">
                            <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="setting-item">
                <label>Invite Link</label>
                <div class="setting-value invite-link">
                    <template v-if="inviteLink">
                        <button type="button" class="sm" @click="copyInviteLink">
                            <i class="fas fa-copy"></i> Copy Link
                        </button>
                        <button type="button" class="sm secondary" @click="$emit('invite')">
                            <i class="fas fa-share-alt"></i> Share
                        </button>
                    </template>
                </div>
            </div>

            <div v-if="memberEmails" class="setting-item">
                <label>Member Emails</label>
                <div class="setting-value member-emails">
                    <div class="member-emails-actions">
                        <button type="button" class="sm secondary" :disabled="!memberEmails.emails.length"
                                @click="copyMemberEmails">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                        <button type="button" class="sm secondary" :disabled="!memberEmails.emails.length"
                                @click="downloadMemberEmails">
                            <i class="fas fa-download"></i> Download
                        </button>
                    </div>
                    <span class="member-emails-summary">{{ memberEmailsSummary }}</span>
                </div>
            </div>
        </div>

        <div v-else class="settings-list">
            <div class="setting-item">
                <label>Squares</label>
                <div class="setting-value squares-state">
                    <span>{{ lockedText }}</span>
                    <button v-if="isLocked" type="button" class="sm secondary" @click="unlock">
                        <i class="fas fa-lock-open"></i> Open again
                    </button>
                    <button v-else type="button" class="sm secondary" @click="lock">
                        <i class="fas fa-lock"></i> Lock
                    </button>
                </div>
            </div>

            <div class="setting-item">
                <label>Name</label>
                <div class="setting-value">
                    <form v-if="editPoolName" class="inline-edit" @submit.prevent="poolNameUpdate">
                        <input class="pool-name" ref="poolName" type="text" v-model="localPoolName"
                               @keydown="poolNameKeyDown" aria-label="Pool name"
                               placeholder="Squares Pool Name"/>
                        <div class="inline-edit-actions">
                            <button type="button" class="icon-btn secondary" aria-label="Cancel"
                                    @click.prevent="undoEditPoolName">
                                <i class="fas fa-times"></i>
                            </button>
                            <button type="submit" class="icon-btn" aria-label="Save">
                                <i class="fas fa-check"></i>
                            </button>
                        </div>
                    </form>
                    <template v-else>
                        <span class="pool-name-display">{{ pool.name }}</span>
                        <button type="button" class="edit-link" aria-label="Change the name"
                                @click.prevent="editPoolName=true">
                            <i class="fas fa-edit"></i>
                        </button>
                    </template>
                </div>
            </div>

            <div class="setting-item">
                <label>Numbers</label>
                <div class="setting-value">
                    <span>{{ rotationLabel(pool.numberSetConfig) }}</span>
                    <button v-if="pool.canChangeNumberSetConfig" type="button" class="edit-link"
                            aria-label="Change the number rotation" @click.prevent="openChangeNumberSetConfig">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </div>

            <div class="setting-item">
                <label>Join Password</label>
                <div class="setting-value">
                    <button type="button" class="sm secondary" @click="changeJoinPassword">
                        <i class="fas fa-key"></i> Change
                    </button>
                </div>
            </div>

            <div class="setting-item">
                <label>Password Required?</label>
                <div class="setting-value">
                    <div class="radio-group">
                        <label class="radio-label">
                            <input type="radio" v-model="localPasswordRequired" :value="true"> Yes
                        </label>
                        <label class="radio-label">
                            <input type="radio" v-model="localPasswordRequired" :value="false"> No
                        </label>
                    </div>
                </div>
            </div>

            <div class="setting-item">
                <label>Password Required if Locked?</label>
                <div class="setting-value">
                    <div class="radio-group">
                        <label class="radio-label" :class="{ disabled: !localPasswordRequired }">
                            <input type="radio" v-model="localOpenAccessOnLock" :value="false"
                                   :disabled="!localPasswordRequired"> Yes
                        </label>
                        <label class="radio-label" :class="{ disabled: !localPasswordRequired }">
                            <input type="radio" v-model="localOpenAccessOnLock" :value="true"
                                   :disabled="!localPasswordRequired"> No
                        </label>
                    </div>
                </div>
            </div>

            <div class="setting-item">
                <label>Created</label>
                <div class="setting-value">
                    <span class="date-text">{{ formatDateTime(pool.created) }}</span>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import sqmgrClient from "@/models/sqmgrClient"
import ModalController from "@/controllers/ModalController"
import toClipboard from "@/utils/toClipboard"
import downloadCSV from "@/utils/downloadCSV"
import ManageMembership from "@/components/pool/ManageMembership"
import ChangeNumberSetConfig from "@/components/grid/ChangeNumberSetConfig"
import {lockSquares, unlockSquares} from "@/controllers/lockController"
import {formatDateTime, isDateSet} from "@/utils/dates"
import {rotationLabel} from "@/utils/gridLabels"

/** The organizer's settings for a pool, one section at a time */
export default {
    name: "PoolSettingsCard",
    props: {
        pool: {
            type: Object,
            required: true,
        },
        token: {
            type: String,
            required: true,
        },
        section: {
            type: String, // 'players' or 'settings'
            required: true,
        },
        squares: {
            type: Object,
            default: null,
        },
        // Loaded up front, like the invite link, because copying to the clipboard
        // must happen synchronously within the click, not after a network request.
        memberEmails: {
            type: Object,
            default: null,
        },
        inviteLink: {
            type: String,
            default: null,
        },
    },
    emits: ['update:pool', 'copied', 'invite', 'password-changed'],
    data() {
        return {
            editPoolName: false,
            origPoolName: null,
            localPoolName: this.pool.name,
            localPasswordRequired: this.pool.passwordRequired,
            localOpenAccessOnLock: this.pool.openAccessOnLock,
        }
    },
    computed: {
        isLocked() {
            return isDateSet(this.pool.locks) && new Date(this.pool.locks) < new Date()
        },
        lockedText() {
            return this.isLocked ? `Locked on ${formatDateTime(this.pool.locks)}` : 'Open to claim'
        },
        claimed() {
            const total = this.squares ? Object.values(this.squares).filter(s => s.state !== 'unclaimed').length : 0
            if (this.pool.gridType === 'roll100') return total / 2
            return total
        },
        total() {
            const total = this.squares ? Object.values(this.squares).length : 0
            if (this.pool.gridType === 'roll100') return total / 2
            return total
        },
        progressPercent() {
            if (this.total === 0) return 0
            return Math.round((this.claimed / this.total) * 100)
        },
        memberEmailsSummary() {
            const count = this.memberEmails.emails.length
            let summary = `${count} ${count === 1 ? 'email' : 'emails'}`
            const missing = this.memberEmails.missing
            if (missing > 0) {
                summary += ` · ${missing} ${missing === 1 ? 'member has' : 'members have'} no email (e.g. guests)`
            }
            return summary
        },
    },
    watch: {
        editPoolName(newVal) {
            if (newVal) {
                this.origPoolName = this.localPoolName
                this.$nextTick()
                    .then(() => this.$refs.poolName.select())
            }
        },
        localPasswordRequired(newVal) {
            // The invite link depends on this
            sqmgrClient.setPasswordRequiredForPool(this.token, newVal)
                .then(pool => this.$emit('update:pool', pool))
                .catch(err => ModalController.showError(err))
        },
        localOpenAccessOnLock(newVal) {
            sqmgrClient.setOpenAccessOnLockForPool(this.token, newVal)
                .then(pool => this.$emit('update:pool', pool))
                .catch(err => ModalController.showError(err))
        },
    },
    methods: {
        copyMemberEmails(event) {
            toClipboard(this.memberEmails.emails.join(', '))
            this.$emit('copied', event)
        },
        downloadMemberEmails() {
            const slug = this.pool.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'pool'
            downloadCSV(`${slug}-member-emails.csv`, [['email'], ...this.memberEmails.emails.map(email => [email])])
        },
        undoEditPoolName() {
            this.localPoolName = this.origPoolName
            this.editPoolName = false
        },
        poolNameUpdate() {
            if (this.localPoolName === '') {
                this.undoEditPoolName()
                return
            }

            sqmgrClient.renamePool(this.token, this.localPoolName)
                .then(() => {
                    this.$emit('update:pool', {...this.pool, name: this.localPoolName})
                    this.editPoolName = false
                })
                .catch(err => ModalController.showError(err))
        },
        poolNameKeyDown(event) {
            if (event.key === 'Escape') {
                this.undoEditPoolName()
            }
        },
        copyInviteLink(event) {
            toClipboard(this.inviteLink)
            sqmgrClient.trackEvent(this.token, 'invited', 'copy')
            this.$emit('copied', event)
        },
        changeJoinPassword() {
            ModalController.show('Manage Membership', ManageMembership, {
                    pool: this.pool,
                },
                {
                    updated: () => this.$emit('password-changed'),
                })
        },
        openChangeNumberSetConfig() {
            ModalController.show('Change Number Rotation', ChangeNumberSetConfig, {
                    pool: this.pool,
                },
                {
                    updated: (pool) => {
                        this.$emit('update:pool', pool)
                    },
                })
        },
        formatDateTime,
        rotationLabel,
        lock() {
            lockSquares(this.token, this.squares, pool => this.$emit('update:pool', pool))
        },
        unlock() {
            unlockSquares(this.token, pool => this.$emit('update:pool', pool))
        },
    },
}
</script>

<style scoped lang="scss">
@use '../../variables.scss' as *;

.card {
    @include card-base($radius-xl);
    overflow:      hidden;
    margin-bottom: $space-5;
}

.card-header {
    @include card-header;
    h3 {
        margin:    0;
        font-size: $text-lg;
    }
}

// Settings List
.settings-list {
    padding: $space-2 0;
}

.setting-item {
    display:     flex;
    align-items: flex-start;
    padding:     $space-3 $space-5;
    gap:         $space-4;
    transition:  background-color var(--transition-fast);

    &:hover {
        background-color: $page-background;
    }

    & > label {
        flex:        0 0 140px;
        font-size:   $text-sm;
        color:       $text-secondary;
        padding-top: $space-1;
    }

    .setting-value {
        flex:        1;
        display:     flex;
        align-items: center;
        gap:         $space-2;
        min-height:  32px;

        &.invite-link,
        &.squares-state { flex-wrap: wrap; }

        &.member-emails {
            flex-direction: column;
            align-items:    flex-start;
            gap:            $space-1;

            .member-emails-actions {
                display:   flex;
                flex-wrap: wrap;
                gap:       $space-2;
            }

            .member-emails-summary {
                font-size: $text-sm;
                color:     $text-secondary;
            }
        }
    }
}

.pool-name-display {
    font-weight: 500;
}

.edit-link {
    background: transparent;
    border:     none;
    box-shadow: none;
    color:      $text-secondary;
    padding:    $space-1;
    min-height: auto;
    cursor:     pointer;

    &:hover {
        color:      $primary-dark;
        background: transparent;
        transform:  none;
        box-shadow: none;
    }
}

// Progress Bar
.progress-info {
    width:     100%;
    max-width: 200px;
}

.progress-text {
    font-size:     $text-sm;
    font-weight:   500;
    display:       block;
    margin-bottom: $space-1;
}

.progress-bar { @include progress-bar; }

// Radio Group
.radio-group {
    display: flex;
    gap:     $space-4;
}

.radio-label {
    display:     inline-flex;
    align-items: center;
    gap:         $space-2;
    font-size:   $text-sm;
    cursor:      pointer;

    &.disabled {
        opacity: 0.5;
        cursor:  not-allowed;
    }

    input[type="radio"] {
        margin: 0;
    }
}

.date-text {
    font-size: $text-sm;
    color:     $text-secondary;
}

// Inline Edit
.inline-edit {
    display:     flex;
    flex-wrap:   wrap;
    align-items: center;
    gap:         $space-2;
    width:       100%;

    input.pool-name {
        flex:          1 0 100%;
        padding:       $space-2 $space-3;
        border:        1px solid $border-color;
        border-radius: $radius-md;
        font-size:     $text-base;

        &:focus {
            outline:      none;
            border-color: $primary;
            box-shadow:   0 0 0 3px rgba($primary, 0.1);
        }
    }
}

.inline-edit-actions {
    display: flex;
    gap:     $space-1;
}

// Icon Buttons (inline edit actions)
.icon-btn {
    @include icon-btn;

    &.secondary {
        border-color: $light-gray;
    }
}

@media print {
    .pool-settings-card { display: none; }
}
</style>
