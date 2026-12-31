/**
 * util methods for grid layout, e.g. collision-handling, independent of Asterics AAC
 */
let gridLayoutUtil = {};

gridLayoutUtil.DIR_UP = 1;
gridLayoutUtil.DIR_RIGHT = 2;
gridLayoutUtil.DIR_DOWN = 3;
gridLayoutUtil.DIR_LEFT = 4;
gridLayoutUtil.DIRECTIONS_ALL = [gridLayoutUtil.DIR_UP, gridLayoutUtil.DIR_RIGHT, gridLayoutUtil.DIR_DOWN, gridLayoutUtil.DIR_LEFT];
gridLayoutUtil.MAX_GRID_SIZE = 100;

gridLayoutUtil.getWidth = function(gridElements,  gridWidth = 0) {
    if (gridElements.length === 0) {
        return 0;
    }
    let maxElements = Math.max.apply(
        null,
        gridElements.map((el) => el.x + el.width)
    );
    return Math.max(maxElements, gridWidth);
};

gridLayoutUtil.getHeight = function(gridElements,  gridHeight = 0) {
    if (gridElements.length === 0) {
        return 0;
    }
    let maxElements = Math.max.apply(
        null,
        gridElements.map((el) => el.y + el.height)
    );
    return Math.max(maxElements, gridHeight);
};

/**
 * Inserts a duplicate of an element to given elements. Other elements are moved to the right
 * in order to make space for the new element.
 * @param elements
 * @param element the original element that was duplicated
 * @param duplicate
 * @param options
 * @param options.gridWidth (optional) standard width of the grid, can be overruled by given grid elements
 * @param options.gridHeight (optional) standard height of the grid, can be overruled by given grid elements
 * @param options.dontCopy if true, elements aren't copied and the original elements are used (and changed)
 * @returns {*} updated gridElements
 */
gridLayoutUtil.insertDuplicate = function(elements, element, duplicate, options = {}) {
    elements = getCopy(elements, options.dontCopy);
    if (gridLayoutUtil.isFreeSpace(elements, element.x + element.width, element.y, element.width, element.height, options)) {
        // space right?
        duplicate.x = element.x + element.width;
        elements.push(duplicate);
    } else if (gridLayoutUtil.isFreeSpace(elements, element.x, element.y + element.height, element.width, element.height, options)) {
        // space below?
        duplicate.y = element.y + element.height;
        elements.push(duplicate);
    } else if (gridLayoutUtil.isFreeSpace(elements, element.x - element.width, element.y, element.width, element.height, options)) {
        // space left?
        duplicate.x = element.x - element.width;
        elements.push(duplicate);
    } else if (gridLayoutUtil.isFreeSpace(elements, element.x, element.y - element.height, element.width, element.height, options)) {
        // space up?
        duplicate.y = element.y - element.height;
        elements.push(duplicate);
    } else {
        elements.push(duplicate);
        options.dontCopy = true;
        elements = gridLayoutUtil.resolveCollisions(elements, element, options);
    }
    return elements;
}

/**
 * moves elements in a specific direction as far as possible (without colliding with another element)
 * @param allElements array of all elements
 * @param moveElements the elements to move
 * @param direction the direction to move, see gridLayoutUtil.DIR_* or 1-4 (UP, RIGHT, DOWN, RIGHT)
 * @param options
 * @param options.outOfBounds if true elements are also moved if they are out of the bounds given by options.gridWidth
 *                            and options.gridHeight
 * @param options.maxMove maximum number of steps to move
 * @param options.gridWidth (optional) standard width of the grid, can be overruled by given grid elements
 * @param options.gridHeight (optional) standard height of the grid, can be overruled by given grid elements
 * @param options.dontCopy if true, elements aren't copied and the original elements are used (and changed)
 * @returns {*}
 */
gridLayoutUtil.moveAsPossible = function(allElements = [], moveElements = [], direction, options = {}) {
    if(!options.dontCopy) {
        allElements = getCopy(allElements);
        // assure moveElements are part of the same (copied) instances from allElements, since they are directly altered below
        moveElements = moveElements.map(moveElem => allElements.find(e => e.id === moveElem.id));
    }
    if (!gridLayoutUtil.DIRECTIONS_ALL.includes(direction)) {
        return allElements;
    }
    let xyDiff = dirToXYDiff(direction);
    sortBeforeMove(moveElements, xyDiff.x, xyDiff.y);

    for (let element of moveElements) {
        let otherElements = allElements.filter(el => el.id !== element.id);
        let step;
        let maxMove = options.outOfBounds ?
            Math.max(gridLayoutUtil.getHeight(allElements), gridLayoutUtil.getWidth(allElements)) :
            (options.maxMove || gridLayoutUtil.MAX_GRID_SIZE);
        for (step = 1; step <= maxMove; step++) {
            if (!gridLayoutUtil.isFreeSpace(otherElements, element.x + xyDiff.x * step, element.y + xyDiff.y * step, element.width, element.height, options)) {
                break;
            }
        }
        element.x += (step - 1) * xyDiff.x;
        element.y += (step - 1) * xyDiff.y;
    }
    return allElements;
};

