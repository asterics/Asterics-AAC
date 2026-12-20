const { test, expect } = require('@playwright/test');

// ---------- helpers ----------
const sidebar = (page) => page.locator('.hg-sidebar');
const navButton = (page, icon) => sidebar(page).locator(`button:has(i.${icon})`);

const header = (page) => page.locator('#gridView header.header');
const editButton = (page) => page.getByRole('button', { name: 'Editing on' });
const inputButton = (page) => page.locator('#inputConfigButton');
const lockButton = (page) => page.getByRole('button', { name: 'Lock', exact: true });
const searchButton = (page) => page.getByRole('button', { name: 'Search', exact: true });
const fullscreenButton = (page) => page.getByRole('button', { name: 'Fullscreen', exact: true });
const unlockButton = (page) => page.getByRole('button', { name: 'Unlock', exact: true });
const menuItem = (page, text) => page.locator('.context-menu-item', { hasText: text });
// Empty .modal containers always exist in the DOM, and two h1[name="header"] exist (one empty).
// An open dialog is the one whose title has text and is visible.
const modalTitle = (page) => page.locator('.modal h1[name="header"]').filter({ hasText: /\S/ });

const UNLOCK_COUNT = 8; // clicks needed to unlock without passcode (gridView.vue)

async function enterOffline(page) {
    await page.goto('/');
    await page.getByRole('button', { name: /Use Asterics AAC without/ }).click();
    await expect(page.getByText('Manage grids', { exact: true })).toBeVisible();
}

// A fresh offline user has no grid, so the main view has no toolbar.
// Create one from the online gallery (needs internet) and make sure edit mode is off.
async function createGrid(page) {
    await navButton(page, 'fa-list-ul').click();

    const card = page.locator('#boardGrid li', { hasText: 'Empty communicator' });
    await expect(card).toBeVisible();
    await card.getByRole('button', { name: /Use it/ }).click();

    // The grid normally opens in edit mode ("Editing off" button), but accept view mode too
    const editingOff = page.getByRole('button', { name: 'Editing off' });
    const editingOn = page.getByRole('button', { name: 'Editing on' });
    await expect(editingOff.or(editingOn)).toBeVisible();
    if (await editingOff.isVisible()) {
        await editingOff.click();
    }

    await expect(page.locator('#gridView')).toBeVisible();
    await expect(page.locator('#gridView .fa-spinner')).toBeHidden();
    await expect(header(page)).toBeVisible();
}

async function goToMainView(page) {
    await navButton(page, 'fa-home').click();
    await expect(page.locator('#gridView')).toBeVisible();
    await expect(page.locator('#gridView .fa-spinner')).toBeHidden();
    await expect(header(page)).toBeVisible();
}

// Sets the unlock passcode and waits until the app has stored it.
// The app saves app settings to localStorage after a 300 ms debounce (settingsSaveMixin.js).
async function setPasscode(page, code) {
    await navButton(page, 'fa-cog').click();
    await page.locator('#unlockPass').fill(code);

    await expect.poll(() =>
        page.evaluate((c) =>
            Object.values(localStorage).some((value) =>
                new RegExp('"unlockPasscode":\\s*"?' + c + '"?').test(value)
            ), code)
    ).toBe(true);

    await goToMainView(page);
}

async function clickUnlockTimes(page, times) {
    for (let i = 0; i < times; i++) {
        await unlockButton(page).click();
    }
}

test.beforeEach(async ({ page }) => {
    // The dev-server error overlay (an iframe) covers the page and intercepts clicks
    // when the app throws an uncaught error. Hide it so it cannot block the tests.
    await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
            const style = document.createElement('style');
            style.textContent = '#webpack-dev-server-client-overlay { display: none !important; }';
            document.head.appendChild(style);
        });
    });

    await enterOffline(page);
    await createGrid(page);
});

