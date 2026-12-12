"use strict";
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist");
function copy(source, target) {
  if (fs.statSync(source).isDirectory()) {
    fs.mkdirSync(target, { recursive: true });
    fs.readdirSync(source).forEach((name) =>
      copy(path.join(source, name), path.join(target, name)),
    );
  } else fs.copyFileSync(source, target);
}
fs.mkdirSync(output, { recursive: true });
["index.html", "styles.css", "app.js", "music.js", "assets"].forEach((name) =>
  copy(path.join(root, name), path.join(output, name)),
);
fs.writeFileSync(path.join(output, ".nojekyll"), "");
console.log(
  "Built For Thulaa in dist/. All assets are self-hosted; no runtime dependencies.",
);
