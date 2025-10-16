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

      this.waitForElement('#email input', 5);
      this.fillField('#email input', email);
      this.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
      this.click('[data-testilda-id="dialogButtonNext"]');
      
      this.waitForElement('#password input', 5);
      this.fillField('#password input', password);
      this.waitForElement('[data-testilda-id="dialogButtonNext"]', 5);
      this.click('[data-testilda-id="dialogButtonNext"]');

      this.switchToPreviousTab();
      this.say('Login completed successfully, back on main page!');
    },

    async closeComments() {
      this.waitForElement('[data-testilda-id="comments"] .close', 15);
      this.click('[data-testilda-id="comments"] .close');
    },
  });
}
