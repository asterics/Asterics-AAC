<template>
    <div class="container-fluid px-0">
        <nav :class="variant === 'ui' ? 'ui-tabs' : 'nav-tabs-classic'">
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
        // variant "ui": .ui-tabs from ui.css
        props: ["tabLabels", "value", "variant"],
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

<style scoped>
.nav-tabs-classic ul {
    flex-wrap: wrap;
    margin-bottom: 0;
}

.nav-tabs-classic li {
    flex: 1 1 content;
    text-align: center;
    background-color: #eaeaea;
    border-radius: 5px 5px 0 0;
    border: 1px solid #c8c8c8;
    line-height: 2em;
    cursor: pointer;
    white-space: nowrap;
    max-height: 4em;
    padding: 3px 10px 5px 10px;
}

.nav-tabs-classic li a {
    padding-bottom: 3px;
}

.nav-tabs-classic li:hover {
    background-color: lightgray;
}

.nav-tabs-classic li.selected, .nav-tabs-classic li.selected:hover {
    /*text-decoration: underline;
    text-underline-offset: 5px;
    text-decoration-color: #2d7bb4;
    text-decoration-thickness: 4px;*/
    /*background-color: #DBF4FF;*/
    /*background-image: linear-gradient(#DBF4FF, white);*/
    background-color: white;
    border: 3px solid lightblue;
    color: black;
    border-bottom: none;
    font-weight: bold;
}

.nav-tabs-classic li.selected a {
    border-bottom: 4px solid #2d7bb4;
}

.nav-tabs-classic a, .nav-tabs-classic a:focus, .nav-tabs-classic a:hover {
    text-decoration: none;
    color: black;
    outline: none;
}
</style>
