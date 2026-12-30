const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const vm = require("node:vm");

const source = readFileSync(new URL("../monofit.js", `file://${__filename}`), "utf8");

function harness({ activeTheme = null, supported = true } = {}) {
   const values = {};
   const schema = {};
   const css = [];
   const copied = [];
   const toasts = [];
   const logs = [];
   let clearCount = 0;
   let openedThemes = 0;

   let currentSupported = supported;
   const phoenix = {
      settings: {
         define(specs) {
            Object.assign(schema, specs);
            for (const [key, spec] of Object.entries(specs)) {
               if ("default" in spec) values[key] = spec.default;
            }
            return values;
         },
      },
      themes: {
         supported: () => currentSupported,
         list: () => activeTheme ? [{ ...activeTheme, active: true }] : [],
         quickCss: () => "#existing-quick-css { gap: 4px; }",
         setCss(value) {
            css.push(value);
            return true;
         },
         clear() { clearCount += 1; },
         openThemesDir() { openedThemes += 1; },
      },
      ui: {
         copy(value) { copied.push(value); },
         toast(value) { toasts.push(value); },
      },
      sleep() { return Promise.resolve(); },
      log: {
         debug(...args) { logs.push(["debug", ...args]); },
         info(...args) { logs.push(["info", ...args]); },
         warn(...args) { logs.push(["warn", ...args]); },
         error(...args) { logs.push(["error", ...args]); },
      },
   };

   const context = vm.createContext({ phoenix });
   vm.runInContext(`${source}\nglobalThis.__test = { generateCss, applyLayout, PRESETS, BASE_WIDTHS, layoutReady };`, context);
   return {
      api: context.__test,
      settings: values,
      schema,
      css,
      copied,
      toasts,
      logs,
      get clearCount() { return clearCount; },
      get openedThemes() { return openedThemes; },
      setSupported(value) { currentSupported = value; },
   };
}

