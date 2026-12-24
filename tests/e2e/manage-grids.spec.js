const { test, expect } = require('@playwright/test');

const createdGridName = 'newGrid';

async function enterOffline(page) {
    await page.goto('/');
    await page.getByRole('button', { name: /Use Asterics AAC without/ }).click();
    await expect(page).toHaveURL(/#grids$/);
}

async function openManageGrids(page) {
    await page.getByRole('button', { name: 'Manage grids' }).click();
    await expect(page).toHaveURL(/#grids$/);
}

async function chooseEmptyCommunicator(page) {
    await expect(page.getByRole('heading', { name: 'Choose how to start' })).toBeVisible();
    const card = page.locator('li').filter({ hasText: 'Empty communicator' }).first();
    await card.getByRole('button', { name: /Use it/i }).click();
    await expect(page).toHaveURL(/#grid\/edit\/[^/]+/, { timeout: 20000 });
    await openManageGrids(page);
}

async function createGrid(page) {
    await page.getByRole('button', { name: 'New Grid' }).click();
    await expect(page.getByRole('textbox', { name: 'Name of grid' })).toHaveValue(createdGridName);
}

function getGridLinks(page) {
    return page.locator('.all-grids-view li a');
}

function getGridLink(page, name) {
    return page.getByRole('link', { name, exact: true });
}

async function deleteSelectedGrid(page) {
    page.once('dialog', async (dialog) => {
        await dialog.accept();
    });
    await page.getByRole('button', { name: 'Delete' }).click();
}

test.describe('Manage Grids', () => {
    test.beforeEach(async ({ page }) => {
        await enterOffline(page);
    });

    test('should navigate to Manage Grids and show the grid selection view', async ({ page }) => {
        await expect(page.getByRole('button', { name: 'Manage grids' })).toBeVisible();
        await openManageGrids(page);
        await expect(page.getByRole('heading', { name: 'Choose how to start' })).toBeVisible();
    });

    test('should create a communication grid', async ({ page }) => {
        await chooseEmptyCommunicator(page);
        await expect(getGridLinks(page)).toHaveCount(1);

        await createGrid(page);
        await expect(page.getByRole('heading', { name: `Details for grid "${createdGridName}"` })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Name of grid' })).toHaveValue(createdGridName);
        await expect(getGridLink(page, createdGridName)).toBeVisible();
        await expect(getGridLinks(page)).toHaveCount(2);

        await page.getByRole('button', { name: 'Show' }).click();
        await expect(page).toHaveURL(/#grid\/[^/]+$/);
        await expect(page.locator('#gridView')).toBeVisible();
    });

    test('should rename a communication grid', async ({ page }) => {
        await chooseEmptyCommunicator(page);
        const nameInput = page.getByRole('textbox', { name: 'Name of grid' });
        const saveButton = page.getByTitle('Save name');

        const renamedGridName = 'QA Renamed Grid';
        await nameInput.fill(renamedGridName);
        await expect(saveButton).toBeEnabled();
        await saveButton.click();
        await expect(page.getByRole('heading', { name: `Details for grid "${renamedGridName}"` })).toBeVisible();
        await expect(nameInput).toHaveValue(renamedGridName);
        await expect(getGridLink(page, renamedGridName)).toBeVisible();
        await expect(saveButton).toBeDisabled();

        await page.reload();
        await expect(page).toHaveURL(/#grids$/);
        await expect(getGridLink(page, renamedGridName)).toBeVisible();
    });

    test('should clone a communication grid', async ({ page }) => {
        await chooseEmptyCommunicator(page);
        const nameInput = page.getByRole('textbox', { name: 'Name of grid' });

        const cloneSourceGridName = 'QA Clone Source';
        await nameInput.fill(cloneSourceGridName);
        await page.getByTitle('Save name').click();

        const countBefore = await getGridLinks(page).count();
        await page.getByRole('button', { name: 'Clone' }).click();
        const cloneName = `${cloneSourceGridName} (Copy)`;
        await expect(page.getByRole('heading', { name: `Details for grid "${cloneName}"` })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Name of grid' })).toHaveValue(cloneName);
        await expect(getGridLinks(page)).toHaveCount(countBefore + 1);
        await expect(getGridLink(page, cloneName)).toBeVisible();
    });

    test('should delete a communication grid', async ({ page }) => {
        await chooseEmptyCommunicator(page);
        await createGrid(page);
        await expect(getGridLinks(page)).toHaveCount(2);

        const targetName = await page.getByRole('textbox', { name: 'Name of grid' }).inputValue();
        await deleteSelectedGrid(page);
        await expect(getGridLinks(page)).toHaveCount(1);
        await expect(getGridLink(page, targetName)).toHaveCount(0);

        await expect(page.getByRole('heading', { name: `Details for grid "${targetName}"` })).not.toBeVisible();
        await expect(getGridLink(page, targetName)).not.toBeVisible();

        await page.reload();
        await expect(page).toHaveURL(/#grids$/);
        await expect(getGridLink(page, targetName)).toHaveCount(0);
    });

    test('should delete all communication grids and show the grid selection view', async ({ page }) => {
        await chooseEmptyCommunicator(page);
        await createGrid(page);

        // Delete each grid one at a time
        while ((await getGridLinks(page).count()) > 0) {
            const countBefore = await getGridLinks(page).count();
            await deleteSelectedGrid(page);
            if (countBefore === 1) {
                await expect(page.getByRole('heading', { name: 'Choose how to start' })).toBeVisible();
            } else {
                await expect(getGridLinks(page)).toHaveCount(countBefore - 1);
            }
        }

        await expect(page).toHaveURL(/#grids$/);
    });
});
