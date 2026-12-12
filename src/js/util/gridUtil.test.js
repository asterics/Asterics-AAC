import { gridUtil } from './gridUtil.js';
import {GridActionNavigate} from "../model/GridActionNavigate.js";
import {GridElement} from "../model/GridElement.js";

jest.mock('../service/i18nService', () => jest.fn());
jest.mock('../service/data/localStorageService');
jest.mock('../externals/objectmodel');
jest.mock('../model/GridActionNavigate');
jest.mock('../model/GridElement');

GridElement.ELEMENT_TYPE_NORMAL = 'ELEMENT_TYPE_NORMAL';

let NAV_CONSTANTS = {
    TO_LAST: "TO_LAST",
    TO_HOME: "TO_HOME"
}

test('gridUtil.getGraphList - Test 1 - circular dependencies', () => {
    let grids = [getGrid(1, [2]), getGrid(2, [1])];
    let graphList = gridUtil.getGraphList(grids);
    let result1 = graphList.filter(elem => elem.grid.id === 1)[0];
    let result2 = graphList.filter(elem => elem.grid.id === 2)[0];
    expect(result1.children.length).toEqual(1);
    expect(result2.children.length).toEqual(1);
    expect(result1.parents.length).toEqual(1);
    expect(result2.parents.length).toEqual(1);
    expect(result1.parents[0].grid.id).toEqual(2);
    expect(result1.children[0].grid.id).toEqual(2);
});

test('gridUtil.getGraphList - Test 2 - normal tree', () => {
    let grids = [getGrid(1, [2,3]), getGrid(2, [4,5]), getGrid(3, []), getGrid(4, []), getGrid(5, [])];
    let graphList = gridUtil.getGraphList(grids);
    let result1 = graphList.filter(elem => elem.grid.id === 1)[0];
    let result2 = graphList.filter(elem => elem.grid.id === 2)[0];
    let result3 = graphList.filter(elem => elem.grid.id === 3)[0];
    let result4 = graphList.filter(elem => elem.grid.id === 4)[0];
    expect(result1.children.length).toEqual(2);
    expect(result2.children.length).toEqual(2);
    expect(result3.children.length).toEqual(0);
    expect(result1.parents.length).toEqual(0);
    expect(result2.parents.length).toEqual(1);
    expect(result3.parents.length).toEqual(1);
    expect(result4.parents.length).toEqual(1);
});

test('gridUtil.getGraphList - Test 2 - independent grids', () => {
    let grids = [getGrid(1, [2,3]), getGrid(10, [11,12])];
    let graphList = gridUtil.getGraphList(grids);
    let result1 = graphList.filter(elem => elem.grid.id === 1)[0];
    let result2 = graphList.filter(elem => elem.grid.id === 10)[0];
    expect(result1.children.length).toEqual(0);
    expect(result2.children.length).toEqual(0);
    expect(result1.parents.length).toEqual(0);
    expect(result2.parents.length).toEqual(0);
});

test('gridUtil.getAllChildrenRecursive - Test 1 - independent grids', () => {
    let grids = [getGrid(1, [2,3]), getGrid(10, [11,12])];
    let graphList = gridUtil.getGraphList(grids);
    let children1 = gridUtil.getAllChildrenRecursive(graphList, 1);
    let children2 = gridUtil.getAllChildrenRecursive(graphList, 10);
    expect(children1.length).toEqual(0);
    expect(children2.length).toEqual(0);
});

test('gridUtil.getAllChildrenRecursive - Test 2 - normal tree', () => {
    let grids = [getGrid(1, [2,3]), getGrid(2, [4,5]), getGrid(3, []), getGrid(4, []), getGrid(5, [])];
    let graphList = gridUtil.getGraphList(grids);
    let children1 = gridUtil.getAllChildrenRecursive(graphList, 1);
    let children2 = gridUtil.getAllChildrenRecursive(graphList, 2);
    expect(children1.length).toEqual(4);
    [2,3,4,5].forEach(n => expect(children1.map(e => e.id)).toContain(n));
    expect(children2.length).toEqual(2);
});