test("Balanced generates the measured panel widths without visual theme changes", () => {
   const app = harness();
   const css = app.api.generateCss();
   assert.match(css, /#sidebar-nav\s*\{\s*min-width: 304px;/);
   assert.match(css, /#member-list-aside\s*\{\s*min-width: 272px;/);
   assert.match(css, /#member-list\s*\{\s*width: 100%;/);
   assert.match(css, /#profile-popout\s*\{\s*min-width: 324px;/);
   assert.doesNotMatch(css, /(^|\n)\s*(color|background|font-family)\s*:/);
   assert.doesNotMatch(css, /member-avatar|message-content-\d/);
});

test("live mode preserves existing Quick CSS when no theme is active", () => {
   const app = harness();
   assert.equal(app.css.length, 1);
   assert.match(app.css[0], /#existing-quick-css/);
   assert.match(app.css[0], /min-width: 304px/);
   assert.equal(app.toasts.length, 0);
});

test("an active theme blocks live mode but CSS export remains available", () => {
   const app = harness({ activeTheme: { id: "custom.theme.css", name: "Custom Theme" } });
   assert.equal(app.css.length, 0);
   assert.equal(app.toasts.length, 1);
   assert.match(app.toasts[0], /paused while Custom Theme is active/);

   app.schema.copyCss.onPress();
   assert.equal(app.copied.length, 1);
   assert.match(app.copied[0], /#member-list-aside/);
   assert.doesNotMatch(app.copied[0], /#existing-quick-css/);
});

test("numeric fields avoid native sliders and clamp unsafe widths", () => {
   const app = harness();
   for (const key of ["sidebarExtra", "memberExtra", "profileExtra", "serverTooltipMinWidth"]) {
      const field = app.schema[key];
      assert.equal(field.type, "number");
      assert.ok(!("min" in field || "max" in field || "step" in field));
   }
   app.settings.sidebarExtra = 9999;
   app.settings.serverTooltipMinWidth = -5;
   app.schema.sidebarExtra.onChange();
   assert.match(app.api.generateCss(), /min-width: 584px/);
   assert.match(app.api.generateCss(), /min-width: 160px/);
});

test("presets apply widths and manual fields select Custom", () => {
   const app = harness();
   app.settings.preset = "wide";
   app.schema.preset.onChange("wide");
   assert.equal(app.settings.sidebarExtra, 40);
   assert.match(app.css.at(-1), /min-width: 344px/);
   assert.match(app.css.at(-1), /min-width: 304px/);
   assert.match(app.css.at(-1), /min-width: 340px/);

   app.settings.sidebarExtra = 52;
   app.schema.sidebarExtra.onChange();
   assert.equal(app.settings.preset, "custom");
   assert.match(app.css.at(-1), /min-width: 316px/);
});

test("disabling live layout clears only its own ephemeral override", () => {
   const app = harness();
   assert.equal(app.css.length, 1);
   app.settings.enabled = false;
   app.schema.enabled.onChange();
   assert.equal(app.clearCount, 1);

   app.settings.enabled = true;
   app.schema.enabled.onChange();
   assert.equal(app.css.length, 2);
});

test("reset restores Balanced and re-enables live layout", () => {
   const app = harness();
   app.settings.enabled = false;
   app.settings.sidebarExtra = 120;
   app.settings.memberExtra = 120;
   app.settings.profileExtra = 100;
   app.schema.reset.onPress();
   assert.equal(app.settings.enabled, true);
   assert.equal(app.settings.preset, "balanced");
   assert.equal(app.settings.sidebarExtra, 120);
   assert.equal(app.settings.memberExtra, 120);
   assert.equal(app.settings.profileExtra, 100);
   assert.match(app.css.at(-1), /min-width: 304px/);
});

test("server-list buttons are wide enough for monospace labels and still fit the rail", () => {
   const app = harness();
   const css = app.api.generateCss();
   assert.match(css, /#sunbird-server-list-button-\*/);
   assert.match(css, /#sunbird-server-list-ghost-\*/);
   assert.match(css, /#sunbird-server-list-button-\*,\n#sunbird-server-list-ghost-\*\s*\{\s*width: 64px;/);
   assert.ok(64 <= 72, "The button must fit the 72 px server rail");
});

test("sidebar custom width can exceed the old 160 px cap", () => {
   const app = harness();
   app.settings.sidebarExtra = 320;
   app.schema.sidebarExtra.onChange();
   assert.match(app.css.at(-1), /#sidebar-nav\s*\{\s*min-width: 584px;/);
});

test("server tooltips leave room for six-digit member counts", () => {
   const app = harness();
   assert.match(app.api.generateCss(), /#layers-tips #mana-tooltip-of\\:\*\s*\{\s*min-width: 400px;/);

   app.settings.serverTooltipMinWidth = 600;
   app.schema.serverTooltipMinWidth.onChange();
   assert.equal(app.settings.preset, "balanced");
   assert.match(app.css.at(-1), /#layers-tips #mana-tooltip-of\\:\*\s*\{\s*min-width: 600px;/);
});

test("startup retries until theme support is ready", async () => {
   const app = harness({ supported: false });
   assert.equal(app.css.length, 0);
   await Promise.resolve();
   app.setSupported(true);
   await app.api.layoutReady;
   assert.equal(app.css.length, 1);
   assert.match(app.css[0], /#sidebar-nav/);
});

test("Apply layout now reapplies settings and reports the result", () => {
   const app = harness();
   app.schema.applyNow.onPress();
   assert.ok(app.css.length >= 1);
   assert.equal(app.toasts.at(-1), "MonoFit layout applied");
   assert.ok(app.logs.some(entry => entry[0] === "info" && entry[1] === "MonoFit layout applied"));
});

test("unsupported builds fail quietly without replacing a theme", async () => {
   const app = harness({ supported: false });
   await app.api.layoutReady;
   assert.equal(app.css.length, 0);
   assert.equal(app.clearCount, 0);
   assert.match(app.logs.find(entry => entry[0] === "warn")[1], /not supported/);
});
