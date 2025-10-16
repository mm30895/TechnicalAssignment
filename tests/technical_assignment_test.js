const CreativePage = require('../pages/CreativePage');

Feature('Technical assignment');

Scenario('Creative filtering',  async ({ I }) => {

    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.closeComments();

    await CreativePage.confirmCreatives(I, 'no filter');

    I.waitForElement('[data-testilda-id="add-filter-button"]', 5);
    I.click('[data-testilda-id="add-filter-button"]');

    I.waitForElement(locate('li').withText('Format'), 5);
    I.click(locate('li').withText('Format'));

    I.waitForElement('[data-id="universal-banner"]', 5);
    I.click('[data-id="universal-banner"]');

    I.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
    I.click('[data-testilda-id="dialogButtonNext"]');

    await CreativePage.confirmCreatives(I, 'format', 'Universal Banner', 1);

    I.waitForElement('[data-testilda-id="add-filter-button"]', 5);
    I.click('[data-testilda-id="add-filter-button"]');

    I.waitForElement(locate('li').withText('Size'), 5);
    I.click(locate('li').withText('Size'));

    I.waitForElement('[data-id="320x50"]', 5);
    I.click('[data-id="320x50"]');

    I.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
    I.click('[data-testilda-id="dialogButtonNext"]');
    
    await CreativePage.confirmCreatives(I, 'size', '320x50', 0);

    I.waitForElement('[data-testilda-id="filters-reset-button"]', 5);
    I.click('[data-testilda-id="filters-reset-button"]');

    await CreativePage.confirmCreatives(I, 'no filter');

});

Scenario('Creative sorting', async ({I}) => {

    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.closeComments();

    I.waitForElement('[data-testilda-id="defaultListItem"]', 5);

    const selectedText = await I.grabTextFrom('[data-testilda-id="defaultListItem"]');

    if (selectedText.trim() !== 'Last modified creative') {
      throw new Error(`Default sorting is set to "${selectedText}"`);
    }

    await CreativePage.verifySort(I, 'last modified');

    I.waitForElement('[data-id="selectbox-select-row"]', 5);
    I.click('[data-id="selectbox-select-row"] .selectbox__select-row--selectbox');

    I.waitForElement(('[data-testilda-id="defaultListItem"]'), 5);
    I.click(locate('[data-testilda-id="defaultListItem"]').withText('Larger to smaller'));

    await CreativePage.verifySort(I, 'Larger to smaller');
});

Scenario('Creative data validation', async ({ I }) => {
    const { compareImages } = require('../helpers/imageHelper');
    const tolerance = 3; // Allow up to 3% pixel difference

    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.closeComments();
    await CreativePage.confirmCreatives(I);
    I.wait(1);

    const creative = locate('.creative-variant').withText('Banner');
    I.waitForElement(creative, 5);

    const iframeLocator = creative.find('[data-testilda-id="creative-variant-placement"]');
    I.waitForElement(iframeLocator, 5);

    await I.saveElementScreenshot(iframeLocator, 'banner.png');
    
    // OCR
    const Tesseract = require('tesseract.js');
    const { data: { text } } = await Tesseract.recognize('./output/banner.png', 'eng');
    I.say('Detected text: ' + text);

    if (!text.includes('Banner')) {
      throw new Error('Text "Banner" not found in the creative!');
    }

    // for pixel perfect use tolerance 0
    const comparison = await compareImages('./output/banner.png', './reference/Banner_cut.png', tolerance);
    if (!comparison) {
      throw new Error('Creative image differs from reference! Pixel mismatch detected.');
    }
    I.say('Creative matches the reference image perfectly!');
});

Scenario.skip('Login', async ({ I }) => {
    require('dotenv').config();

    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.login(process.env.EMAIL, process.env.PASSWORD);
    await I.closeComments();
    await CreativePage.confirmCreatives(I, 'no filter');
});
