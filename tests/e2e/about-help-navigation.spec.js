const { test, expect } = require('@playwright/test');

const navigationButton = (page, icon) => page.locator(`.hg-sidebar button:has(i.${icon})`);

async function enterOfflineMode(page) {
    await page.goto('/');
    await page.getByRole('button', { name: /Use Asterics AAC without/ }).click();
    await expect(page.getByText('Manage grids', { exact: true })).toBeVisible();
}

test.describe('About and Help navigation', () => {
    test.beforeEach(async ({ page }) => {
        await enterOfflineMode(page);
    });

    test('opens About and Help, keeps navigation functional, and returns to Main', async ({ page }) => {
        const aboutButton = navigationButton(page, 'fa-info-circle');
        const helpButton = navigationButton(page, 'fa-question-circle');
        const mainButton = navigationButton(page, 'fa-home');

        await aboutButton.click();
        await expect(page).toHaveURL(/#about$/);
        await expect(page.getByRole('heading', { name: 'About Asterics AAC' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'General information' })).toBeVisible();

        await helpButton.click();
        await expect(page).toHaveURL(/#help$/);
        await expect(page.getByRole('heading', { name: 'Help', exact: true })).toBeVisible();
        const userManualLink = page.getByRole('link', { name: /User manual/ });
        await expect(userManualLink).toBeVisible();
        await expect(userManualLink).toHaveAttribute('href', 'https://www.asterics.eu/manuals/asterics-grid/');
        await expect(userManualLink).toHaveAttribute('target', '_blank');

        await aboutButton.click();
        await expect(page).toHaveURL(/#about$/);
        await expect(page.getByRole('heading', { name: 'About Asterics AAC' })).toBeVisible();

        await helpButton.click();
        await expect(page).toHaveURL(/#help$/);
        await expect(page.getByRole('heading', { name: 'Help', exact: true })).toBeVisible();

        await mainButton.click();
        await expect(page).toHaveURL(/#(main|grid\/)/);
        await expect(page.locator('#gridView')).toBeVisible();
    });
});
