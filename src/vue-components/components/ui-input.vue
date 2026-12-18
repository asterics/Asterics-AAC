<template>
    <input class="ui-input" :value="value" v-on="listeners" />
</template>

<script>
export default {
    props: {
        value: { type: [String, Number], default: null }
    },
    computed: {
        listeners() {
            return {
                ...this.$listeners,
                input: (event) => this.$emit('input', event.target.value),
                blur: (event) => {
                    if (this.value !== null && event.target.value !== String(this.value)) {
                        event.target.value = this.value;
                    }
                    this.$emit('blur', event);
                }
            };
        }
    }
};
</script>
