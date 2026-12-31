<template>
    <div :style="cssProps" :class="'grid-parent ' + myId">
        <div v-if="backgroundLines">
            <div class="grid-bg-lines" :style="`margin-left: ${getRasterX()}px; margin-right: 1px; background-size: ${getRasterX()}px ${getRasterX()}px; background-image: linear-gradient(to right, grey 1px, transparent 1px)`"/>
            <div class="grid-bg-lines" :style="`margin-top: ${getRasterY()}px; margin-bottom: 1px; background-size: ${getRasterY()}px ${getRasterY()}px; background-image: linear-gradient(to bottom, grey 1px, transparent 1px);`"/>
        </div>
        <transition-group ref="gridComponent" :name="editable ? 'grid-transition' : ''" :tag="baseTag" class="grid-layout" :style="`grid-template-columns: repeat(${columns}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr)); background-color: ${backgroundColor}`">
            <grid-element v-for="elem in elements" :key="getKey(elem)" :data-id="elem.id" :x="elem.x" :y="elem.y" :width="elem.width" :height="elem.height" :tag="elementTag" :class="noMoveIds.includes(elem.id + '') ? 'nomove' : ''" :element="elem" :elem-css-fn="elemCssFn" :editable="editable">
                <component :id="elem.id" :is="renderComponent" :element="elem" :editable="editable" v-bind="$attrs"/>
            </grid-element>
        </transition-group>
        <div v-if="preview" class="move-preview">
            <div v-for="o in preview.origins" :key="'o' + o.id" class="move-preview-origin" :style="previewRectStyle(o)" v-html="previewGhostHtml(o.id)"/>
            <div v-for="r in preview.destinations" :key="'r' + r.id" class="move-preview-dest" :style="previewRectStyle(r)"/>
        </div>
        <div v-if="preview" class="move-preview move-preview-marks">
            <div v-for="m in preview.indicators" :key="'m' + m.id" class="move-preview-mark" :class="{ 'move-preview-mark-wait': m.waiting }" :style="previewIndicatorStyle(m)"><i :class="m.icon"></i></div>
        </div>
    </div>
</template>

<script>

import GridElement from './grid-element.vue';
import { gridLayoutUtil } from '../utils/gridLayoutUtil';

