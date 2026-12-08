import { Model } from '../externals/objectmodel';
import { constants } from '../util/constants';

class ColorConfig extends Model({
    modelName: String,
    modelVersion: String,
    colorSchemesActivated: [Boolean],
    activeColorScheme: [String],
    additionalColorSchemes: [Array],
    elementBackgroundColor: [String],
    elementBorderColor: [String],
    gridBackgroundColor: [String],
    borderWidth: [Number],
    elementMargin: [Number],
    borderRadius: [Number],
    colorMode: [String],
    navigationIndicatorSize: [Number],
    navigationIndicatorShape: [String],
    navigationIndicatorFillColor: [String],
    navigationIndicatorFillOpacity: [Number],
    navigationIndicatorIcon: [String],
    navigationIndicatorAutoIconColor: [Boolean],
    navigationIndicatorIconColor: [String],
    navigationIndicatorIconPadding: [Number]
}) {
    constructor(properties) {
        super(properties);
    }

    static getModelName() {
        return 'ColorConfig';
    }
}

ColorConfig.COLOR_MODE_BACKGROUND = 'COLOR_MODE_BACKGROUND';
ColorConfig.COLOR_MODE_BORDER = 'COLOR_MODE_BORDER';
ColorConfig.COLOR_MODE_BOTH = 'COLOR_MODE_BOTH';

ColorConfig.BORDER_WIDTH_BORDER_COLORED = 0.45;
ColorConfig.BORDER_WIDTH_BG_COLORED = 0.1;

ColorConfig.NAV_INDICATOR_SHAPE_NONE = 'NAV_INDICATOR_SHAPE_NONE';
ColorConfig.NAV_INDICATOR_SHAPE_SQUARE = 'NAV_INDICATOR_SHAPE_SQUARE';
ColorConfig.NAV_INDICATOR_SHAPE_CORNER = 'NAV_INDICATOR_SHAPE_CORNER';
ColorConfig.NAV_INDICATOR_SHAPE_TAB = 'NAV_INDICATOR_SHAPE_TAB';
ColorConfig.NAV_INDICATOR_SHAPE_QUARTER_CIRCLE = 'NAV_INDICATOR_SHAPE_QUARTER_CIRCLE';
ColorConfig.NAV_INDICATOR_SHAPES = [ColorConfig.NAV_INDICATOR_SHAPE_NONE, ColorConfig.NAV_INDICATOR_SHAPE_SQUARE, ColorConfig.NAV_INDICATOR_SHAPE_CORNER, ColorConfig.NAV_INDICATOR_SHAPE_TAB, ColorConfig.NAV_INDICATOR_SHAPE_QUARTER_CIRCLE];
ColorConfig.NAV_INDICATOR_ICON_NONE = 'NAV_INDICATOR_ICON_NONE';
ColorConfig.NAV_INDICATOR_ICON_STICKY_NOTE = 'NAV_INDICATOR_ICON_STICKY_NOTE';
ColorConfig.NAV_INDICATOR_ICONS = {
    [ColorConfig.NAV_INDICATOR_ICON_NONE]: '',
    [ColorConfig.NAV_INDICATOR_ICON_STICKY_NOTE]: 'fas fa-sticky-note fa-rotate-180 fa-flip-vertical',
    NAV_INDICATOR_ICON_ARROW_RIGHT: 'fas fa-arrow-right',
    NAV_INDICATOR_ICON_FOLDER: 'fas fa-folder',
    NAV_INDICATOR_ICON_FOLDER_OPEN: 'fas fa-folder-open',
    NAV_INDICATOR_ICON_SIGN_OUT: 'fas fa-sign-out-alt',
    NAV_INDICATOR_ICON_SQUARE: 'fas fa-square',
    NAV_INDICATOR_ICON_CIRCLE: 'fas fa-circle',
    NAV_INDICATOR_ICON_GRID: 'fas fa-th',
    NAV_INDICATOR_ICON_LARGE_GRID: 'fas fa-th-large'
};
ColorConfig.DEFAULT_NAV_INDICATOR_FILL_COLOR = '#646464';
ColorConfig.DEFAULT_NAV_INDICATOR_ICON_COLOR = constants.COLORS.WHITE;

ColorConfig.defaults({
    modelName: ColorConfig.getModelName(),
    modelVersion: constants.MODEL_VERSION,
    colorSchemesActivated: true,
    activeColorScheme: constants.DEFAULT_COLOR_SCHEMES[0].name,
    additionalColorSchemes: [],
    elementBackgroundColor: constants.DEFAULT_ELEMENT_BACKGROUND_COLOR,
    elementBorderColor: constants.DEFAULT_ELEMENT_BORDER_COLOR,
    gridBackgroundColor: constants.DEFAULT_GRID_BACKGROUND_COLOR,
    borderWidth: ColorConfig.BORDER_WIDTH_BG_COLORED,
    elementMargin: 0.15,
    borderRadius: 0.4,
    colorMode: ColorConfig.COLOR_MODE_BACKGROUND,
    navigationIndicatorSize: 20,
    navigationIndicatorShape: ColorConfig.NAV_INDICATOR_SHAPE_NONE,
    navigationIndicatorFillColor: ColorConfig.DEFAULT_NAV_INDICATOR_FILL_COLOR,
    navigationIndicatorFillOpacity: 20,
    navigationIndicatorIcon: ColorConfig.NAV_INDICATOR_ICON_STICKY_NOTE,
    navigationIndicatorAutoIconColor: true,
    navigationIndicatorIconColor: ColorConfig.DEFAULT_NAV_INDICATOR_ICON_COLOR,
    navigationIndicatorIconPadding: 10
});

export { ColorConfig };
