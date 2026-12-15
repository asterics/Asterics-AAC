const { test, expect } = require('@playwright/test');

const LOCAL_USER_TITLE = 'offline-only user';

async function startWithDefaultUser(page) {
    await page.goto('/');
    await page.getByRole('button', { name: /Use Asterics AAC without/ }).click();
    await expect(page).toHaveURL(/#grids$/);
    await expect(page.locator('.all-grids-view')).toBeVisible();

    const wrapper = page.locator('#syncVisualizationWrapper');
    await expect(wrapper).toContainText('offline user:');

    const text = await wrapper.innerText();
    return text.split(':')[1].trim(); // Returns "default_user"
}

async function startWithUniqueUser(page) {
    await page.goto('/');
    const username = addUniqueUsername();
    await addOfflineUser(page, username);
    return username;
}

function addUniqueUsername() {
    return `e2euser${crypto.randomUUID().slice(0, 8)}`;
}

async function addOfflineUser(page, username) {
    await page.getByRole('button', { name: 'Add offline user' }).click();
    const usernameInput = page.getByRole('textbox', { name: 'Username' });
    await usernameInput.fill(username);
    await usernameInput.press('Tab');
    await expect(page.getByText('Valid username', { exact: true })).toBeVisible();

    const addUserButton = page.getByRole('button', { name: 'Add user', exact: true });
    await expect(addUserButton).toBeEnabled();
    await addUserButton.click();
    await expect(page).toHaveURL(/#grids$/);
    await expect(page.locator('.all-grids-view')).toBeVisible();
    const wrapper = page.locator('#syncVisualizationWrapper');
    await expect(wrapper).toContainText(`offline user: ${username}`);
}

async function openChangeUser(page) {
    await page.getByRole('button', { name: 'Change User' }).click();
    await expect(page).toHaveURL(/#login$/);
    await expect(page.getByRole('heading', { name: 'Login', exact: true })).toBeVisible();
}

function userRow(page, username) {
    return page.locator('main .saved-user').filter({ hasText: username });
}

test.describe('Change User', () => {
    test('should open the "Change User" interface as default user', async ({ page }) => {
        const username = await startWithDefaultUser(page);

        await openChangeUser(page);
        const row = userRow(page, username);

        await expect(row.locator('em:visible')).toHaveText('(active)');
        await expect(row.locator(`[title="${LOCAL_USER_TITLE}"]`)).toBeVisible();
        await expect(row.getByRole('button', { name: 'Open' })).toBeVisible();
    });

    test('should list available offline users and mark the active user', async ({ page }) => {
        const firstUsername = await startWithUniqueUser(page);
        const secondUsername = addUniqueUsername();
        await addOfflineUser(page, secondUsername);

        await openChangeUser(page);
        const firstRow = userRow(page, firstUsername);
        const secondRow = userRow(page, secondUsername);

        await expect(firstRow.getByRole('button', { name: 'Open' })).toBeVisible();
        await expect(secondRow.getByRole('button', { name: 'Open' })).toBeVisible();
        await expect(firstRow.locator(`[title="${LOCAL_USER_TITLE}"]`)).toBeVisible();
        await expect(secondRow.locator(`[title="${LOCAL_USER_TITLE}"]`)).toBeVisible();
        await expect(firstRow.locator('em:visible')).toHaveCount(0);
        await expect(secondRow.locator('em:visible')).toHaveText('(active)');
    });

    test('should switch between offline users and return to "Manage Grids"', async ({ page }) => {
        const firstUsername = await startWithUniqueUser(page);
        const secondUsername = addUniqueUsername();
        await addOfflineUser(page, secondUsername);

        await openChangeUser(page);
        await userRow(page, firstUsername).getByRole('button', { name: 'Open' }).click();
        await expect(page).toHaveURL(/#grids$/);
        await expect(page.locator('.all-grids-view')).toBeVisible();
        const wrapper = page.locator('#syncVisualizationWrapper');
        await expect(wrapper).toContainText(`offline user: ${firstUsername}`);

        await openChangeUser(page);
        await userRow(page, secondUsername).getByRole('button', { name: 'Open' }).click();
        await expect(page).toHaveURL(/#grids$/);
        await expect(page.locator('.all-grids-view')).toBeVisible();
        await expect(wrapper).toContainText(`offline user: ${secondUsername}`);

        await openChangeUser(page);
        await expect(userRow(page, secondUsername).locator('em:visible')).toHaveText('(active)');
        await expect(userRow(page, firstUsername).locator('em:visible')).toHaveCount(0);
    });
});