export default {
    components: { GridElement },
    props: {
        rows: Number,
        columns: Number,
        elements: Array,
        keyFunction: Function,
        renderComponent: {
            type: [Object, String],
            default: null
        },
        backgroundColor: {
            type: String,
            default: 'white'
        },
        baseTag: {
            type: String,
            default: 'ol'
        },
        elementTag: {
            type: String,
            default: 'li'
        },
        editable: {
            type: Boolean,
            default: false
        },
        resizeHandleSelector: {
            type: String,
            default: '.ui-resizable-handle'
        },
        backgroundLines: {
            type: Boolean,
            default: false
        },
        animationDurationMs: {
            type: Number,
            default: 200
        },
        elemCssFn: {
            type: Function,
            default: () => ''
        },
        selectedIds: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            interact: null,
            timeoutHandler: null,
            noMoveIds: [],
            dragGroupIds: [],
            dragGhosts: [],
            myId: "grid-parent-" + new Date().getTime(),
            elementClassSelector: '.grid-layout-element',
            preview: null,
            shiftedIds: [],
            interactionCancelled: false,
            resizeNode: null,
            heldAligned: false,
            alignedPosition: null,
            alignedTimeoutHandler: null
        }
    },
    watch: {
        editable() {
            this.reinit();
        },
        rows() {
            this.reinit();
        },
        columns() {
            this.reinit();
        },
        // Raster size may have changed, redraw background lines
        elements() {
            this.$nextTick(() => this.$forceUpdate());
        }
    },
    computed: {
        cssProps() {
            return {
                '--animation-duration': this.animationDurationMs + "ms"
            }
        },
        totalElementClassSelector() {
            return `.${this.myId} ${this.elementClassSelector}`;
        }
    },
    methods: {
        getKey(elem) {
            if (this.keyFunction) {
                return this.keyFunction(elem);
            } else {
                return elem.id;
            }
        },
        getRasterX() {
            return this.getSizeFromStyle("grid-template-columns");
        },
        getRasterY() {
            return this.getSizeFromStyle("grid-template-rows");
        },
        getSizeFromStyle(property) {
            // see https://stackoverflow.com/a/66186894/9219743
            if (!this.$refs.gridComponent) {
                return 0;
            }
            let style = getComputedStyle(this.$refs.gridComponent.$el).getPropertyValue(property);
            let first = style.split(" ")[0];
            return parseFloat(first);
        },
        handleMove(diff) {
            if (diff.x === 0 && diff.y === 0) {
                return;
            }
            let elements = this.dragGroupIds.map(id => this.getElement(id));
            let updatedElements = gridLayoutUtil.resolveCollisions(this.elements, elements, {
                diff: diff,
                calcNewPos: true
            });
            this.$emit("changed", updatedElements);
            this.reinit();
        },
        handleResize(resizedElement, newSize) {
            let id = resizedElement.children[0].id;
            let element = this.getElement(id);
            if (!element || !newSize ||
                (newSize.width === element.width && newSize.height === element.height)) {
                return;
            }
            element.width = newSize.width;
            element.height = newSize.height;
            let updatedElements = gridLayoutUtil.resolveCollisions(this.elements, element);
            this.$emit('changed', updatedElements);
            this.reinit();
        },
        getElement(id) {
            return this.elements.find(el => el.id + '' === id + '');
        },
        // Drag elements: returns the DOM nodes of all elements that are dragged together
        getGroupNodes() {
            return Array.from(this.$el.querySelectorAll(this.elementClassSelector))
                .filter(n => this.dragGroupIds.includes(n.getAttribute('data-id')));
        },
        // Drag elements: converts the dragged distance from pixels to columns / rows
        calcDiff(position) {
            let diffX = position.x / this.getRasterX();
            let diffY = position.y / this.getRasterY();
            return { x: Math.round(diffX), y: Math.round(diffY), xExact: diffX, yExact: diffY };
        },
        // Swap elements: sets heldAligned after staying aligned to the same grid position for 500ms
        updateHeldAligned(diff, onHeldAligned) {
            let isAligned = Math.abs(diff.xExact - diff.x) < 0.1 && Math.abs(diff.yExact - diff.y) < 0.1;
            let alignedPosition = isAligned ? diff.x + ',' + diff.y : null;
            if (alignedPosition === this.alignedPosition) {
                return;
            }
            this.resetHeldAligned();
            if (isAligned) {
                this.alignedPosition = alignedPosition;
                this.alignedTimeoutHandler = setTimeout(() => {
                    this.heldAligned = true;
                    onHeldAligned();
                }, 500);
            }
        },
        // Swap elements: stops waiting and resets heldAligned
        resetHeldAligned() {
            clearTimeout(this.alignedTimeoutHandler);
            this.alignedPosition = null;
            this.heldAligned = false;
        },
        // Drag/resize preview: called on every pointer movement while dragging, only updates if something relevant changed
        updateMovePreview(position) {
            let diff = this.calcDiff(position);
            this.updateHeldAligned(diff, () => this.updateMovePreview(position));
            diff.heldAligned = this.heldAligned;
            let waiting = this.alignedPosition !== null && !diff.heldAligned;
            let key = diff.x + ',' + diff.y + ',' + diff.heldAligned + ',' + waiting;
            if (this.preview && this.preview.key === key) {
                return;
            }
            let elements = this.dragGroupIds.map(id => this.getElement(id));
            if (diff.x === 0 && diff.y === 0) {
                this.setPreview({ key, diff, origins: elements, destinations: [], indicators: [], shifts: [] });
                return;
            }
            let preview = this.buildPreview(key, diff, this.elements, elements, { diff: diff, calcNewPos: true });
            let swapDiff = Object.assign({}, diff, { heldAligned: true });
            if (waiting && this.buildPreview(key, diff, this.elements, elements, { diff: swapDiff, calcNewPos: true }).replaced) {
                let indicator = { icon: 'fas fa-sync-alt', waiting: true };
                preview.destinations.forEach(e => preview.indicators.push(Object.assign({}, e, indicator)));
                elements.forEach(e => preview.indicators.push(Object.assign({}, e, indicator, { id: 'origin' + e.id })));
            }
            this.setPreview(preview);
        },
        // Drag/resize preview: called on every pointer movement while resizing, only updates if the new size changed
        updateResizePreview(resizedElement, rect) {
            let newSize = {
                width: Math.max(1, Math.round(rect.width / this.getRasterX())),
                height: Math.max(1, Math.round(rect.height / this.getRasterY()))
            };
            let key = 'size' + newSize.width + ',' + newSize.height;
            if (this.preview && this.preview.key === key) {
                return;
            }
            let element = this.getElement(resizedElement.getAttribute('data-id'));
            if (!element) {
                return;
            }
            let list = this.elements.map(e => (e === element ? Object.assign({}, e, newSize) : e));
            this.setPreview(this.buildPreview(key, null, list, [element]));
        },
        // Drag/resize preview: calculates what is shown, without changing the grid
        buildPreview(key, diff, list, elements, options) {
            let ids = elements.map(e => e.id + '');
            let preview = { key, diff, origins: elements, destinations: [], indicators: [], shifts: [] };
            let info = {};
            let result = gridLayoutUtil.resolveCollisions(list, elements, Object.assign({ info: info }, options));
            preview.replaced = info.replaced;
            for (let element of result) {
                let original = this.getElement(element.id);
                if (ids.includes(element.id + '')) {
                    preview.destinations.push(element);
                    if (info.replaced) {
                        preview.indicators.push(Object.assign({}, element, { icon: 'fas fa-sync-alt' }));
                    }
                } else if (original && (original.x !== element.x || original.y !== element.y)) {
                    preview.shifts.push({ id: element.id, dx: element.x - original.x, dy: element.y - original.y });
                    let icon = info.replaced ? 'fas fa-sync-alt' : 'fas fa-arrow-right';
                    preview.indicators.push(Object.assign({}, element, { icon: icon }));
                }
            }
            return preview;
        },
        // Drag/resize preview: shows the given preview
        setPreview(preview) {
            this.preview = preview;
            this.applyPreviewShifts(preview.shifts);
        },
        // Drag/resize preview: visually moves elements aside, their real position isn't changed
        applyPreviewShifts(shifts) {
            let map = {};
            shifts.forEach(s => map[s.id + ''] = s);
            for (let node of this.$el.querySelectorAll(this.elementClassSelector)) {
                let id = node.getAttribute('data-id');
                if (map[id]) {
                    node.style.transition = 'transform 200ms';
                    node.style.zIndex = 60;
                    node.style.transform = `translate(${map[id].dx * this.getRasterX()}px, ${map[id].dy * this.getRasterY()}px)`;
                } else if (this.shiftedIds.includes(id)) {
                    node.style.transform = '';
                }
            }
            // Keep all ids shifted during this interaction, so that all of them are reset at the end
            this.shiftedIds = [...new Set(this.shiftedIds.concat(Object.keys(map)))];
        },
        // Drag/resize preview: resets all elements that were visually moved aside
        clearPreviewShifts() {
            for (let node of this.$el.querySelectorAll(this.elementClassSelector)) {
                if (this.shiftedIds.includes(node.getAttribute('data-id'))) {
                    node.style.transition = 'none';
                    node.style.transform = '';
                    node.style.zIndex = '';
                    requestAnimationFrame(() => node.style.transition = '');
                }
            }
            this.shiftedIds = [];
        },
        // Drag/resize preview: returns the copied content of a dragged element, shown at its original position
        previewGhostHtml(id) {
            let g = this.dragGhosts.find(g => g.id === id + '');
            return g ? g.html : '';
        },
        // Drag/resize preview: returns position and size of an element
        previewRectStyle(r) {
            return `left: ${r.x * this.getRasterX()}px; top: ${r.y * this.getRasterY()}px; width: ${r.width * this.getRasterX()}px; height: ${r.height * this.getRasterY()}px;`;
        },
        // Drag/resize preview: returns the position of an indicator, centered on its element
        previewIndicatorStyle(m) {
            let cx = m.x + m.width / 2;
            let cy = m.y + m.height / 2;
            return `left: ${cx * this.getRasterX() - 14}px; top: ${cy * this.getRasterY() - 14}px;`;
        },
        // Cancel drag/resize: resets all elements and ignores the pointer until it is released or pressed again, e.g. if the context menu was opened
        cancelInteraction() {
            this.interactionCancelled = true;
            this.resetHeldAligned();
            this.clearPreviewShifts();
            this.preview = null;
            this.dragGhosts = [];
            this.getGroupNodes().forEach(node => {
                node.style.transform = '';
                node.style.zIndex = 'unset';
            });
            this.resetResizeNode();
            let release = () => {
                document.removeEventListener('pointerdown', release);
                document.removeEventListener('pointerup', release);
                document.removeEventListener('touchend', release);
                setTimeout(() => this.interactionCancelled = false);
            };
            document.addEventListener('pointerdown', release);
            document.addEventListener('pointerup', release);
            document.addEventListener('touchend', release);
        },
        // Cancel drag/resize: resets the size of the element that is currently resized
        resetResizeNode() {
            if (this.resizeNode) {
                this.resizeNode.style.width = '';
                this.resizeNode.style.height = '';
                this.resizeNode.style.zIndex = 0;
                this.resizeNode = null;
            }
        },
        reinit() {
            this.$nextTick(() => {
                this.initInteract();
            });
        },
        async initInteract() {
            this.destroyInteract();
            if (!this.editable) {
                return;
            }
            let thiz = this;
            this.interact = this.interact || (await import('interactjs')).default;
            this.interact.pointerMoveTolerance(10); // minimum px to start dragging / resizing, less is a click

            let position = { x: 0, y: 0 };
            this.interact(this.totalElementClassSelector).draggable({
                max: 1,
                listeners: {
                    start(event) {
                        if (thiz.interactionCancelled) {
                            event.interaction.stop();
                            return;
                        }
                        position.x = 0;
                        position.y = 0;
                        let id = event.target.getAttribute('data-id');
                        let selected = thiz.selectedIds.map(s => s + '').filter(s => thiz.getElement(s));
                        thiz.dragGroupIds = selected.includes(id) ? selected : [id];
                        thiz.dragGhosts = thiz.getGroupNodes().map(n => ({ id: n.getAttribute('data-id'), html: n.innerHTML }));
                        thiz.$emit('movestart');
                        thiz.$emit('interactstart', id);
                    },
                    move(event) {
                        if (thiz.interactionCancelled) {
                            return;
                        }
                        position.x += event.dx;
                        position.y += event.dy;
                        for (let node of thiz.getGroupNodes()) {
                            node.style.transform = `translate(${position.x}px, ${position.y}px)`;
                            node.style.zIndex = 100;
                        }
                        thiz.updateMovePreview(position);
                    },
                    end(event) {
                        if (thiz.interactionCancelled) {
                            thiz.dragGroupIds = [];
                            thiz.$emit('moveend');
                            thiz.$emit('interactend');
                            return;
                        }
                        thiz.resetHeldAligned();
                        let diff = thiz.preview ? thiz.preview.diff : thiz.calcDiff(position);
                        thiz.preview = null;
                        thiz.dragGhosts = [];
                        let nodes = thiz.getGroupNodes();
                        thiz.handleMove(diff);
                        thiz.$nextTick(() => thiz.clearPreviewShifts());
                        nodes.forEach(node => node.style.transform = '');
                        thiz.noMoveIds = thiz.dragGroupIds.slice();
                        thiz.$emit('moveend');
                        thiz.$emit('interactend');
                        setTimeout(() => {
                            nodes.forEach(node => node.style.zIndex = 'unset');
                            thiz.noMoveIds = [];
                        }, thiz.animationDurationMs + 100);
                    }
                }
            }).resizable({
                edges: { left: false, right: this.resizeHandleSelector, bottom: this.resizeHandleSelector, top: false },
                listeners: {
                    start(event) {
                        if (thiz.interactionCancelled) {
                            event.interaction.stop();
                            return;
                        }
                        thiz.resizeNode = event.target;
                        thiz.dragGhosts = [{ id: event.target.getAttribute('data-id'), html: event.target.innerHTML }];
                        thiz.$emit('resizestart');
                        thiz.$emit('interactstart');
                    },
                    move(event) {
                        if (thiz.interactionCancelled) {
                            return;
                        }
                        event.target.style.width = event.rect.width + 'px';
                        event.target.style.height = event.rect.height + 'px';
                        event.target.style.zIndex = 100;
                        thiz.updateResizePreview(event.target, event.rect);
                    },
                    end(event) {
                        if (thiz.interactionCancelled) {
                            thiz.$emit('resizeend');
                            thiz.$emit('interactend');
                            return;
                        }
                        thiz.preview = null;
                        thiz.dragGhosts = [];
                        thiz.resetResizeNode();
                        let resizedElement = event.target;
                        thiz.handleResize(resizedElement, {
                            width: Math.round(event.rect.width / thiz.getRasterX()),
                            height: Math.round(event.rect.height / thiz.getRasterY())
                        });
                        thiz.$nextTick(() => thiz.clearPreviewShifts());
                        thiz.$emit('resizeend');
                        thiz.$emit('interactend');
                    }
                },
                modifiers: [
                    // minimum size
                    this.interact.modifiers.restrictSize({
                        min: { width: this.getRasterX(), height: this.getRasterY() }
                    })
                ]
            });
        },
        destroyInteract() {
            if (this.interact) {
                this.interact(this.totalElementClassSelector).unset();
            }
        },
        onResize() {
            clearTimeout(this.timeoutHandler);
            this.timeoutHandler = setTimeout(() => {
                this.$forceUpdate();
            }, 50);
        },
        pointerEventListener(event) {
            let element = event.target;
            let wasWithinMyParent = false;
            while (element) {
                if (element.className.includes(this.myId)) {
                    wasWithinMyParent = true;
                    break;
                }
                element = element.parentElement;
            }
            if (wasWithinMyParent) {
                let gridPos = this.$refs.gridComponent.$el.getBoundingClientRect();
                let touch = event.changedTouches ? event.changedTouches[0] : null;
                let clientX = touch ? touch.clientX : event.clientX;
                let clientY = touch ? touch.clientY : event.clientY;
                let x = clientX - gridPos.x;
                let y = clientY - gridPos.y;
                this.$emit('interacted', Math.floor(x / this.getRasterX()), Math.floor(y / this.getRasterY()), event);
            }
        }
    },
    created() {
        window.addEventListener("resize", this.onResize);
        document.addEventListener('click', this.pointerEventListener);
        document.addEventListener('touchend', this.pointerEventListener);
        document.addEventListener('contextmenu', this.pointerEventListener);
        document.addEventListener('mousedown', this.pointerEventListener);
    },
    beforeDestroy() {
        this.resetHeldAligned();
        this.destroyInteract();
        window.removeEventListener("resize", this.onResize);
        document.removeEventListener('click', this.pointerEventListener);
        document.removeEventListener('touchend', this.pointerEventListener);
        document.removeEventListener('contextmenu', this.pointerEventListener);
        document.removeEventListener('mousedown', this.pointerEventListener);
    },
    async mounted() {
        this.initInteract();
        this.$forceUpdate();
    },
}
</script>

