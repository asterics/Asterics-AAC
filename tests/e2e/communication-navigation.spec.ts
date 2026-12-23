import { test, expect, type Page } from '@playwright/test';

const GRID_NAME = 'AsTeRICS Grid default';
const INPUT_CLICK_COOLDOWN_MS = 100;
const EXPECTED_LOCAL_GRID_ITEM_NAMES = [
    'Main page',
    'About me',
    'Animals',
    'Body',
    'Care',
    'Clothing',
    'Colours',
    'Comments',
    'Core words',
    'Easy communication',
    'Eat',
    'Empty grid',
    'Empty grid 2',
    'Environment',
    'Environment (Copy)',
    'Family and friends',
    'Feelings',
    'Help',
    'HoverKeyboard',
    'HuffmanKeyboard',
    'interaction',
    'Main Page2',
    'Morning routine',
    'My family',
    'Myself',
    'Numbers',
    'Properties',
    'Questions',
    'ScanKeyboard1',
    'ScanKeyboard2',
    'ScanKeyboard3',
    'ScanKeyboard4',
    'ScanKeyboard5',
    'ScanKeyboardStart',
    'Small talk',
    'StandardKeyboard',
    'StandardKeyboardSymbols',
    'Switch language',
    'Therapy',
    'ThreeKeyKeyboard',
    'Weekly schedule',
    'YoutubeGrid',
    'YoutubeGrid (Copy)'
];

function sentenceCollector(page: Page) {
    return page.getByRole('button', { name: /Collect element$/ });
}

async function waitForInputClickCooldown(page: Page) {
    await page.waitForTimeout(INPUT_CLICK_COOLDOWN_MS);
}

async function openDefaultGrid(page: Page) {
    await expect(page.getByRole('heading', { name: 'Choose how to start' })).toBeVisible();

    const gridCard = page.getByRole('listitem').filter({ hasText: GRID_NAME });
    await expect(gridCard).toBeVisible();
    await gridCard.getByRole('button', { name: 'Use it' }).click();
    await expect(page.getByRole('button', { name: 'About me, Navigation' })).toBeVisible({ timeout: 10_000 });

    await expect(sentenceCollector(page)).toHaveText('');
}

async function installSpeechSpy(page: Page) {
    await page.evaluate(() => {
        const instrumentedWindow = window as unknown as Window & { __speechCalls: string[] };
        const synthesis = window.speechSynthesis;
        const originalSpeak = synthesis.speak.bind(synthesis);

        instrumentedWindow.__speechCalls = [];
        synthesis.speak = (utterance) => {
            instrumentedWindow.__speechCalls.push(utterance.text);
            originalSpeak(utterance);
        };
    });
}

async function getSpeechCalls(page: Page) {
    return page.evaluate(() => (window as unknown as Window & { __speechCalls: string[] }).__speechCalls);
}

test.describe('WF-01 | Select a communication grid', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: /Use Asterics AAC without registration/ }).click();
        await expect(page.getByRole('heading', { name: 'Choose how to start' })).toBeVisible();
    });

    test('[WF-01.1] Verify the local grid items included in the selected grid', async ({ page }) => {
        // 1. Locate the known grid card and click "Use it" of that card.
        const selectedGrid = page.getByRole('listitem').filter({ hasText: GRID_NAME });
        await expect(selectedGrid).toBeVisible();
        await expect(selectedGrid.getByRole('button', { name: 'Use it' })).toBeVisible();

        await selectedGrid.getByRole('button', { name: 'Use it' }).click();
        await page.getByRole('link', { name: 'Manage grids' }).click();

        // 2. Verify that the expected local grid items are present.
        const localGridList = page.getByRole('list').filter({
            has: page.getByRole('link', { name: 'Main page', exact: true })
        });
        await expect(page.getByRole('heading', { name: 'Grid list' })).toBeVisible();
        await expect(localGridList.getByRole('link')).toHaveText(EXPECTED_LOCAL_GRID_ITEM_NAMES);
    });

    test('[WF-01.2] Open the selected communication grid and render its root (home) grid', async ({ page }) => {
        // 1. Locate the known grid card and click "Use it" of that card.
        const selectedGrid = page.getByRole('listitem').filter({ hasText: GRID_NAME });
        await expect(selectedGrid).toBeVisible();
        await expect(selectedGrid.getByRole('button', { name: 'Use it' })).toBeVisible();

        // 2. Open the selected grid and verify its root grid and empty collector.
        await openDefaultGrid(page);
        await expect(page.getByRole('button', { name: 'Eat, Navigation' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Family and friends, Navigation' })).toBeVisible();
        await expect(sentenceCollector(page)).toHaveText('');
    });
});

test.describe('WF-02 | Navigate between communication grids', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: /Use Asterics AAC without registration/ }).click();
        await openDefaultGrid(page);
    });

    test('[WF-02.1] Navigate between communication grids and verify the root (home) grid is restored', async ({
        page
    }) => {
        // 1. Start on the root ("home") grid and identify its category and Home action.
        await expect(page.getByRole('button', { name: 'About me, Navigation' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Eat, Navigation' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Navigate to home grid' })).toBeVisible();

        // 2. Navigate to the Eat category and verify that the root grid is no longer visible.
        await page.getByRole('button', { name: 'Eat, Navigation' }).click();
        await expect(page.getByRole('button', { name: 'hungry', exact: true })).toBeVisible();

        // 3. Return Home and confirm the root grid is restored without changing the empty collector.
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'Navigate to home grid' }).click();
        await expect(page.getByRole('button', { name: 'About me, Navigation' })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Eat, Navigation' })).toBeVisible();
        await expect(sentenceCollector(page)).toHaveText('');
    });
});