/**
 * returns true, if the given element size is free space within the given elements
 * @param elements
 * @param x
 * @param y
 * @param width
 * @param height
 * @param options
 * @param options.outOfBounds if false (default) space outside the current dimensions of the grid is considered to be not free,
 *                            otherwise space more right or below the current bounds is considered to be free
 * @param options.gridWidth (optional) standard width of the grid, can be overruled by given grid elements
 * @param options.gridHeight (optional) standard height of the grid, can be overruled by given grid elements
 * @returns {boolean}
 */
gridLayoutUtil.isFreeSpace = function(elements, x, y, width, height, options = {}) {
    if (x < 0 || y < 0) {
        return false;
    }
    options.outOfBounds = options.outOfBounds === true;
    let xMax = gridLayoutUtil.getWidth(elements, options.gridWidth);
    let yMax = gridLayoutUtil.getHeight(elements, options.gridHeight);
    let occupiedMatrix = getOccupiedMatrix(elements, options);
    for (let xi = x; xi < x + width; xi++) {
        for (let yi = y; yi < y + height; yi++) {
            if (isOccupied(occupiedMatrix, xi, yi)) {
                return false;
            }
            if (!options.outOfBounds && (xi < 0 || yi < 0 || xi >= xMax || yi >= yMax)) {
                return false;
            }
        }
    }
    return true;
};

/**
 * normalizes the layout of the grid: (1) all elements are sized to 1/1,
 * (2) gaps are filled (move all items to the left), (3) duplicated IDs are fixed
 * @param gridElements
 * @param options
 * @param options.gridWidth (optional) standard width of the grid, can be overruled by given grid elements
 * @param options.gridHeight (optional) standard height of the grid, can be overruled by given grid elements
 * @param options.dontCopy if true, elements aren't copied and the original elements are used (and changed)
 * @returns {*}
 */
gridLayoutUtil.normalizeGrid = function(gridElements, options = {}) {
    gridElements = getCopy(gridElements, options.dontCopy);
    for (let gridElement of gridElements) {
        gridElement.width = 1;
        gridElement.height = 1;
    }
    options.outOfBounds = true;
    options.dontCopy = true;
    gridElements = gridLayoutUtil.moveAsPossible(gridElements, gridElements, gridLayoutUtil.DIR_LEFT, options);
    return gridElements;
};

/**
 * places new / moved / resized elements and resolves collisions by swapping elements or pushing others to the right
 * @param gridElements array of all grid elements
 * @param newElements element or array of elements that were added / moved / resized, moved elements keep their relative positions
 * @param options
 * @param options.calcNewPos if true, newElements are still at their original position and are moved by options.diff
 * @param options.diff (optional) movement in columns (x) and rows (y)
 * @param options.diff.heldAligned if true, the elements were held aligned to the grid for some time, so they should be swapped if possible
 * @param options.info (optional) object where "replaced" is set to true, if elements were swapped
 * @param options.dontCopy if true, elements aren't copied and the original elements are used (and changed)
 * @returns {*} updated gridElements
 */
gridLayoutUtil.resolveCollisions = function(gridElements, newElements, options = {}) {
    gridElements = getCopy(gridElements, options.dontCopy);
    let ids = [].concat(newElements).map(e => e.id);
    newElements = gridElements.filter(e => ids.includes(e.id));
    let otherElements = gridElements.filter(e => !ids.includes(e.id));
    let diff = Object.assign({ x: 0, y: 0 }, options.diff);
    if (options.calcNewPos) {
        diff.x = Math.max(diff.x, -Math.min(...newElements.map(e => e.x)));
        diff.y = Math.max(diff.y, -Math.min(...newElements.map(e => e.y)));
        for (let element of newElements) {
            element.x += diff.x;
            element.y += diff.y;
        }
    }
    let conflictElements = otherElements.filter(e => getConflictingElements(newElements, e).length > 0);
    if (conflictElements.length === 0) {
        return gridElements;
    }

    // swap, only if the new elements
    // - were moved and held aligned to the grid for some time
    // - fully cover all conflicting elements, each one by a single new element
    // - leave enough space for them at their original position
    if (options.calcNewPos && diff.heldAligned && newElements.every(e => allConflictsFullyCovered(otherElements, e))) {
        let swapped = conflictElements.map(e => Object.assign({}, e, { x: e.x - diff.x, y: e.y - diff.y }));
        let unchanged = gridElements.filter(e => !conflictElements.includes(e));
        if (swapped.every(e => e.x >= 0 && e.y >= 0) && !hasCollisions(unchanged.concat(swapped))) {
            conflictElements.forEach((e, i) => Object.assign(e, swapped[i]));
            if (options.info) {
                options.info.replaced = true;
            }
            return gridElements;
        }
    }

    // no swap: if a conflicting element starts left of the new elements it collides with,
    // all new elements are moved to the right, so that they are placed behind it
    if (options.calcNewPos) {
        let moveX = Math.max(0, ...conflictElements.map(conflict => {
            let firstX = Math.min(...getConflictingElements(newElements, conflict).map(e => e.x));
            return firstX > conflict.x ? conflict.x + conflict.width - firstX : 0;
        }));
        for (let element of newElements) {
            element.x += moveX;
        }
    }
    // push all remaining conflicting elements to the right
    pushRightChain(gridElements, newElements);
    return gridElements;
}

