import { execSync } from "node:child_process";
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const distDir = join(projectRoot, "dist-single");
const productsDir = join(projectRoot, "public", "products");
const outputHtmlPath = resolve(projectRoot, "..", "InventoriKu.html");

execSync("npx vite build --config vite.singlefile.config.ts", {
  cwd: projectRoot,
  stdio: "inherit",
});

const indexHtml = readFileSync(join(distDir, "index.html"), "utf8");
const assetsDir = join(distDir, "assets");
const assetFiles = readdirSync(assetsDir);

let cssBundle = "";
let jsBundle = "";

for (const file of assetFiles) {
  const fullPath = join(assetsDir, file);
  if (file.endsWith(".css")) {
    cssBundle += readFileSync(fullPath, "utf8");
  } else if (file.endsWith(".js")) {
    jsBundle += readFileSync(fullPath, "utf8");
  }
}

// Embed all 30 local product photos as base64 data URIs so file:// works 100% offline
const photoMap = new Map();
if (existsSync(productsDir)) {
  for (const file of readdirSync(productsDir)) {
    if (
      file.endsWith(".jpg") ||
      file.endsWith(".jpeg") ||
      file.endsWith(".png")
    ) {
      const b64 = readFileSync(join(productsDir, file)).toString("base64");
      const mime = file.endsWith(".png") ? "image/png" : "image/jpeg";
      photoMap.set(`/products/${file}`, `data:${mime};base64,${b64}`);
    }
  }
}

const photoMapJson = JSON.stringify(Object.fromEntries(photoMap));

// Inject a tiny runtime photo resolver so `/products/prd-XX.jpg` resolves to embedded base64
// even for dynamically constructed paths like `/products/${def.id}.jpg`
const photoPatchScript = `
(function(){
  var map = ${photoMapJson};
  var desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  if (desc && desc.set) {
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      get: function() { return desc.get.call(this); },
      set: function(val) {
        if (typeof val === "string" && map[val]) {
          desc.set.call(this, map[val]);
          return;
        }
        desc.set.call(this, val);
      },
      configurable: true
    });
  }
  var origSetAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function(name, val) {
    if (this.tagName === "IMG" && name === "src" && typeof val === "string" && map[val]) {
      return origSetAttr.call(this, name, map[val]);
    }
    return origSetAttr.call(this, name, val);
  };
})();
`;

// Also inline favicon SVG
const faviconPath = join(projectRoot, "public", "favicon.svg");
const faviconDataUri = existsSync(faviconPath)
  ? `data:image/svg+xml;base64,${readFileSync(faviconPath).toString("base64")}`
  : "";

const safeCss = cssBundle.replaceAll("</style>", "<\\/style>");
const safeJs = jsBundle.replaceAll("</script>", "<\\/script>");

let finalHtml = indexHtml
  .replace(/<link[^>]*rel="stylesheet"[^>]*href="[^"]*\.css"[^>]*>/gu, "")
  .replace(
    /<script[^>]*type="module"[^>]*src="[^"]*\.js"[^>]*><\/script>/gu,
    ""
  )
  .replace(/href="\.?\/favicon\.svg"/gu, `href="${faviconDataUri}"`);

finalHtml = finalHtml.replace(
  "</head>",
  () =>
    `<style>${safeCss}</style>\n<script>${photoPatchScript}</script>\n</head>`
);

finalHtml = finalHtml.replace(
  "</body>",
  () => `<script>${safeJs}</script>\n</body>`
);

writeFileSync(outputHtmlPath, finalHtml, "utf8");
rmSync(distDir, { recursive: true, force: true });

const sizeKb = (Buffer.byteLength(finalHtml, "utf8") / 1024).toFixed(1);
console.log(`STANDALONE_HTML=${outputHtmlPath}`);
console.log(`SIZE_KB=${sizeKb}`);
console.log(`EMBEDDED_PHOTOS=${photoMap.size}`);
