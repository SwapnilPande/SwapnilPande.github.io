module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  skippedContentGlobs: ["_site/assets/**/*.html"],
  // home.js builds these class names at runtime (`bar r${row}`)
  safelist: ["r1", "r2"],
  // home.js sets data-beat to a number at runtime; keep every [data-beat=…] rule
  dynamicAttributes: ["data-beat"],
};