test('gridUtil.getAllChildrenRecursive - Test 3 - circular', () => {
    let grids = [getGrid(1, [2]), getGrid(2, [1])];
    let graphList = gridUtil.getGraphList(grids);
    let children1 = gridUtil.getAllChildrenRecursive(graphList, 1);
    let children2 = gridUtil.getAllChildrenRecursive(graphList, 2);
    expect(children1.length).toEqual(1);
    expect(children2.length).toEqual(1);
});

test('gridUtil.getAllChildrenRecursive - Test 3 - linear', () => {
    let grids = [getGrid(1, [2]), getGrid(2, [3]), getGrid(3, [])];
    let graphList = gridUtil.getGraphList(grids);
    let children1 = gridUtil.getAllChildrenRecursive(graphList, 1);
    expect(children1.length).toEqual(2);
});

test('gridUtil.getPath - Test 1 - single elem', () => {
    let grids = [getGrid(1, [2])];
    let graphList = gridUtil.getGraphList(grids);
    let path = gridUtil.getGridPath(graphList, 1, 1);
    expect(path.length).toEqual(1);
    expect(path[0].id).toEqual(1);
});

test('gridUtil.getPath - Test 1b - pass grids', () => {
    let grids = [getGrid(1, [2])];
    let path = gridUtil.getGridPath(grids, 1, 1);
    expect(path.length).toEqual(1);
    expect(path[0].id).toEqual(1);
});

test('gridUtil.getPath - Test 2 - single row', () => {
    let grids = [getGrid(1, [2]), getGrid(2, [3]), getGrid(3, [])];
    let graphList = gridUtil.getGraphList(grids);
    let path = gridUtil.getGridPath(graphList, 1, 3);
    expect(path.length).toEqual(3);
    expect(path[0].id).toEqual(1);
    expect(path[1].id).toEqual(2);
    expect(path[2].id).toEqual(3);
});

test('gridUtil.getPath - Test 3 - tree', () => {
    let grids = [getGrid(1, [2,3]), getGrid(2, []), getGrid(3, [4,5]), getGrid(4, []), getGrid(5, [])];
    let graphList = gridUtil.getGraphList(grids);
    let path = gridUtil.getGridPath(graphList, 1, 5);
    expect(path.length).toEqual(3);
    expect(path[0].id).toEqual(1);
    expect(path[1].id).toEqual(3);
    expect(path[2].id).toEqual(5);
});

test('gridUtil.getPath - Test 4 - circular', () => {
    let grids = [getGrid(1, [2]), getGrid(2, [3]), getGrid(3, [1])];
    let graphList = gridUtil.getGraphList(grids);
    let path = gridUtil.getGridPath(graphList, 3, 2);
    expect(path.length).toEqual(3);
    expect(path[0].id).toEqual(3);
    expect(path[1].id).toEqual(1);
    expect(path[2].id).toEqual(2);
});

test('gridUtil.getPath - Test 5 - get shorter path of two', () => {
    let grids = [getGrid(1, [2,3]), getGrid(2, [3]), getGrid(3, [])];
    let graphList = gridUtil.getGraphList(grids);
    let path = gridUtil.getGridPath(graphList, 1, 3);
    expect(path.length).toEqual(2);
    expect(path[0].id).toEqual(1);
    expect(path[1].id).toEqual(3);
});

test('gridUtil.getPath - Test 6 - no path', () => {
    let grids = [getGrid(1, [2]), getGrid(2, [0]), getGrid(3, [])];
    let graphList = gridUtil.getGraphList(grids);
    let path = gridUtil.getGridPath(graphList, 1, 3);
    expect(path.length).toEqual(0);
});

test('gridUtil.getElementsOfVocabularyLevel - Test 1 - no level selected', () => {
    let elements = [{ id: 1, type: 'ELEMENT_TYPE_NORMAL', vocabularyLevel: 3 }];
    expect(gridUtil.getElementsOfVocabularyLevel(elements, null)).toEqual(elements);
});

test('gridUtil.getElementsOfVocabularyLevel - Test 2 - no element with level', () => {
    let elements = [{ id: 1, type: 'ELEMENT_TYPE_NORMAL' }, { id: 2, type: 'ELEMENT_TYPE_NORMAL' }];
    expect(gridUtil.getElementsOfVocabularyLevel(elements, 2)).toEqual(elements);
});

