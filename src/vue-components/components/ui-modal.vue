<template>
    <div class="ui-modal-backdrop" @mousedown.self="close">
        <div class="ui-modal" role="dialog" aria-modal="true" :aria-labelledby="titleId" @keydown.esc.stop="close">
            <div class="ui-modal-header">
                <span v-if="icon" class="ui-modal-icon" :class="{ 'ui-modal-icon-danger': danger }" aria-hidden="true">
                    <i :class="icon"></i>
                </span>
                <h2 class="ui-modal-title" :id="titleId">{{ title }}</h2>
                <button type="button" class="ui-modal-close" :aria-label="$t('close')" :title="$t('close')" @click="close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div v-if="$slots.sticky" class="ui-modal-sticky">
                <slot name="sticky"></slot>
            </div>
            <div class="ui-modal-body">
                <slot></slot>
            </div>
            <div class="ui-modal-footer" v-if="$slots.footer">
                <slot name="footer"></slot>
            </div>
        </div>
    </div>
</template>

<script>
let idCounter = 0;

export default {
    props: {
        title: { type: String, required: true },
        icon: { type: String, default: null },
        danger: { type: Boolean, default: false }
    },
    data() {
        return {
            titleId: 'ui-modal-title-' + ++idCounter,
            lastFocused: null
        };
    },
    methods: {
        close() {
            this.$emit('close');
        }
    },
    mounted() {
        this.lastFocused = document.activeElement;
        // focus the first input, otherwise "cancel"
        let first = this.$el.querySelector('.ui-modal-body input, .ui-modal-footer button:not([disabled])');
        if (first) {
            first.focus();
        }
    },
    beforeDestroy() {
        if (this.lastFocused && this.lastFocused.focus) {
            this.lastFocused.focus();
        }
    }
};
</script>
