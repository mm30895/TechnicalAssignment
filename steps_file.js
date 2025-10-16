// in this file you can append custom step methods to 'I' object
const { strictEqual, deepStrictEqual } = require('assert');
//const resemble = require('resemblejs');


module.exports = function() {

  return actor({
    /**
     * Logs into the application using the provided email and password.
     *
     * @param {string} email - The email address for login.
     * @param {string} password - The password for login.
     */
    async login(email, password) {

      this.waitForElement('[data-testilda-id="dialog-button"]', 5);
      this.click('[data-testilda-id="dialog-button"]');

      this.waitForNumberOfTabs(2, 10);
      this.switchToNextTab();

      // Enter email and submit
      this.waitForElement('#email input', 5);
      this.fillField('#email input', email);
      this.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
      this.click('[data-testilda-id="dialogButtonNext"]');
      
      // Enter password and submit
      this.waitForElement('#password input', 5);
      this.fillField('#password input', password);
      this.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
      this.click('[data-testilda-id="dialogButtonNext"]');

      this.switchToPreviousTab();
      this.say('Login completed successfully, back on main page!');
    },

    async closeComments() {
      this.waitForElement('[data-testilda-id="comments"] .close', 10);
      this.click('[data-testilda-id="comments"] .close');
    },
    
    /**
     * Confirms that the expected creatives are correctly loaded and optionally filtered.
     *
     * @param {'no filter'|'format'|'size'} filterType - Type of filter to apply when validating creatives.
     *   - `'no filter'` checks that all creatives are loaded.
     *   - `'format'` checks that all loaded creatives match a specific format.
     *   - `'size'` checks that all loaded creatives match a specific size.
     * @param {string} [filterValue] - The filter value to match against (format name or size string, e.g. "300x250").
     * @param {number} expectedCreativeNumber - The expected number of creatives to be loaded. 
     *   Use `-1` to skip strict count validation.
     */
    async confirmCreatives(filterType = 'no filter', filterValue = '', expectedCreativeNumber = -1) {
      let totalCount = 0;
      let loadedCount = 0;
    
      const containerExists = await this.grabNumberOfVisibleElements('.creative-variants-list--creatives');
    
      if (containerExists === 0) {
        this.say('No creatives container found, assuming 0 creatives.');
      } else {
        this.waitForElement('.creative-variants-list--creatives', 10);
      
        totalCount = await this.grabNumberOfVisibleElements('[data-testilda-id="creative-variant-unit"]');
      
        const start = Date.now();
        while ((Date.now() - start) / 1000 < 10) {
          loadedCount = await this.grabNumberOfVisibleElements('.creative-variant-frame-wrapper__creative-variant-frame--loaded');
        
          if (loadedCount === totalCount) break;
        
          // Scroll
          await this.executeScript(() => {
            const container = document.querySelector('.creative-variants-list');
            if (container) container.scrollTop += 50;
          });
        
          await this.wait(1);
        }
      }
    
      if (filterType === 'no filter') {
        strictEqual(
          loadedCount,
          totalCount,
          `Expected ${totalCount} creatives to be loaded, but found ${loadedCount}`
        );
        if(expectedCreativeNumber === -1){
          this.say(`All ${totalCount} creatives are successfully loaded!`);
        }else if(loadedCount === expectedCreativeNumber) {
          this.say(`All ${expectedCreativeNumber} expected creatives are successfully loaded!`);
        }else {
          throw new Error(`Expected ${expectedCreativeNumber} creatives, but found ${loadedCount}.`);
        }
      
      } else if (filterType === 'format') {
        if (totalCount > 0) {
          const formats = await this.grabTextFromAll('[data-testilda-id="creative-variant-metadata"] .creative-variant-metadata__properties__info__size-label');
          const extractedFormats = formats.map(f => f.split('–').pop().trim());
          const invalidFormats = extractedFormats.filter(f => f !== filterValue);
        
          strictEqual(
            invalidFormats.length,
            0,
            `Some loaded creatives do not match the format "${filterValue}": ${invalidFormats.join(', ')}`
          );
        }
        if (expectedCreativeNumber === -1) {
          this.say(`Loaded creatives: ${loadedCount} / ${totalCount} match the format "${filterValue}".`);
        } else if (loadedCount === expectedCreativeNumber) {
          this.say(`All ${expectedCreativeNumber} expected creatives match the format "${filterValue}".`);
        } else {
          throw new Error(`Expected ${expectedCreativeNumber} creatives with format "${filterValue}", but found ${loadedCount}.`);
        }
      } else if (filterType === 'size') {
        if (totalCount > 0) {
          const sizeMatches = await this.evaluate(() => {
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
          this.say(`Loaded creatives: ${loadedCount} / ${totalCount} match the size "${filterValue}".`);
        } else if (loadedCount === expectedCreativeNumber) {
          this.say(`All ${expectedCreativeNumber} expected creatives match the size "${filterValue}".`);
        } else {
          throw new Error(`Expected ${expectedCreativeNumber} creatives with size "${filterValue}", but found ${loadedCount}.`);
        }
      }
    },
    /**
     * Verifies that creatives displayed in the UI are sorted correctly according to the specified sort type.
     *
     * This function compares the order of creative variants shown in the UI against the order returned
     * from the backend API (`/api/creativeVariants`). It ensures the sorting matches the expected
     * criteria based on either the "last modified" timestamp or the creative dimensions (width × height).
     * 
     * @param {'last modified'|'size'} sortType - The type of sorting to verify:
     *   - `'last modified'`: Verifies creatives are sorted in descending order by their `dateModified` value.
     *   - `'size'`: Verifies creatives are sorted in descending order by total pixel area (width × height).
     */
    async verifySort(sortType) {
      this.waitForElement('[data-testilda-id="creative-variant-unit"]', 10);

      const creativeIds = await this.executeScript(() => {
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
      const creativeData = await this.executeScript(async () => {
        const response = await fetch('/api/creativeVariants?rootFolderId=1df8d540&isArchived=0&isDeleted=0&isEffectivelyArchived=0&folderClazz.in=Template,Campaign,SubFolder,Batch'); 
        const allCreatives = await response.json();
        return allCreatives;
      }, creativeIds);

      if(sortType === 'last modified') {

        creativeData.sort((a, b) => b.dateModified - a.dateModified);
        const expectedIds = creativeData.map(c => c.creativeId);
  
        deepStrictEqual(
          creativeIds,
          expectedIds,
          `UI creative order (${creativeIds.join(', ')}) does not match last-modified order (${expectedIds.join(', ')})`
        );
      
        this.say('Creatives are correctly sorted by Last Modified.');
      }else if(sortType === 'size') {

        creativeData.sort((a, b) => (b.size.width * b.size.height) - (a.size.width * a.size.height));
        const expectedIds = creativeData.map(c => c.creativeId);
  
        deepStrictEqual(
          creativeIds,
          expectedIds,
          `UI creative order (${creativeIds.join(', ')}) does not match size order (${expectedIds.join(', ')})`
        );
      
        this.say('Creatives are correctly sorted by Size (larger to smaller).');
      }
    },

      
    // async compareImages(img1Path, img2Path, options = { tolerance: 0 }) {
    //   return new Promise((resolve, reject) => {
    //     resemble(img1Path)
    //       .compareTo(img2Path)
    //       .ignoreColors()
    //       .onComplete(data => {
    //         if (data.misMatchPercentage <= options.tolerance) {
    //           resolve(true);
    //         } else {
    //           resolve(false);
    //         }
    //       });
    //   });
    // },
      
  });
}