// ---------- 1. Keyboard navigation and interaction ----------
test.describe('Keyboard navigation', () => {

    test('Tab moves focus through the toolbar in the defined order', async ({ page }) => {
        // tabindex: 30 edit, 31 input options, 32 lock, 33 search, 34 fullscreen
        await editButton(page).focus();
        await expect(editButton(page)).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(inputButton(page)).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(lockButton(page)).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(searchButton(page)).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(fullscreenButton(page)).toBeFocused();
    });

    test('Shift+Tab moves focus backwards', async ({ page }) => {
        await lockButton(page).focus();
        await page.keyboard.press('Shift+Tab');
        await expect(inputButton(page)).toBeFocused();
    });

    test('Enter on a sidebar link navigates to the view', async ({ page }) => {
        await sidebar(page).locator('a[href="#grids"]').focus();
        await page.keyboard.press('Enter');

        await expect(page).toHaveURL(/#grids\/?$/);
        await expect(page.locator('.all-grids-view')).toBeVisible();
    });

    test('Enter on the Input options button opens the menu, Escape closes it', async ({ page }) => {
        await inputButton(page).focus();
        await page.keyboard.press('Enter');
        await expect(menuItem(page, 'Scanning').first()).toBeVisible();

        await page.keyboard.press('Escape');
        await expect(menuItem(page, 'Scanning').first()).toBeHidden();
    });

    test('Enter on the Lock button locks the UI', async ({ page }) => {
        await lockButton(page).focus();
        await page.keyboard.press('Enter');

        await expect(unlockButton(page)).toBeVisible();
        await expect(header(page)).toBeHidden();
    });

});

// ---------- 2. Available input options ----------
test.describe('Input options', () => {

    const options = [
        { text: 'Mouse/Touch input', title: /mouse/i },
        { text: 'Scanning',          title: /scanning/i },
        { text: 'Direction Input',   title: /direction/i },
        { text: 'Huffman Input',     title: /huffman/i },
        { text: 'Sequential Input',  title: /sequential/i },
    ];

    test('menu lists all input methods', async ({ page }) => {
        await inputButton(page).click();
        for (const option of options) {
            await expect(menuItem(page, option.text)).toBeVisible();
        }
    });

    for (const option of options) {
        test(`"${option.text}" opens its settings dialog and Escape closes it`, async ({ page }) => {
            await inputButton(page).click();
            await menuItem(page, option.text).click();

            await expect(modalTitle(page)).toBeVisible();
            await expect(modalTitle(page)).toHaveText(option.title);

            await page.keyboard.press('Escape');
            await expect(modalTitle(page)).toBeHidden();
        });
    }

    test('enabling scanning is saved and marked as active in the menu', async ({ page }) => {
        await inputButton(page).click();
        await menuItem(page, 'Scanning').click();

        await page.locator('#enableScanning').check();
        await page.keyboard.press('Enter'); // the dialog saves on Enter
        await expect(modalTitle(page)).toBeHidden();

        await inputButton(page).click();
        await expect(menuItem(page, 'Scanning')).toContainText('(active)');
    });

    test('cancelling the dialog does not enable the input method', async ({ page }) => {
        await inputButton(page).click();
        await menuItem(page, 'Scanning').click();
        await page.locator('#enableScanning').check();
        await page.getByRole('button', { name: 'Cancel' }).click();
        await expect(modalTitle(page)).toBeHidden();

        await inputButton(page).click();
        await expect(menuItem(page, 'Scanning')).not.toContainText('(active)');
    });

});

// ---------- 3. Fullscreen ----------
test.describe('Fullscreen', () => {

    test('enters and leaves fullscreen mode', async ({ page }) => {
        await fullscreenButton(page).click();

        await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
        await expect(header(page)).toBeHidden(); // toolbar is hidden in fullscreen

        await page.evaluate(() => document.exitFullscreen());

        await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
        await expect(header(page)).toBeVisible();
    });

});

// ---------- 4. Lock and unlock ----------
test.describe('Application lock', () => {

    test('lock hides the toolbar and shows only the floating controls', async ({ page }) => {
        await lockButton(page).click();

        await expect(page.locator('.floating-controls')).toBeVisible();
        await expect(unlockButton(page)).toBeVisible();
        await expect(page.getByRole('button', { name: 'Enter fullscreen' })).toBeVisible();
        await expect(header(page)).toBeHidden();
    });

    test('unlocks after clicking the unlock button repeatedly (no passcode)', async ({ page }) => {
        await lockButton(page).click();

        await clickUnlockTimes(page, UNLOCK_COUNT - 1);
        await expect(header(page)).toBeHidden(); // still locked one click before

        await unlockButton(page).click();
        await expect(header(page)).toBeVisible();
        await expect(page.locator('.floating-controls')).toHaveCount(0);
    });

    test('lock state survives a page reload', async ({ page }) => {
        await lockButton(page).click();
        await expect(unlockButton(page)).toBeVisible();

        await page.reload();
        await expect(unlockButton(page)).toBeVisible();
    });

    test.describe('with passcode', () => {

        const dialogButton = (page, text) =>
            page.locator('.modal-container button', { hasText: new RegExp(`^${text}$`) });

        test.beforeEach(async ({ page }) => {
            await setPasscode(page, '1234'); // avoid codes starting with 4 (master key)
            await lockButton(page).click();
            await unlockButton(page).click();
            await expect(modalTitle(page)).toHaveText(/unlock application/i);
        });

        test('correct passcode via on-screen buttons unlocks', async ({ page }) => {
            for (const digit of '1234') {
                await dialogButton(page, digit).click();
            }
            await expect(header(page)).toBeVisible();
        });

        test('correct passcode via keyboard unlocks', async ({ page }) => {
            await page.keyboard.type('1234');
            await expect(header(page)).toBeVisible();
        });

        test('wrong passcode closes the dialog and stays locked', async ({ page }) => {
            await expect(modalTitle(page)).toBeVisible();
            await page.keyboard.type('9999');
            await expect(modalTitle(page)).toBeHidden();
            await expect(unlockButton(page)).toBeVisible();
            await expect(header(page)).toBeHidden();
        });

        test('Escape closes the dialog when focus is inside it', async ({ page }) => {
            // The Escape handler is on the dialog container, so focus must be inside it
            await dialogButton(page, '5').focus();
            await page.keyboard.press('Escape');
            await expect(modalTitle(page)).toBeHidden();
            await expect(unlockButton(page)).toBeVisible();
        });

        test('close button closes the dialog and stays locked', async ({ page }) => {
            await page.locator('.modal-container .close-button').click();
            await expect(modalTitle(page)).toBeHidden();
            await expect(unlockButton(page)).toBeVisible();
            await expect(header(page)).toBeHidden();
        });

    });

});

// ---------- 5. Input methods and controls after changing settings ----------
test.describe('Input settings and controls', () => {

    test('hover input can be enabled and is marked active', async ({ page }) => {
        await inputButton(page).click();
        await menuItem(page, 'Mouse/Touch input').click();

        await page.locator('#enableHover').check();
        await page.getByRole('button', { name: 'OK' }).click();
        await expect(modalTitle(page)).toBeHidden();

        await inputButton(page).click();
        await expect(menuItem(page, 'Mouse/Touch input')).toContainText('(active)');
    });

    test('toolbar, lock and sidebar still work after enabling hover input', async ({ page }) => {
        await inputButton(page).click();
        await menuItem(page, 'Mouse/Touch input').click();
        await page.locator('#enableHover').check();
        await page.getByRole('button', { name: 'OK' }).click();
        await expect(modalTitle(page)).toBeHidden();

        await inputButton(page).click();
        await expect(menuItem(page, 'Scanning')).toBeVisible();
        await page.keyboard.press('Escape');

        await lockButton(page).click();
        await clickUnlockTimes(page, UNLOCK_COUNT);
        await expect(header(page)).toBeVisible();

        await navButton(page, 'fa-list-ul').click();
        await expect(page.locator('.all-grids-view')).toBeVisible();
    });

    test('toolbar and keyboard focus still work after enabling scanning', async ({ page }) => {
        await inputButton(page).click();
        await menuItem(page, 'Scanning').click();
        await page.locator('#enableScanning').check();
        await page.keyboard.press('Enter');
        await expect(modalTitle(page)).toBeHidden();

        await editButton(page).focus();
        await page.keyboard.press('Tab');
        await expect(inputButton(page)).toBeFocused();

        await lockButton(page).click();
        await expect(unlockButton(page)).toBeVisible();
    });

});