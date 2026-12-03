const { test, expect } = require('@playwright/test');

const sidebar = (page) => page.locator('.hg-sidebar');
const navButton = (page, icon) => sidebar(page).locator(`button:has(i.${icon})`);

async function enterOffline(page) {
    await page.goto('/');
    await page.getByRole('button', { name: /Use Asterics AAC without/ }).click();
    await expect(page.getByText('Manage grids', { exact: true })).toBeVisible();
}

const views = [
    // The Main link uses href="javascript:void(0)", so the app never marks it as selected
    { name: 'Main view',           label: /^\s*main\s*$/i,        icon: 'fa-home',    hash: /#(main|grid\/)/,    content: '#gridView',        highlighted: false },
    { name: 'Manage Grids',        label: /manage grids/i,        icon: 'fa-list-ul', hash: /#grids\/?$/,        content: '.all-grids-view',  highlighted: true },
    { name: 'Manage Dictionaries', label: /manage dictionaries/i, icon: 'fa-book',    hash: /#dictionaries\/?$/, content: '.all-dicts-view',  highlighted: true },
    { name: 'Settings',            label: /settings/i,            icon: 'fa-cog',     hash: /#settings\/?$/,     content: '[role="tablist"]', highlighted: true },
];

test.describe('Main Navigation and Sidebar', () => {

    test.beforeEach(async ({ page }) => {
        await enterOffline(page);
    });

    test('should open and close the navigation sidebar', async ({ page }) => {
        const manageGrids = page.getByText('Manage grids', { exact: true });
        // Two fa-bars icons exist (mobile button, desktop link); only one is visible
        const menuToggle = page.locator('i.fa-bars:visible');

        await expect(manageGrids).toBeVisible();

        await menuToggle.click();
        await expect(manageGrids).toBeHidden();

        await menuToggle.click();
        await expect(manageGrids).toBeVisible();
    });

    test('should show the expected navigation buttons with their labels', async ({ page }) => {
        for (const view of views) {
            const button = navButton(page, view.icon);
            await expect(button).toBeVisible();
            await expect(button).toContainText(view.label);
        }
    });

    for (const view of views) {
        test(`should navigate to ${view.name} and show its content`, async ({ page }) => {
            // Start from a different view so the navigation is a real change
            if (view.icon !== 'fa-list-ul') {
                await navButton(page, 'fa-list-ul').click();
                await expect(page.locator('.all-grids-view')).toBeVisible();
            } else {
                await navButton(page, 'fa-book').click();
                await expect(page.locator('.all-dicts-view')).toBeVisible();
            }

            const button = navButton(page, view.icon);

            // Button text
            await expect(button).toContainText(view.label);

            await button.click();

            // Correct URL and correct view content
            await expect(page).toHaveURL(view.hash);
            await expect(page.locator(view.content).first()).toBeVisible();

            // Clicked button is highlighted (not for Main: see NAVIGATION_NOTES.md)
            if (view.highlighted) {
                await expect(button).toHaveClass(/selected/);
            } else {
                await expect(button).not.toHaveClass(/selected/);
            }
        });
    }

    test('should highlight only the active view in the sidebar', async ({ page }) => {
        await navButton(page, 'fa-list-ul').click();
        await expect(navButton(page, 'fa-list-ul')).toHaveClass(/selected/);

        await navButton(page, 'fa-cog').click();
        await expect(navButton(page, 'fa-cog')).toHaveClass(/selected/);
        await expect(navButton(page, 'fa-list-ul')).not.toHaveClass(/selected/);
    });

    test('should return to the Main view', async ({ page }) => {
        await navButton(page, 'fa-list-ul').click();
        await expect(page.locator('.all-grids-view')).toBeVisible();

        await navButton(page, 'fa-home').click();

        await expect(page).toHaveURL(/#(main|grid\/)/);
        await expect(page.locator('#gridView')).toBeVisible();
        await expect(page.locator('.all-grids-view')).toHaveCount(0);
    });

    test('should return to the previous view with browser back', async ({ page }) => {
        await navButton(page, 'fa-list-ul').click();
        await expect(page.locator('.all-grids-view')).toBeVisible();

        await navButton(page, 'fa-cog').click();
        await expect(page).toHaveURL(/#settings\/?$/);

        await page.goBack();
        await expect(page).toHaveURL(/#grids\/?$/);
        await expect(page.locator('.all-grids-view')).toBeVisible();
    });

});