test.describe('WF-03 | Select a communication symbol', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: /Use Asterics AAC without registration/ }).click();
        await openDefaultGrid(page);
    });

    test('[WF-03.1] Select and repeat a symbol; verify selection and speech', async ({ page }) => {
        // 1. Start with an empty collector and install a speech spy before selecting a fixture symbol.
        await page.getByRole('button', { name: 'Eat, Navigation' }).click();
        await installSpeechSpy(page);
        const hungry = page.getByRole('button', { name: 'hungry', exact: true });
        await expect(hungry).toBeVisible();
        const collector = sentenceCollector(page);
        await expect(collector).toHaveText('');
        await waitForInputClickCooldown(page);

        // 2. Select the symbol and verify selected feedback, translated output, and the speech request.
        await hungry.click();
        await expect(hungry).toHaveClass(/selected/);
        await expect(collector).toContainText('I want to eat something');
        await expect.poll(() => getSpeechCalls(page)).toContain('i want to eat something');

        // 3. Select the same symbol again and verify that the collector appends the duplicate selection and that speech is requested again.
        await waitForInputClickCooldown(page);
        await hungry.click();
        await expect(collector).toHaveText(/I want to eat something\s+I want to eat something/);
        await expect.poll(() => getSpeechCalls(page)).toContain('i want to eat something');
    });
});

test.describe('WF-04 | Construct a sentence across categories', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: /Use Asterics AAC without registration/ }).click();
        await openDefaultGrid(page);
    });

    test('[WF-04.1] Preserve message order and duplicates across categories', async ({ page }) => {
        const collector = sentenceCollector(page);

        // 1. Select hungry and fruit, navigate Home, and add my friends from About me without clearing the sentence.
        await page.getByRole('button', { name: 'Eat, Navigation' }).click();
        const hungry = page.getByRole('button', { name: 'hungry', exact: true });
        await expect(hungry).toBeVisible();
        await waitForInputClickCooldown(page);
        await hungry.click();
        await expect(collector).toContainText('I want to eat something');
        await waitForInputClickCooldown(page);

        await page.getByRole('button', { name: 'fruit', exact: true }).click();
        await expect(collector).toHaveText(/I want to eat something\s+I would like some fruit/);
        await waitForInputClickCooldown(page);

        await page.getByRole('button', { name: 'Navigate to home grid' }).click();
        const aboutMe = page.getByRole('button', { name: 'About me, Navigation' });
        await expect(aboutMe).toBeVisible();
        await waitForInputClickCooldown(page);
        await aboutMe.click();
        await expect(page.getByRole('button', { name: 'my friends', exact: true })).toBeVisible();
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'my friends', exact: true }).click();
        await expect(collector).toHaveText(/I want to eat something\s+I would like some fruit\s+my friends/);

        // 2. Verify that repeating my colleagues appends both selections in order.
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'Clear collect element' }).click();
        await expect(collector).toHaveText('');
        await waitForInputClickCooldown(page);

        const colleagues = page.getByRole('button', { name: 'my colleagues', exact: true });
        await colleagues.click();
        await expect(collector).toContainText('my colleagues');
        await waitForInputClickCooldown(page);
        await colleagues.click();
        await expect(collector).toHaveText(/my colleagues\s+my colleagues/);
    });
});