<style scoped>
.grid-parent {
    width: 100%;
    height: 100%;
    position: relative;
}

.grid-layout {
    display: grid;
    height: 100%;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-rows: minmax(0, 1fr);
    margin: 0;
    padding: 0;
    -webkit-user-select: none; /* Safari */
    -ms-user-select: none; /* IE 10 and IE 11 */
    user-select: none; /* Standard syntax */
    -webkit-touch-callout: none;
}

.grid-bg-lines {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    overflow-y: hidden;
}

.grid-transition-move:not(.nomove) {
    transition: transform var(--animation-duration);
}

.move-preview { position: absolute; top: 0; left: 0; right: 0; bottom: 0; pointer-events: none; z-index: 50; }
.move-preview-marks { z-index: 200; }
.move-preview-origin, .move-preview-dest { position: absolute; box-sizing: border-box; }
.move-preview-origin { opacity: 0.4; filter: grayscale(100%); display: flex; }
.move-preview-dest { border: 3px dashed #1565c0; border-radius: 4px; background: rgba(21, 101, 192, 0.12); }
.move-preview-mark { position: absolute; width: 28px; height: 28px; border-radius: 50%; background: white; border: 3px solid #1565c0;
    color: #1565c0; font-size: 14px; line-height: 1; box-sizing: border-box; display: flex; align-items: center; justify-content: center;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3); }
.move-preview-mark-wait { border-color: #757575; color: #757575; }
.move-preview-mark-wait i { animation: fa-spin 1000ms linear; }
.move-preview-mark .fa-arrow-right { animation: move-preview-arrow 200ms ease-out; }
@keyframes move-preview-arrow { from { transform: translateX(-8px); opacity: 0; } }
</style>