test('gridUtil.getElementsOfVocabularyLevel - Test 3 - mixed levels', () => {
    let elements = [
        { id: 1, type: 'ELEMENT_TYPE_NORMAL', vocabularyLevel: 1 },
        { id: 2, type: 'ELEMENT_TYPE_NORMAL', vocabularyLevel: 2 },
        { id: 3, type: 'ELEMENT_TYPE_NORMAL', vocabularyLevel: 3 },
        { id: 4, type: 'ELEMENT_TYPE_NORMAL' },
        { id: 5, type: 'ELEMENT_TYPE_COLLECT' }
    ];
    expect(gridUtil.getElementsOfVocabularyLevel(elements, 2).map(element => element.id)).toEqual([1, 2, 5]);
});

function getGrid(id, navigateToList) {
    let elements = [];
    for (let navId of navigateToList) {
        elements.push({
            id: navId,
            actions: [
                {
                    modelName: 'GridActionNavigate',
                    navType: navId === NAV_CONSTANTS.TO_LAST ? GridActionNavigate.NAV_TYPES.TO_LAST : GridActionNavigate.NAV_TYPES.TO_GRID,
                    toGridId: [NAV_CONSTANTS.TO_LAST, NAV_CONSTANTS.TO_HOME].includes(navId) ? undefined : navId
                }
            ]
        })
    }
    return {
        id: id,
        gridElements: elements
    }
}
test('gridUtil.hasSameContent - ignores IDs, revisions, model versions and thumbnails', () => {
    let grid1 = getContentGrid();
    let grid2 = getContentGrid();
    grid2.id = 'other-grid-id';
    grid2._id = 'other-grid-id';
    grid2._rev = '3-abc';
    grid2.modelVersion = '{"major": 99}';
    grid2.lastUpdateTime = 123;
    grid2.thumbnail = { data: 'base64', shouldUpdate: false };
    grid2.gridElements[0].id = 'other-element-id';
    grid2.gridElements[0].actions[0].id = 'other-action-id';
    expect(gridUtil.hasSameContent(grid1, grid2)).toEqual(true);
});

test('gridUtil.hasSameContent - ignores order of properties', () => {
    let grid1 = getContentGrid();
    let grid2 = { gridElements: grid1.gridElements, label: grid1.label, rowCount: grid1.rowCount, id: 'x' };
    expect(gridUtil.hasSameContent(grid1, grid2)).toEqual(true);
});

test('gridUtil.hasSameContent - detects changed content', () => {
    let changedLabel = getContentGrid();
    changedLabel.gridElements[0].label = { en: 'changed' };
    let changedPosition = getContentGrid();
    changedPosition.gridElements[0].x = 3;
    let changedAction = getContentGrid();
    changedAction.gridElements[0].actions[0].navType = 'TO_LAST';
    let addedElement = getContentGrid();
    addedElement.gridElements.push({ id: 'new', x: 4, y: 0, label: {}, actions: [] });
    let changedGridLabel = getContentGrid();
    changedGridLabel.label = { de: 'Globales Grid' };
    for (let changed of [changedLabel, changedPosition, changedAction, addedElement, changedGridLabel]) {
        expect(gridUtil.hasSameContent(getContentGrid(), changed)).toEqual(false);
    }
});

test('gridUtil.hasSameContent - missing grid is not the same', () => {
    expect(gridUtil.hasSameContent(null, getContentGrid())).toEqual(false);
    expect(gridUtil.hasSameContent(getContentGrid(), undefined)).toEqual(false);
});

function getContentGrid() {
    return {
        id: 'grid-id',
        modelVersion: '{"major": 5}',
        label: { en: 'Global grid' },
        rowCount: 6,
        gridElements: [
            {
                id: 'element-id',
                x: 0,
                y: 0,
                label: {},
                image: { url: 'https://example.org/home.png' },
                actions: [{ id: 'action-id', modelName: 'GridActionNavigate', navType: 'TO_HOME' }]
            }
        ]
    };
}
