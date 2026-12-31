<template>
    <button :type="type" class="ui-btn" :class="classes" v-on="$listeners">
        <slot></slot>
    </button>
</template>

<script>
const VARIANTS = ['primary', 'secondary', 'danger'];

export default {
    props: {
        variant: { type: String, default: 'primary', validator: (value) => VARIANTS.includes(value) },
        small: { type: Boolean, default: false },
        iconOnly: { type: Boolean, default: false },
        type: { type: String, default: 'button' }
    },
    computed: {
        classes() {
            return {
                ['ui-btn-' + this.variant]: true,
                'ui-btn-sm': this.small,
                'ui-btn-icon': this.iconOnly
            };
        }
    }
};
</script>
