<template>
    <label class="ui-checkbox-wrapper">
        <input
            type="checkbox"
            class="ui-checkbox-input"
            :checked="isChecked"
            :value="val"
            @change="onChange"
        />
        <span class="ui-checkbox-label"><slot></slot></span>
    </label>
</template>

<script>
export default {
    name: 'ui-checkbox',
    model: {
        prop: 'modelValue',
        event: 'change'
    },
    props: {
        modelValue: { default: false },
        val: { default: null }
    },
    computed: {
        isChecked() {
            if (Array.isArray(this.modelValue)) {
                return this.modelValue.includes(this.val);
            }
            return !!this.modelValue;
        }
    },
    methods: {
        onChange(event) {
            if (Array.isArray(this.modelValue)) {
                let updated = [...this.modelValue];
                if (event.target.checked) {
                    if (!updated.includes(this.val)) {
                        updated.push(this.val);
                    }
                } else {
                    updated = updated.filter((v) => v !== this.val);
                }
                this.$emit('change', updated);
            } else {
                this.$emit('change', event.target.checked);
            }
        }
    }
};
</script>

<style>
.ui-checkbox-wrapper {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    cursor: pointer;
    font-weight: normal;
}

.ui-checkbox-input {
    flex-shrink: 0;
    width: 1.6rem;
    height: 1.6rem;
    margin: 0;
    accent-color: #337ab7;
    cursor: pointer;
}

.ui-checkbox-input:focus {
    outline: none;
    box-shadow: none;
}

.ui-checkbox-input:focus-visible {
    outline: 2px solid #337ab7;
    outline-offset: 2px;
}
</style>