gridLayoutUtil.getElementById = function(elements = [], id) {
    return elements.find(el => el.id === id);
}

/**
 * returns true if the given elements can be inserted at position to the given gridData without collision
 * @param gridData
 * @param elements
 * @param position object with .x and .y values
 */
gridLayoutUtil.elementsCanBeInsertedAt = function(gridData, elements = [], position) {
    if (!position || position.x === undefined || position.y === undefined) {
        return false;
    }
    elements = JSON.parse(JSON.stringify(elements));
    elements = gridLayoutUtil.normalizePositions(elements);
    let occupiedMatrix = getOccupiedMatrix(gridData.gridElements);
    for (let e of elements) {
        e.x += position.x;
        e.y += position.y;
    }
    return !elements.some(e => isOccupied(occupiedMatrix, e.x, e.y));
};

/**
 * Increases the given element as far as possible within the given grid.
 *
 * @param elements all elements of the grid, can contain the element to increase or not
 * @param element the element to increase
 * @param options
 * @param options.gridWidth standard width of the grid, can be overruled by given grid elements
 * @param options.gridHeight standard height of the grid, can be overruled by given grid elements
 * @return the element with changed properties width and height which do not collide with existing other elements
 */
gridLayoutUtil.increaseElement = function(elements, element, options = {}) {
    if (!elements.includes(element)) {
        elements = elements.concat([element]);
    }
    let xMax = gridLayoutUtil.getWidth(elements, options.gridWidth);
    let yMax = gridLayoutUtil.getHeight(elements, options.gridHeight);

    let incX = true;
    let incY = true;
    while (incX || incY) {
        if (incX) {
            element.width++;
        }
        if (hasCollisions(elements) || element.x + element.width > xMax) {
            element.width--;
            incX = false;
        }
        if (incY) {
            element.height++;
        }
        if (hasCollisions(elements) || element.y + element.height > yMax) {
            element.height--;
            incY = false;
        }
    }

    return element;
};

/**
 * moves all elements, so that the most top-left element is at 0 / 0 afterwards
 * @param elements
 * @returns {*[]}
 */
gridLayoutUtil.normalizePositions = function(elements = []) {
    let minX = Math.min(...elements.map(e => e.x));
    let minXElems = elements.filter(e => e.x === minX);
    let minY = Math.min(...minXElems.map(e => e.y));
    let minElem = JSON.parse(JSON.stringify(minXElems.find(e => e.y === minY)));
    for (let e of elements) {
        e.x -= minElem.x;
        e.y -= minElem.y;
    }
    return elements;
};

/**
 * returns the next close free position from a given position. If the position is already free it's returned as-is.
 *
 * @param gridData
 * @param givenPosition
 * @return a position with properties x and y like {x: 0, y: 0}
 */
gridLayoutUtil.getNextFreePosition = function(gridData, givenPosition = {}) {
    let position = JSON.parse(JSON.stringify(givenPosition));
    position.x = position.x || 0;
    position.y = position.y || 0;
    let matrix = getOccupiedMatrix(gridData.gridElements);
    let width = gridLayoutUtil.getWidth(gridData.gridElements, gridData.minColumnCount);
    let notFree = isOccupied(matrix, position.x, position.y);
    if (notFree) {
        for (let y = position.y; y < 200; y++) {
            for (let x = position.x; x < width; x++) {
                if (!isOccupied(matrix, x, position.y)) {
                    position.x = x;
                    return position;
                }
            }
            position.y++;
        }
    }
    return position;
};

