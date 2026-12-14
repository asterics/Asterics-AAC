<template>
    <span class="ui-tag" :class="['ui-tag-' + variant, { 'ui-tag-has-icon': icon }]">
        <i v-if="icon" class="ui-tag-icon" :class="icon" aria-hidden="true"></i>
        <slot></slot>
    </span>
</template>

<script>
const VARIANTS = ['success', 'neutral', 'danger'];

export default {
    props: {
        variant: { type: String, default: 'neutral', validator: (value) => VARIANTS.includes(value) },
        icon: { type: String, default: null }
    }
};
</script>
