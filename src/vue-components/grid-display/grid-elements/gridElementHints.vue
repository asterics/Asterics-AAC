<template>
    <div :style="`position: absolute; right: 0; color: ${hintsColor}; top: ${topPx}; bottom: ${bottomPx}; line-height: 1`">
        <i v-if="gridElement.hidden" class="fas fa-eye-slash element-hint"></i>
        <span v-if="hasNavigation" class="element-hint d-inline-block" :style="navIndicatorStyle">
            <span v-if="hasNavIndicatorFill" :style="navIndicatorShapeStyle"></span>
            <span v-if="navIndicatorIconClass" :style="navIndicatorIconBoxStyle"><i :class="navIndicatorIconClass" :style="navIndicatorIconStyle"></i></span>
        </span>
        <span v-if="gridElement.vocabularyLevel && isOnEdit" class="element-hint d-inline-block"
              :style="`outline: 1px solid; padding-left: 0.25em; padding-right: 0.25em; border-radius: 2px; font-weight: ${elementLevelShown ? 'bold' : 'normal'}`">{{ gridElement.vocabularyLevel }}</span>
    </div>
</template>

<script>

import { GridActionNavigate } from '../../../js/model/GridActionNavigate';
import { TextConfig } from '../../../js/model/TextConfig';
import { Router } from '../../../js/router';
import { fontUtil } from '../../../js/util/fontUtil';
import { ColorConfig } from '../../../js/model/ColorConfig';

export default {
    props: ["gridElement", "metadata", "backgroundColor", "containerSize", "innerRadius"],
    data() {
        return {
            isOnEdit: Router.isOnEditPage()
        }
    },
    computed: {
        hasNavigation() {
            return !!this.gridElement.actions.find((a) => a.modelName === GridActionNavigate.getModelName());
        },
        navIndicatorSize() {
            return Math.min(this.containerSize.width, this.containerSize.height) * this.metadata.colorConfig.navigationIndicatorSize / 100;
        },
        navIndicatorStyle() {
            return `width: ${this.navIndicatorSize}px; height: ${this.navIndicatorSize}px; vertical-align: ${this.bottomPx === 0 ? 'bottom' : 'top'}; position: relative;`;
        },
        hasNavIndicatorFill() {
            return this.metadata.colorConfig.navigationIndicatorShape !== ColorConfig.NAV_INDICATOR_SHAPE_NONE;
        },
        navIndicatorShapeStyle() {
            let size = this.navIndicatorSize;
            let atBottom = this.bottomPx === 0;
            let width = size, height = size, clipPath = 'none', borderRadius = '';
            if (this.metadata.colorConfig.navigationIndicatorShape === ColorConfig.NAV_INDICATOR_SHAPE_CORNER) {
                width = height = 2 * size;
                clipPath = atBottom ? 'polygon(100% 0, 100% 100%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%)';
            } else if (this.metadata.colorConfig.navigationIndicatorShape === ColorConfig.NAV_INDICATOR_SHAPE_TAB) {
                width = 2 * size;
                clipPath = atBottom ? 'polygon(50% 0, 100% 0, 100% 100%, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%, 50% 100%)';
            } else if (this.metadata.colorConfig.navigationIndicatorShape === ColorConfig.NAV_INDICATOR_SHAPE_QUARTER_CIRCLE) {
                width = height = Math.SQRT2 * size;
                borderRadius = atBottom ? 'border-top-left-radius: 100%;' : 'border-bottom-left-radius: 100%;';
            }
            return `position: absolute; right: 0; ${atBottom ? 'bottom' : 'top'}: 0; width: ${width}px; height: ${height}px; background-color: ${this.metadata.colorConfig.navigationIndicatorFillColor}; opacity: ${this.metadata.colorConfig.navigationIndicatorFillOpacity / 100}; clip-path: ${clipPath}; ${borderRadius}`;
        },
        navIndicatorIconPadding() {
            return this.navIndicatorSize * this.metadata.colorConfig.navigationIndicatorIconPadding / 100;
        },
        navIndicatorIconClass() {
            return ColorConfig.NAV_INDICATOR_ICONS[this.metadata.colorConfig.navigationIndicatorIcon] || '';
        },
        navIndicatorVisibleColor() {
            if (!this.hasNavIndicatorFill) {
                return this.backgroundColor;
            }
            return fontUtil.mixHexColors(this.backgroundColor, this.metadata.colorConfig.navigationIndicatorFillColor, this.metadata.colorConfig.navigationIndicatorFillOpacity / 100);
        },
        navIndicatorIconStyle() {
            let color = this.metadata.colorConfig.navigationIndicatorAutoIconColor ? fontUtil.getHighContrastColor(this.navIndicatorVisibleColor, "#e8e8e8", "#686868") : this.metadata.colorConfig.navigationIndicatorIconColor;
            return `font-size: ${this.navIndicatorSize - 2 * this.navIndicatorIconPadding}px; color: ${color};`;
        },
        navIndicatorIconBoxStyle() {
            let padding = this.navIndicatorIconPadding;
            let t = padding > 0 ? Math.min(1, Math.max(0, this.innerRadius || 0) * (1 - Math.SQRT1_2) / 2 / padding) : 0;
            let shift = padding * t * t;
            let cornerVertical = this.bottomPx === 0 ? 'bottom' : 'top';
            let innerVertical = this.bottomPx === 0 ? 'top' : 'bottom';
            return `position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box; ` +
                `padding-right: ${padding + shift}px; padding-${cornerVertical}: ${padding + shift}px; padding-left: ${padding - shift}px; padding-${innerVertical}: ${padding - shift}px; ` +
                `display: flex; align-items: center; justify-content: center;`;
        },
        topPx() {
            return this.metadata.textConfig.textPosition === TextConfig.TEXT_POS_BELOW ? 0 : "unset";
        },
        bottomPx() {
            return this.metadata.textConfig.textPosition === TextConfig.TEXT_POS_ABOVE ? 0 : "unset";
        },
        hintsColor() {
            return fontUtil.getHighContrastColor(this.backgroundColor, "#e8e8e8", "#686868");
        },
        elementLevelShown() {
            return !this.gridElement.vocabularyLevel || !this.metadata.vocabularyLevel || this.metadata.vocabularyLevel >= this.gridElement.vocabularyLevel;
        }
    },
    methods: {
    },
    mounted() {
    },
}
</script>

<style scoped>
</style>