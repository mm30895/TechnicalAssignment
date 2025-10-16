
class CreativePage {
  /**
   * Confirms that the expected creatives are correctly loaded and optionally filtered.
   * @param {object} I - CodeceptJS actor instance
   * @param {'no filter'|'format'|'size'} filterType
   * @param {string} [filterValue]
   * @param {number} expectedCreativeNumber
   */
  static async confirmCreatives(I, filterType = 'no filter', filterValue = '', expectedCreativeNumber = -1) {
    const { strictEqual } = require('assert');
    let totalCount = 0;
    let loadedCount = 0;
    const containerExists = await I.grabNumberOfVisibleElements('.creative-variants-list--creatives');
    if (containerExists === 0) {
      I.say('No creatives container found, assuming 0 creatives.');
    } else {
      I.waitForElement('.creative-variants-list--creatives', 10);
      totalCount = await I.grabNumberOfVisibleElements('[data-testilda-id="creative-variant-unit"]');
      const start = Date.now();
      while ((Date.now() - start) / 1000 < 10) {
        loadedCount = await I.grabNumberOfVisibleElements('.creative-variant-frame-wrapper__creative-variant-frame--loaded');
        if (loadedCount === totalCount) break;
        await I.executeScript(() => {
          const container = document.querySelector('.creative-variants-list');
          if (container) container.scrollTop += 50;
        });
        await I.wait(1);
      }
    }
    if (filterType === 'no filter') {
      strictEqual(
        loadedCount,
        totalCount,
        `Expected ${totalCount} creatives to be loaded, but found ${loadedCount}`
      );
      if (expectedCreativeNumber === -1) {
        I.say(`All ${totalCount} creatives are successfully loaded!`);
      } else if (loadedCount === expectedCreativeNumber) {
        I.say(`All ${expectedCreativeNumber} expected creatives are successfully loaded!`);
      } else {
        throw new Error(`Expected ${expectedCreativeNumber} creatives, but found ${loadedCount}.`);
      }
    } else if (filterType === 'format') {
      if (totalCount > 0) {
        const formats = await I.grabTextFromAll('[data-testilda-id="creative-variant-metadata"] .creative-variant-metadata__properties__info__size-label');
        const extractedFormats = formats.map(f => f.split('–').pop().trim());
        const invalidFormats = extractedFormats.filter(f => f !== filterValue);
        strictEqual(
          invalidFormats.length,
          0,
          `Some loaded creatives do not match the format "${filterValue}": ${invalidFormats.join(', ')}`
        );
      }
      if (expectedCreativeNumber === -1) {
        I.say(`Loaded creatives: ${loadedCount} / ${totalCount} match the format "${filterValue}".`);
      } else if (loadedCount === expectedCreativeNumber) {
        I.say(`All ${expectedCreativeNumber} expected creatives match the format "${filterValue}".`);
      } else {
        throw new Error(`Expected ${expectedCreativeNumber} creatives with format "${filterValue}", but found ${loadedCount}.`);
      }
    } else if (filterType === 'size') {
      if (totalCount > 0) {
        const sizeMatches = await I.evaluate(() => {
          const units = Array.from(document.querySelectorAll('[data-testilda-id="creative-variant-placement"] iframe'));
          return units.map(u => {
            const w = u.getAttribute('width') || u.style.width.replace('px', '');
            const h = u.getAttribute('height') || u.style.height.replace('px', '');
            return `${w}x${h}`;
          });
        }, filterValue);
        const invalidSizes = sizeMatches.filter(s => s !== filterValue);
        strictEqual(
          invalidSizes.length,
          0,
          `Some loaded creatives do not match the size "${filterValue}": ${invalidSizes.join(', ')}`
        );
      }
      if (expectedCreativeNumber === -1) {
        I.say(`Loaded creatives: ${loadedCount} / ${totalCount} match the size "${filterValue}".`);
      } else if (loadedCount === expectedCreativeNumber) {
        I.say(`All ${expectedCreativeNumber} expected creatives match the size "${filterValue}".`);
      } else {
        throw new Error(`Expected ${expectedCreativeNumber} creatives with size "${filterValue}", but found ${loadedCount}.`);
      }
    }
  }

  /**
   * Verifies that creatives displayed in the UI are sorted correctly according to the specified sort type.
   * @param {object} I - CodeceptJS actor instance
   * @param {'last modified'|'size'} sortType
   */
  static async verifySort(I, sortType) {
    const { deepStrictEqual } = require('assert');
    I.waitForElement('[data-testilda-id="creative-variant-unit"]', 10);
    const creativeIds = await I.executeScript(() => {
      return Array.from(document.querySelectorAll('[data-testilda-id="creative-variant-metadata"]'))
        .map(el => {
          const idDiv = Array.from(el.querySelectorAll('div'))
            .find(div => div.textContent.trim().startsWith('ID:'));
          if (!idDiv) return null;
          return idDiv.textContent.trim().replace(/^ID:\s*/, '');
        })
        .filter(Boolean);
    });
    // Fetch creative metadata via API
    const creativeData = await I.executeScript(async () => {
      const response = await fetch('/api/creativeVariants?rootFolderId=1df8d540&isArchived=0&isDeleted=0&isEffectivelyArchived=0&folderClazz.in=Template,Campaign,SubFolder,Batch');
      const allCreatives = await response.json();
      return allCreatives;
    });
    if (sortType === 'last modified') {
      creativeData.sort((a, b) => b.dateModified - a.dateModified);
      const expectedIds = creativeData.map(c => c.creativeId);
      deepStrictEqual(
        creativeIds,
        expectedIds,
        `UI creative order (${creativeIds.join(', ')}) does not match last-modified order (${expectedIds.join(', ')})`
      );
      I.say('Creatives are correctly sorted by Last Modified.');
    } else if (sortType === 'size') {
      creativeData.sort((a, b) => (b.size.width * b.size.height) - (a.size.width * a.size.height));
      const expectedIds = creativeData.map(c => c.creativeId);
      deepStrictEqual(
        creativeIds,
        expectedIds,
        `UI creative order (${creativeIds.join(', ')}) does not match size order (${expectedIds.join(', ')})`
      );
      I.say('Creatives are correctly sorted by Size (larger to smaller).');
    }
  }
}

module.exports = CreativePage;