test.describe('WF-05 | Edit and clear a constructed message', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: /Use Asterics AAC without registration/ }).click();
        await openDefaultGrid(page);
    });

    test('[WF-05.1] Remove the last sentence item', async ({ page }) => {
        // 1. Select two symbols and remove the last one, verifying that the collector reflects the change.
        await page.getByRole('button', { name: 'Eat, Navigation' }).click();
        const collector = sentenceCollector(page);
        await expect(page.getByRole('button', { name: 'hungry', exact: true })).toBeVisible();
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'hungry', exact: true }).click();
        await expect(collector).toContainText('I want to eat something');
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'fruit', exact: true }).click();
        await expect(collector).toHaveText(/I want to eat something\s+I would like some fruit/);

        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'Delete last word/image' }).click();
        await expect(collector).toContainText('I want to eat something');

        // 2. Continue deleting until the collector is empty.
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'Delete last word/image' }).click();
        await expect(collector).toHaveText('');
    });

    test('[WF-05.2] Clear the entire constructed message', async ({ page }) => {
        // 1. Construct a multi-symbol sentence and locate the Clear action.
        await page.getByRole('button', { name: 'About me, Navigation' }).click();
        const collector = sentenceCollector(page);
        await expect(page.getByRole('button', { name: 'my friends', exact: true })).toBeVisible();
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'my friends', exact: true }).click();
        await expect(collector).toContainText('my friends');
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'my colleagues', exact: true }).click();
        await expect(collector).toHaveText(/my friends\s+my colleagues/);
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: "that's what I'm scared of", exact: true }).click();
        await expect(collector).toHaveText(/my friends\s+my colleagues\s+that's what I'm scared of/);
        await expect(page.getByRole('button', { name: 'Clear collect element' })).toBeVisible();

        // 2. Clear the message and verify the collector is empty.
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'Clear collect element' }).click();
        await expect(collector).toHaveText('');
    });
});

test.describe('WF-06 | Play the constructed message', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: /Use Asterics AAC without registration/ }).click();
        await openDefaultGrid(page);
    });

    test('[WF-06.1] Play and replay a multi-symbol message', async ({ page }) => {
        // 1. Construct the sentence across Eat and About me and verify its order before playback.
        await page.getByRole('button', { name: 'Eat, Navigation' }).click();
        const collector = sentenceCollector(page);
        await expect(page.getByRole('button', { name: 'hungry', exact: true })).toBeVisible();
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'hungry', exact: true }).click();
        await expect(collector).toContainText('I want to eat something');
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'fruit', exact: true }).click();
        await expect(collector).toHaveText(/I want to eat something\s+I would like some fruit/);
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'Navigate to home grid' }).click();
        const aboutMe = page.getByRole('button', { name: 'About me, Navigation' });
        await expect(aboutMe).toBeVisible();
        await waitForInputClickCooldown(page);
        await aboutMe.click();
        await expect(page.getByRole('button', { name: 'my friends', exact: true })).toBeVisible();
        await waitForInputClickCooldown(page);
        await page.getByRole('button', { name: 'my friends', exact: true }).click();

        const message = /I want to eat something\s+I would like some fruit\s+my friends/;
        await expect(collector).toHaveText(message);
        const playAction = page.getByRole('button', { name: 'Speak collect element content (continuously)' });
        await expect(playAction).toBeVisible();

        // 2. Spy on Web Speech, play the full message, and verify that the sentence remains unchanged.
        await installSpeechSpy(page);
        const speechCommand = 'i want to eat something i would like some fruit my friends';
        await waitForInputClickCooldown(page);
        await playAction.click();
        await expect.poll(() => getSpeechCalls(page)).toContain(speechCommand);
        await expect(collector).toHaveText(message);

        // 3. Wait for speech to finish, replay, and verify the same full speech command is requested again.
        await expect.poll(() => page.evaluate(() => window.speechSynthesis.speaking), { timeout: 15_000 }).toBe(false);
        await playAction.click();
        await expect.poll(() => getSpeechCalls(page)).toEqual([speechCommand, speechCommand]);
        await expect(collector).toHaveText(message);
    });
});
