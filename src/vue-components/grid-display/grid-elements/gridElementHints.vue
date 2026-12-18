<template>
    <div style="position: absolute; left: 0; right: 0; top: 0; bottom: 0; pointer-events: none;">
        <div :style="`position: absolute; right: 0; color: ${hintsColor}; top: ${topPx}; bottom: ${bottomPx}; line-height: 1`">
            <span v-if="showNavIndicator" class="element-hint d-inline-block" :style="navIndicatorStyle">
                <span v-if="hasNavIndicatorFill" :style="navIndicatorShapeStyle"></span>
                <span v-if="navIndicatorIconClass" :style="navIndicatorIconBoxStyle"><i :class="navIndicatorIconClass"></i></span>
            </span>
        </div>
        <div :style="`position: absolute; left: 0; color: ${hintsColor}; top: ${topPx}; bottom: ${bottomPx}; line-height: 1`">
            <i v-if="gridElement.hidden" class="fas fa-eye-slash element-hint"></i>
            <span v-if="gridElement.vocabularyLevel && isOnEdit" class="element-hint d-inline-block"
                  :style="`outline: 1px solid; padding-left: 0.25em; padding-right: 0.25em; border-radius: 2px; font-weight: ${elementLevelShown ? 'bold' : 'normal'}`">{{ gridElement.vocabularyLevel }}</span>
        </div>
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
        showNavIndicator() {
            let navAction = this.gridElement.actions.find((a) => a.modelName === GridActionNavigate.getModelName());
            if (!navAction) {
                return false;
            }
            if (this.isOnEdit) {
                return true;
            }
            return !navAction.hideNavIndicator && !(this.metadata.colorConfig.navigationIndicatorHideNonGridNav && navAction.navType !== GridActionNavigate.NAV_TYPES.TO_GRID);
        },
        navIndicatorSize() {
            return (Math.min(this.containerSize.width, this.containerSize.height) + 2 * fontUtil.pctToPx(this.metadata.colorConfig.borderWidth)) * this.metadata.colorConfig.navigationIndicatorSize / 100;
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
            return `position: absolute; right: -1px; ${atBottom ? 'bottom' : 'top'}: -1px; width: ${width + 1}px; height: ${height + 1}px; background-color: ${this.metadata.colorConfig.navigationIndicatorFillColor}; opacity: ${this.metadata.colorConfig.navigationIndicatorFillOpacity / 100}; clip-path: ${clipPath}; ${borderRadius}`;
        },
        navIndicatorIconClass() {
            return ColorConfig.NAV_INDICATOR_ICONS[this.metadata.colorConfig.navigationIndicatorIcon] || '';
        },
        navIndicatorIconBoxStyle() {
            let spacing = this.metadata.colorConfig.navigationIndicatorIconPadding / 100;
            let paddingWithoutCurve = this.navIndicatorSize * spacing / (1 + 2 * spacing);
            let curveInset = Math.max(0, (this.innerRadius || 0) * (1 - Math.SQRT1_2) - 0.5 * paddingWithoutCurve);
            let iconSize = Math.max(0, this.navIndicatorSize - curveInset) / (1 + 2 * spacing);
            let padding = iconSize * spacing;
            let cornerPadding = Math.max(padding, this.navIndicatorSize - iconSize - padding);
            let cornerVertical = this.bottomPx === 0 ? 'bottom' : 'top';
            let innerVertical = this.bottomPx === 0 ? 'top' : 'bottom';
            return `position: absolute; top: 0; left: 0; width: 100%; height: 100%; box-sizing: border-box; ` +
                `padding-right: ${cornerPadding}px; padding-${cornerVertical}: ${cornerPadding}px; padding-left: ${padding}px; padding-${innerVertical}: ${padding}px; ` +
                `display: flex; align-items: center; justify-content: center; font-size: ${iconSize}px; color: ${this.metadata.colorConfig.navigationIndicatorIconColor};`;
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
