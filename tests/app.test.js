const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("assets/styles.css", "utf8");
const js = fs.readFileSync("assets/app.js", "utf8");

test("application has no sidebar navigation", () => {
  assert.doesNotMatch(html, /sidebar|side-nav|sidenav/i);
  assert.match(html, /primary-nav/);
});

test("application exposes English and Hindi locale resources", () => {
  assert.match(js, /en:\s*\{/);
  assert.match(js, /hi:\s*\{/);
  assert.match(html, /languageButton/);
});

test("customer and task flows are present", () => {
  assert.match(html, /customerForm/);
  assert.match(html, /taskForm/);
  assert.match(js, /function addCustomer/);
  assert.match(js, /function addTask/);
  assert.match(js, /localStorage/);
});

test("prototype warns that browser storage is not a secure service", () => {
  assert.match(html, /not a secure multi-user service/);
});

test("styles support mobile layouts and reduced motion", () => {
  assert.match(css, /@media\(max-width:760px\)/);
  assert.match(css, /prefers-reduced-motion/);
});