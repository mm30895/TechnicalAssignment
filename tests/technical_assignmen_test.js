require('dotenv').config();

Feature('Technical assignmen');

Scenario('Creative filtering',  async ({ I }) => {

    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.closeComments();

    await I.confirmCreatives('no filter');

    I.waitForElement('[data-testilda-id="add-filter-button"]', 5);
    I.click('[data-testilda-id="add-filter-button"]');

    I.waitForElement(locate('li').withText('Format'), 5);
    I.click(locate('li').withText('Format'));

    I.waitForElement('[data-id="universal-banner"]', 5);
    I.click('[data-id="universal-banner"]');

    I.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
    I.click('[data-testilda-id="dialogButtonNext"]');

    await I.confirmCreatives('format', 'Universal Banner', 1);

    I.waitForElement('[data-testilda-id="add-filter-button"]', 5);
    I.click('[data-testilda-id="add-filter-button"]');

    I.waitForElement(locate('li').withText('Size'), 5);
    I.click(locate('li').withText('Size'));

    I.waitForElement('[data-id="320x50"]', 5);
    I.click('[data-id="320x50"]');

    I.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
    I.click('[data-testilda-id="dialogButtonNext"]');
    
    await I.confirmCreatives('size', '320x50', 0);

    I.waitForElement('[data-testilda-id="filters-reset-button"]', 5);
    I.click('[data-testilda-id="filters-reset-button"]');

    await I.confirmCreatives('no filter');
});

Scenario('Creative sorting', async ({I}) => {

    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.closeComments();

    I.waitForElement('[data-testilda-id="defaultListItem"]', 5);

    const selectedText = await I.grabTextFrom('[data-testilda-id="defaultListItem"]');

    if (selectedText.trim() !== 'Last modified creative') {
      throw new Error(`Default sorting is set to "${selectedText}"`);
    }

    await I.verifySort('last modified');
    await I.confirmCreatives('no filter');

    I.waitForElement('[data-id="selectbox-select-row"]', 5);
    I.click('[data-id="selectbox-select-row"] .selectbox__select-row--selectbox');

    I.waitForElement(('[data-testilda-id="defaultListItem"]'), 5);
    I.click(locate('[data-testilda-id="defaultListItem"]').withText('Larger to smaller'));

    await I.verifySort('size');
    await I.confirmCreatives('no filter');

});

Scenario('Creative data validation', async ({ I }) => {
    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.closeComments();
    await I.confirmCreatives();

    const creative = locate('.creative-variant').withText('Banner');
    I.waitForElement(creative, 5);

    I.saveElementScreenshot(creative, 'banner_creative.png');

    const iframeLocator = creative.find('iframe.creative-variant-frame-wrapper__creative-variant-frame--loaded');
    I.waitForElement(iframeLocator, 5);

    I.saveElementScreenshot(iframeLocator, 'banner.png');
    
    // OCR
    const Tesseract = require('tesseract.js');
    const { data: { text } } = await Tesseract.recognize('./tests/output/banner.png', 'eng');
    I.say('Detected text: ' + text);

    if (!text.includes('Banner')) {
      throw new Error('Text "Banner" not found in the creative!');
    }

    // for pixel perfect use tolerance 0
    // const comparison = await I.compareImages('./tests/output/banner.png', './tests/reference/Banner_cut.png', { tolerance: 3 });
    // if (!comparison) {
    //   throw new Error('Creative image differs from reference! Pixel mismatch detected.');
    // }
    // I.say('Creative matches the reference image perfectly!');
});

Scenario.skip('Login', async ({ I }) => {
    I.amOnPage('https://martin-kregar.celtra.com/explorer/1df8d540');
    await I.login(process.env.EMAIL, process.env.PASSWORD);
    await I.closeComments();
    await I.confirmCreatives('no filter')
});
