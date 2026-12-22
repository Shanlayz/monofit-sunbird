// @description Adjusts sidebars, member lists and profile cards for monospace fonts
// @version 0.1.4
// @author Shanlayz
// @platform windows-x86_64

const BASE_WIDTHS = {
   sidebar: 264,
   member: 240,
   profile: 300,
};

const PRESETS = {
   compact: { sidebar: 16, member: 16, profile: 12 },
   balanced: { sidebar: 40, member: 32, profile: 24 },
   wide: { sidebar: 80, member: 64, profile: 40 },
};

function applyPreset(value) {
   const preset = PRESETS[value];
   if (!preset) return;
   settings.sidebarExtra = preset.sidebar;
   settings.memberExtra = preset.member;
   settings.profileExtra = preset.profile;
}

function customPreset() {
   settings.preset = "custom";
}

const settings = phoenix.settings.define({
   notice: {
      type: "notice",
      title: "Monospace layout companion",
      description: "Changes layout only, not your font or colors. With an active .theme.css theme, use Copy layout CSS and paste it into Quick CSS instead of live mode.",
   },
   enabled: {
      type: "switch",
      title: "Enable live layout",
      description: "Applies automatically when no .theme.css theme is active",
      default: true,
      onChange() {
         applyLayout();
      },
   },
   preset: {
      type: "select",
      title: "Layout preset",
      options: [
         { value: "compact", label: "Compact" },
         { value: "balanced", label: "Balanced" },
         { value: "wide", label: "Wide" },
         { value: "custom", label: "Custom" },
      ],
      default: "balanced",
      onChange(value) {
         applyPreset(value);
         applyLayout();
      },
   },
   sidebarExtra: {
      type: "slider",
      title: "Channel sidebar extra width",
      description: "Added to Discord's normal 264 px minimum",
      min: 0,
      max: 320,
      step: 4,
      default: 40,
      onChange() {
         customPreset();
         applyLayout();
      },
   },
   memberExtra: {
      type: "slider",
      title: "Member list extra width",
      description: "Added to the normal 240 px member list",
      min: 0,
      max: 160,
      step: 4,
      default: 32,
      onChange() {
         customPreset();
         applyLayout();
      },
   },
   profileExtra: {
      type: "slider",
      title: "Profile card extra width",
      description: "Added to the normal 300 px profile card",
      min: 0,
      max: 120,
      step: 4,
      default: 24,
      onChange() {
         customPreset();
         applyLayout();
      },
   },
   serverTooltipMinWidth: {
      type: "slider",
      title: "Server tooltip minimum width",
      description: "Leaves room for six-digit member counts in server tooltips",
      min: 160,
      max: 400,
      step: 10,
      default: 240,
      onChange() {
         customPreset();
         applyLayout();
      },
   },
   applyNow: {
      type: "button",
      title: "Apply layout now",
      description: "Reapply the current settings and report the result in the console",
      onPress() {
         applyLayout();
         phoenix.ui.toast(liveApplied ? "MonoFit layout applied" : "MonoFit did not apply. Check the console.");
      },
   },
   copyCss: {
      type: "button",
      title: "Copy layout CSS",
      description: "Theme-safe: paste the generated rules into Sunbird's Quick CSS overlay",
      onPress() {
         phoenix.ui.copy(generateCss());
         phoenix.ui.toast("MonoFit layout CSS copied. Paste it at the end of your Quick CSS.");
      },
   },
   reset: {
      type: "button",
      title: "Reset to Balanced",
      onPress() {
         settings.preset = "balanced";
         applyPreset("balanced");
         settings.enabled = true;
         applyLayout();
      },
   },
   openThemes: {
      type: "button",
      title: "Open themes folder",
      onPress() {
         phoenix.themes.openThemesDir();
      },
   },
});

let liveApplied = false;
let themeWarningShown = false;

function boundedExtra(value, maximum) {
   const number = Number(value);
   if (!Number.isFinite(number)) return 0;
   return Math.max(0, Math.min(maximum, Math.round(number)));
}

function generateCss() {
   const sidebar = BASE_WIDTHS.sidebar + boundedExtra(settings.sidebarExtra, 320);
   const member = BASE_WIDTHS.member + boundedExtra(settings.memberExtra, 160);
   const profile = BASE_WIDTHS.profile + boundedExtra(settings.profileExtra, 120);
   return `/* MonoFit: layout only, no color or font overrides. */
#sidebar-nav {
   min-width: ${sidebar}px;
}

#member-list-aside {
   min-width: ${member}px;
}

#member-list {
   width: 100%;
}

#profile-popout {
   min-width: ${profile}px;
}

/* The member-count row is added after Discord measures the tooltip. */
#layers-tips #mana-tooltip-of\\:* {
   min-width: ${boundedExtra(settings.serverTooltipMinWidth, 400)}px;
}

/* Server-list labels need more than 48 px with monospace, and 64 px still fits the 72 px rail. */
#sunbird-server-list-button-*,
#sunbird-server-list-ghost-* {
   width: 64px;
}
`;
}

function activeTheme() {
   try {
      return phoenix.themes.list().find(theme => theme.active) || null;
   } catch (error) {
      phoenix.log.debug(`MonoFit could not inspect themes: ${error instanceof Error ? error.message : String(error)}`);
      return null;
   }
}

function applyLayout() {
   try {
      if (!phoenix.themes.supported()) {
         phoenix.log.warn("MonoFit: element rules are not supported on this Discord build");
         return;
      }

      // setCss replaces an active theme. Never take one over just to change widths.
      const active = activeTheme();
      if (active) {
         if (settings.enabled && !themeWarningShown) {
            phoenix.ui.toast(`MonoFit live mode is paused while ${active.name} is active. Use Copy layout CSS with Quick CSS instead.`);
            themeWarningShown = true;
         }
         return;
      }
      themeWarningShown = false;

      if (!settings.enabled) {
         if (liveApplied) {
            phoenix.themes.clear();
            liveApplied = false;
         }
         return;
      }

      // Quick CSS is a separate persisted overlay. Keep it in the ephemeral CSS.
      const quickCss = phoenix.themes.quickCss();
      const css = `${quickCss.trim()}\n${generateCss()}`;
      liveApplied = phoenix.themes.setCss(css);
      if (liveApplied) {
         phoenix.log.info("MonoFit layout applied");
      } else {
         phoenix.log.warn("MonoFit: this build accepted no layout rules");
      }
   } catch (error) {
      phoenix.log.error(`MonoFit could not apply layout: ${error instanceof Error ? error.message : String(error)}`);
   }
}

async function initialiseLayout() {
   for (let attempt = 0; attempt < 20 && !phoenix.themes.supported(); attempt += 1) {
      await phoenix.sleep(100);
   }
   applyLayout();
}

const layoutReady = initialiseLayout();
