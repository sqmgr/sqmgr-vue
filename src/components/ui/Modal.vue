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
    <div v-if="components.length > 0">
        <div v-for="(component, index) in components" :key="component.id" class="modal-container"
             :inert="index < components.length - 1">
            <div class="cover" @click.prevent="close"></div>
            <transition appear name="modal">
                <div class="modal" role="dialog" aria-modal="true" :aria-labelledby="`modal-title-${component.id}`"
                     tabindex="-1" @keydown.tab="trapFocus">
                    <h2 :id="`modal-title-${component.id}`" :class="{ error: component.header === 'Error' }">
                        {{ component.header }}
                    </h2>

                    <button type="button" class="close" aria-label="Close" @click="close">
                        <i class="fas fa-times"></i>
                    </button>
                    <div class="content">
                        <component :is="component.component" v-bind="component.props"
                                   v-on="component.on"></component>
                    </div>
                </div>
            </transition>
        </div>
    </div>
</template>

<script>
import {markRaw} from 'vue'
import ModalController from '@/controllers/ModalController'
import {MODAL_SHOW, MODAL_ABORT, MODAL_HIDE, MODAL_HIDE_ALL} from '@/constants/events'

const FOCUSABLE = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex="0"]'

let nextId = 1

export default {
    name: "Modal",
    data() {
        return {
            components: [],
        }
    },
    watch: {
        'components.length'(count) {
            // The page behind stays where it is
            document.documentElement.classList.toggle('has-modal', count > 0)
        },
    },
    mounted() {
        ModalController.bus.on(MODAL_SHOW, ([header, component, props = {}, on = {}]) => {
            this.components.push({
                id: nextId++,
                header,
                component: markRaw(component),
                props,
                on,
                returnFocusTo: markRaw({element: document.activeElement}),
            })
            this.$nextTick(this.focusIn)
        })

        ModalController.bus.on(MODAL_ABORT, () => this.closeTop('modal-aborted'))

        ModalController.bus.on(MODAL_HIDE, () => this.closeTop('modal-closed'))

        ModalController.bus.on(MODAL_HIDE_ALL, () => {
            while (this.components.length > 0) {
                this.closeTop('modal-closed')
            }
        })

        window.addEventListener('keyup', e => {
            if (this.components.length > 0 && e.key === 'Escape') {
                this.closeTop('modal-aborted')
            }
        })
    },
    methods: {
        close() {
            ModalController.abort()
        },
        closeTop(event) {
            const closed = this.components.pop()
            if (!closed) return

            if (typeof closed.on[event] === 'function') {
                closed.on[event]()
            }

            this.$nextTick(() => {
                // Unless another dialog opened in its place
                const {element} = closed.returnFocusTo
                if (this.components.length === 0 || this.topModal()?.contains(element)) {
                    element?.focus?.({preventScroll: true})
                }
            })
        },
        topModal() {
            return [...this.$el.querySelectorAll?.('.modal') || []].at(-1)
        },
        focusIn() {
            const modal = this.topModal()
            // What's in the dialog may have picked a field already
            if (modal && !modal.contains(document.activeElement)) {
                modal.focus({preventScroll: true})
            }
        },
        // Tabbing past the last control goes back to the first, not to the page behind
        trapFocus(event) {
            const modal = event.currentTarget
            const controls = [...modal.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null)
            if (controls.length === 0) return

            const first = controls[0]
            const last = controls.at(-1)
            if (event.shiftKey && (document.activeElement === first || document.activeElement === modal)) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        },
    },
}
</script>

<style scoped lang="scss">
    @use "sass:color";
    @use '../../variables.scss' as *;

    div.modal-enter-active {
        animation: modal 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    div.modal-leave-active {
        animation: modal 0.15s ease-in reverse;
    }

    @keyframes modal {
        0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.9);
        }
        100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
    }

    div.cover {
        background-color: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 100;
    }

    div.modal {
        z-index: 100;
        background-color: $surface-elevated;
        border: none;
        border-radius: $radius-2xl;
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05);
        min-width: 90vw;
        overflow: hidden;

        @media (min-width: 600px) {
            min-width: 400px;
            max-width: 90vw;
        }

        h2 {
            background: linear-gradient(180deg, $page-background 0%, $surface-sunken 100%);
            font-size: $text-lg;
            border-bottom: 1px solid $light-gray;
            line-height: 52px;
            padding: 0 64px 0 24px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            margin-bottom: 0;
            letter-spacing: -0.01em;

            &.error {
                background: linear-gradient(180deg, $red 0%, color.adjust($red, $lightness: -8%) 100%);
                border-bottom-color: color.adjust($red, $lightness: -12%);
                color: #fff;
            }
        }

        &:focus { outline: none; }

        button.close {
            @include icon-btn;
            position: absolute;
            top: 6px;
            right: $space-3;
            width: 40px;
            height: 40px;
            background: none;
            color: $dark-gray;
            font-size: $text-xl;
        }

        div.content {
            overflow: auto;
            padding: 24px 24px 0;
            max-width: 95vw;
            max-height: calc(80vh - 52px);

            & > *:last-child {
                margin-bottom: 24px;
            }
        }
    }
</style>