
module.exports = {
    rootDir: __dirname,
    testEnvironment: "node",

    testMatch: [
        "**/Backend/tests/integration/partidaState.integration.test.js"
    ],

    setupFiles: [
        "<rootDir>/Backend/tests/setupIntegrationEnv.js"
    ],

    maxWorkers: 1
};
