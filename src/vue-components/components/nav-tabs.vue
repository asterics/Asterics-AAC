<template>
    <div class="container-fluid px-0">
        <nav class="ui-tabs">
            <ul class="d-flex" role="tablist">
                <li v-for="tab in tabLabels" @click="selectTab(tab)" :class="tab === currentValue ? 'selected' : ''">
                    <a role="tab" :aria-selected="tab === currentValue" href="javascript:;" @click="selectTab(tab)">{{ tab | translate }}</a>
                </li>
            </ul>
        </nav>
    </div>
</template>

<script>
    export default {
        props: ["tabLabels", "value"],
        data() {
            return {
                currentValue: this.value
            }
        },
        watch: {
            value: function (newVal, oldVal) {
                this.currentValue = newVal;
            },
            tabLabels: function (newVal, oldVal) {
                if (newVal.length === 1) {
                    this.selectTab(newVal[0]);
                }
            },
        },
        methods: {
            selectTab(tab) {
                this.currentValue = tab;
                this.$emit('input', tab)
            }
        },
        mounted() {
        },
    }
</script>
