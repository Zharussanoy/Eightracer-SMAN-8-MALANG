const path = require("node:path");
const { createRequire } = require("node:module");

const requireFromProject = createRequire(path.join(process.cwd(), "package.json"));
const tailwindPostcss = requireFromProject("@tailwindcss/postcss");

module.exports = {
  plugins: [tailwindPostcss()],
};
