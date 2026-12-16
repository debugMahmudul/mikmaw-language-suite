/**
 * cypress.config.js
 *
 * Purpose:
 *   Cypress settings for the end-to-end (e2e) and component tests.
 *
 * Notes:
 *   - Cypress 14 and later no longer support the "create-react-app" framework setting. Component
 *     tests now use the "react" framework with the app's own create-react-app (react-scripts)
 *     webpack config, set up the same way older Cypress versions did it automatically.
 *   - End-to-end tests need the website running first (npm.cmd start).
 *
 * Revised: Sahir Amaan A00489657, Dec 2026 – upgraded to Cypress 16 so tests run in Chrome, Edge and Electron.
 */

const path = require('path');
const { defineConfig } = require('cypress');

/* ---------------------------- GLOBAL CONSTANTS ---------------------------- */

const CYPRESS_FOLDER = path.resolve(__dirname, 'cypress');

/* ---------------------------- HELPER FUNCTIONS ---------------------------- */

/**
 * Builds the webpack config for component tests from the app's own react-scripts config, so
 * the tests compile JSX, Tailwind CSS, images and audio exactly like the real website.
 *
 * Author: Sahir Amaan A00489657
 */
function buildComponentWebpackConfig() {
    // react-scripts reads these when its config is loaded. FAST_REFRESH is turned off because
    // Cypress reloads the tests itself.
    process.env.NODE_ENV = 'test';
    process.env.BABEL_ENV = 'test';
    process.env.BROWSERSLIST_ENV = 'development';
    process.env.FAST_REFRESH = 'false';

    const createReactAppWebpackConfig = require('react-scripts/config/webpack.config');
    const webpackConfig = createReactAppWebpackConfig('development');

    allowImportsFromCypressFolder(webpackConfig);
    compileCypressFolderWithBabel(webpackConfig);
    useDevelopmentModeInApp(webpackConfig);

    return webpackConfig;
}

/**
 * react-scripts only allows imports from /src. This also allows the test files in /cypress.
 *
 * Author: Sahir Amaan A00489657
 */
function allowImportsFromCypressFolder(webpackConfig) {
    const moduleScopePlugin = webpackConfig.resolve.plugins.find((plugin) => Array.isArray(plugin.appSrcs));
    if (moduleScopePlugin) {
        moduleScopePlugin.appSrcs.push(CYPRESS_FOLDER);
    }
}

/**
 * react-scripts only compiles JSX inside /src. This also compiles the test files in /cypress.
 *
 * Author: Sahir Amaan A00489657
 */
function compileCypressFolderWithBabel(webpackConfig) {
    const oneOfRule = webpackConfig.module.rules.find((rule) => Array.isArray(rule.oneOf));
    const babelRule = oneOfRule.oneOf.find((rule) => rule.loader && rule.loader.includes('babel-loader') && rule.include);
    babelRule.include = [].concat(babelRule.include, CYPRESS_FOLDER);
}

/**
 * The config is built in "test" mode, but the app code expects process.env.NODE_ENV to be
 * "development" (the same fix older Cypress versions applied).
 *
 * Author: Sahir Amaan A00489657
 */
function useDevelopmentModeInApp(webpackConfig) {
    const definePlugin = webpackConfig.plugins.find((plugin) => plugin.constructor.name === 'DefinePlugin');
    if (definePlugin) {
        definePlugin.definitions['process.env'].NODE_ENV = JSON.stringify('development');
    }
}

/* ---------------------------------- CONFIG --------------------------------- */

module.exports = defineConfig({
    component: {
        indexHtmlFile: 'cypress/support/Component-Index.html',
        devServer: {
            framework: 'react',
            bundler: 'webpack',
            webpackConfig: buildComponentWebpackConfig,
        },
    },
    e2e: {
        baseUrl: 'http://localhost:8801/mikmaw-language-suite',
        setupNodeEvents(on, config) {
            // implement node event listeners here
        },
    },
});