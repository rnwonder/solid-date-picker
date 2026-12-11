// ../solid-date-picker/tailwind.config.js does require("daisyui"), which Node
// resolves from ../solid-date-picker/node_modules. The React package must build
// without the Solid package's dependencies installed (CI installs only this
// package), so resolve "daisyui" from this package instead. daisyUI is one of
// this package's devDependencies. Load this file before that config.
const Module = require("node:module");

const daisyui = Module.createRequire(__filename).resolve("daisyui");
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === "daisyui") return daisyui;
  return resolveFilename.call(this, request, ...rest);
};
