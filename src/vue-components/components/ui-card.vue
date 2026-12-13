<template>
    <div
        class="ui-card d-flex flex-column"
        :class="{ selected: selected, 'ui-card-selectable': selectable }"
        :role="selectable ? 'button' : null"
        :tabindex="selectable ? 0 : null"
        :aria-pressed="selectable ? String(selected) : null"
        @click="select"
        @keydown.enter.self.prevent="select"
        @keydown.space.self.prevent="select"
    >
        <div class="d-flex align-items-center ui-card-header">
            <span v-if="icon" class="ui-card-icon d-inline-flex align-items-center justify-content-center" :class="iconClass" aria-hidden="true">
                <i :class="icon"></i>
                <i v-if="iconBadge" class="ui-card-icon-plus" :class="iconBadge"></i>
            </span>
            <h3 class="ui-card-title">{{ title }}</h3>
        </div>
        <slot></slot>
        <div v-if="$slots.actions" class="d-flex mt-auto" :class="'justify-content-' + actionsAlign">
            <slot name="actions"></slot>
        </div>
    </div>
</template>

<script>
const ICON_VARIANTS = ['neutral', 'primary', 'light'];
const ACTIONS_ALIGN = ['start', 'center', 'end'];

export default {
    props: {
        title: { type: String, required: true },
        icon: { type: String, default: null },
        iconVariant: { type: String, default: 'neutral', validator: (value) => ICON_VARIANTS.includes(value) },
        // second icon drawn small on top of the main icon, e.g. 'fas fa-plus'
        iconBadge: { type: String, default: null },
        actionsAlign: { type: String, default: 'end', validator: (value) => ACTIONS_ALIGN.includes(value) },
        // whole card is clickable and emits "select"
        selectable: { type: Boolean, default: false },
        selected: { type: Boolean, default: false }
    },
    computed: {
        iconClass() {
            return this.iconVariant === 'neutral' ? null : 'ui-card-icon-' + this.iconVariant;
        }
    },
    methods: {
        select() {
            if (this.selectable) {
                this.$emit('select');
            }
        }
    }
};
</script>
