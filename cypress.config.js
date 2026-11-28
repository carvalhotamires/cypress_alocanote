const { defineConfig } = require("cypress");

module.exports = defineConfig({
  defaultCommandTimeout: 10000,
  requestTimeout: 60000,
  responseTimeout: 60000,
  e2e: {
    baseUrl: "https://alocanote.vercel.app",
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 10000,
    video: true,
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
