<template>
    <div id="notificationBar" v-if="showTooltip && tooltipHTML" class="ui-notification" :class="'ui-notification-' + (tooltipOptions.msgType || 'default')" role="status">
        <img id="notificationBarImg" class="ui-notification-img" v-show="tooltipImageUrl" :src="tooltipImageUrl" alt="">
        <i v-if="tooltipOptions.faIcon" class="ui-notification-icon" :class="tooltipOptions.faIcon"></i>
        <div class="ui-notification-content">
            <span v-html="tooltipHTML"></span>
            <div class="d-block d-md-flex justify-content-between ui-notification-links" v-if="tooltipOptions.actionLinkFn || tooltipOptions.actionLinkFn2 || tooltipOptions.actionLinkUrl">
                <a class="d-block ui-link" v-if="tooltipOptions.actionLinkFn" href="javascript:;" @click="onActionLink">{{actionLink | translate}}</a>
                <a class="d-block ui-link" v-if="tooltipOptions.actionLinkFn2" href="javascript:;" @click="tooltipOptions.actionLinkFn2()">{{tooltipOptions.actionLink2 | translate}}</a>
                <a class="d-block ui-link" v-if="tooltipOptions.actionLinkUrl" :href="tooltipOptions.actionLinkUrl" target="_blank">{{actionLink | translate}}</a>
            </div>
        </div>
        <button type="button" class="ui-notification-close" @click="clearTooltip()" :aria-label="$t('close')" :title="$t('close')"><i class="fas fa-times"></i></button>
    </div>
</template>

<script>
    import { i18nService } from '../../js/service/i18nService';
    import $ from '../../js/externals/jquery';
    import { constants } from '../../js/util/constants';

    let notificationBar = null;
    let _defaultTooltipsOptions = {
        closeOnNavigate: true,
        timeout: 0,
        revertOnClose: false,
        actionLink: '',
        actionLink2: '',
        actionLinkFn: null,
        actionLinkFn2: null,
        imageUrl: null,
        faIcon: null,
        msgType: null,
        translate: false,
        translateParams: []
    };

    export default {
        data() {
            return {
                tooltipHTML: null,
                actionLink: null,
                tooltipImageUrl: null,
                lastTooltipOptions: null,
                lastTooltipHTML: null,
                tooltipTimeoutHandler: null,
                tooltipOptions: _defaultTooltipsOptions,
                currentToolTipID: null,
                showTooltip: false
            }
        },
        methods: {
            setTooltip: function (html, options) {
                let thiz = this;
                if (!thiz.tooltipOptions.revertOnClose) {
                    thiz.lastTooltipHTML = this.tooltipHTML;
                    thiz.lastTooltipOptions = thiz.tooltipOptions;
                }
                thiz.tooltipOptions = Object.assign(JSON.parse(JSON.stringify(_defaultTooltipsOptions)), options);
                clearTimeout(thiz.tooltipTimeoutHandler);
                if (thiz.tooltipOptions.timeout > 0) {
                    thiz.tooltipTimeoutHandler = setTimeout(() => {
                        thiz.clearTooltip();
                    }, thiz.tooltipOptions.timeout);
                }
                switch (thiz.tooltipOptions.msgType) {
                    case 'warn':
                        thiz.tooltipOptions.faIcon = 'fas fa-exclamation-triangle fa-2x';
                        break;
                    case 'info':
                        thiz.tooltipOptions.faIcon = 'fas fa-info-circle fa-2x';
                        break;
                    case 'success':
                        thiz.tooltipOptions.faIcon = 'fas fa-check-circle fa-2x';
                        break;
                }
                this.tooltipHTML = options.translate ? i18nService.t(html, ...thiz.tooltipOptions.translateParams) : html;
                this.tooltipImageUrl = thiz.tooltipOptions.imageUrl;
                this.actionLink = options.translate ? i18nService.t(thiz.tooltipOptions.actionLink) : thiz.tooltipOptions.actionLink;
                this.currentToolTipID = new Date().getTime();
                this.showTooltip = true;
                return {
                    id: this.currentToolTipID,
                    htmlUpdateFn: (id, html) => {
                        if (this.currentToolTipID === id) {
                            this.tooltipHTML = html;
                        }
                    }
                };
            },
            clearTooltip: function (id) {
                if (id && id !== this.currentToolTipID) {
                    return;
                }
                let thiz = this;
                this.showTooltip = false;
                if (thiz.tooltipOptions.revertOnClose && this.tooltipHTML) {
                    thiz.setTooltip(thiz.lastTooltipHTML, thiz.lastTooltipOptions);
                } else {
                    this.tooltipHTML = null;
                    this.actionLink = null;
                    this.tooltipImageUrl = null;
                }
                thiz.lastTooltipOptions = {};
                thiz.lastTooltipHTML = null;
            },
            onActionLink() {
                if (this.tooltipOptions.actionLinkFn) {
                    this.tooltipOptions.actionLinkFn();
                }
            },
            checkClearOnNavigate() {
                if (this.tooltipOptions.closeOnNavigate) {
                    this.clearTooltip();
                }
            }
        },
        mounted() {
            notificationBar = this;
            $(document).on(constants.EVENT_NAVIGATE, this.checkClearOnNavigate);
        },
        beforeDestroy() {
            $(document).off(constants.EVENT_NAVIGATE, this.checkClearOnNavigate);
        }
    }
</script>