/**
 * returns a 2-dimensional array where array[x][y] indicates how often this space is occupied. Zero (0) means the space is free.
 * within the given gridElements
 * @param gridElements
 * @param options
 * @param options.gridWidth (optional) standard width of the grid, can be overruled by given grid elements
 * @param options.gridHeight (optional) standard height of the grid, can be overruled by given grid elements
 */
function getOccupiedMatrix(gridElements, options = {}) {
    let occupiedMatrix = getFilled2DimArray(
        gridLayoutUtil.getWidth(gridElements, options.gridWidth),
        gridLayoutUtil.getHeight(gridElements, options.gridHeight),
        0);
    for (let element of gridElements) {
        let startX = Math.max(0, element.x || 0);
        let startY = Math.max(0, element.y || 0);
        for (let i = startX; i < element.x + element.width; i++) {
            for (let j = startY; j < element.y + element.height; j++) {
                occupiedMatrix[i][j]++;
            }
        }
    }
    return occupiedMatrix;
}

function isOccupied(matrix, x, y) {
    return !!(matrix[x] && matrix[x][y]);
}

/**
 * returns true if there are collisions in the given elements (some elements are overlapping)
 * @param elements
 * @returns {boolean}
 */
function hasCollisions(elements) {
    let occupiedMatrix = getOccupiedMatrix(elements);
    let max = 0;
    for (let i = 0; i < occupiedMatrix.length; i++) {
        max = Math.max(max, Math.max.apply(null, occupiedMatrix[i]));
    }
    return max > 1;
}

function getConflictingElements(allElements, testElement) {
    return allElements.filter(el => el.id !== testElement.id && isOverlapping(el, testElement));
}

/**
 * returns true if all conflicting elements are fully covered by the element
 * @param elements
 * @param element
 * @returns {*}
 */
function allConflictsFullyCovered(elements, element) {
    let conflicts = getConflictingElements(elements, element);
    return conflicts.every(conflict => isFullyCovering(element, conflict));
}

function dirToXYDiff(direction) {
    return {
        x: direction === gridLayoutUtil.DIR_LEFT ? -1 : (direction === gridLayoutUtil.DIR_RIGHT ? 1 : 0),
        y: direction === gridLayoutUtil.DIR_UP ? -1 : (direction === gridLayoutUtil.DIR_DOWN ? 1 : 0)
    }
}

function isFullyCovering(element, otherElement) {
    return element.width >= otherElement.width && element.height >= otherElement.height &&
        element.x <= otherElement.x && element.x + element.width >= otherElement.x + otherElement.width &&
        element.y <= otherElement.y && element.y + element.height >= otherElement.y + otherElement.height;
}

/**
 * sorts elements before moving xDiff / yDiff in order to start moving with the right elements
 * (e.g. moving to the left should start with the most left elements)
 * @param elements
 * @param xDiff
 * @param yDiff
 */
function sortBeforeMove(elements, xDiff, yDiff) {
    elements.sort((a, z) => {
        if (xDiff !== 0) {
            return xDiff * (z.x - a.x);
        }
        return yDiff * (z.y - a.y);
    });
}

/**
 * returns true if the two elements overlap, much faster than using hasCollisions() for two elements
 * @param a
 * @param b
 * @returns {boolean}
 */
function isOverlapping(a, b) {
    return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/**
 * moves elements to the right until they don't collide with the fixed elements or each other
 * @param allElements array of all elements, changed directly
 * @param fixedElements elements that keep their position
 */
function pushRightChain(allElements, fixedElements) {
    fixedElements = fixedElements.slice();
    let otherElements = allElements.filter(e => !fixedElements.includes(e)).sort((a, z) => a.x - z.x || a.y - z.y);
    for (let element of otherElements) {
        let conflicts = getConflictingElements(fixedElements, element);
        while (conflicts.length > 0) {
            element.x = Math.max(...conflicts.map(e => e.x + e.width));
            conflicts = getConflictingElements(fixedElements, element);
        }
        fixedElements.push(element);
    }
}

function getFilled2DimArray(firstCount, secondCount, initValue) {
    let array = [];
    for (let i = 0; i < firstCount; i++) {
        let secondArray = new Array(secondCount).fill(initValue);
        array.push(secondArray);
    }
    return array;
}

function getCopy(gridElementsOrElement, dontCopy) {
    if (dontCopy) {
        return gridElementsOrElement;
    }
    if (Array.isArray(gridElementsOrElement)) {
        return gridElementsOrElement.map(elem => getCopyElement(elem));
    }
    return getCopyElement(gridElementsOrElement);
}

function getCopyElement(gridElement = {}) {
    return Object.assign({}, gridElement);
}

export { gridLayoutUtil };
