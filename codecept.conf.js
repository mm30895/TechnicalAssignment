const { setHeadlessWhen, setCommonPlugins } = require('@codeceptjs/configure');
// turn on headless mode when running with HEADLESS=true environment variable
// export HEADLESS=true && npx codeceptjs run
setHeadlessWhen(process.env.HEADLESS);

// enable all common plugins https://github.com/codeceptjs/configure#setcommonplugins
setCommonPlugins();

/** @type {CodeceptJS.MainConfig} */
exports.config = {
  tests: './tests/*_test.js',
  output: './output',
  helpers: {
    Playwright: {
      browser: 'chromium',
      url: 'http://localhost',
      show: true,
      waitForNavigation: "networkidle0",
      windowSize: '1200x900',
    }
  },
  include: {
    I: './steps_file.js'
  },
  plugins: {
    htmlReporter: {
      enabled: false
    }
  },
  multiple: {
    profile1: {
      browsers: [
        {
          browser: "firefox",
          show: false,
          waitForNavigation: "networkidle0"
        },
        {
          browser: "webkit",
          show: false,
          waitForNavigation: "networkidle0"
        },
        {
          browser: "chromium",
          show: false,
          waitForNavigation: "networkidle0"
        }
      ]
    }
  },
  name: 'TechnicalAssignment'
}