<template>
    <span class="ui-tag" :class="'ui-tag-' + variant">
        <slot></slot>
    </span>
</template>

<script>
const VARIANTS = ['success', 'neutral'];

export default {
    props: {
        variant: { type: String, default: 'neutral', validator: (value) => VARIANTS.includes(value) }
    }
};
</script>
