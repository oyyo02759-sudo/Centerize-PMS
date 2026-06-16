"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vite_1 = require("@tailwindcss/vite");
const plugin_react_1 = require("@vitejs/plugin-react");
const path_1 = require("path");
const vite_2 = require("vite");
exports.default = (0, vite_2.defineConfig)(() => {
    return {
        plugins: [(0, plugin_react_1.default)(), (0, vite_1.default)()],
        resolve: {
            alias: {
                '@': path_1.default.resolve(__dirname, '.'),
            },
        },
        server: {
            hmr: process.env.DISABLE_HMR !== 'true',
            watch: process.env.DISABLE_HMR === 'true' ? null : {},
        },
    };
});
//# sourceMappingURL=vite.config.js.map