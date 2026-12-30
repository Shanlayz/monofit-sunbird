# MonoFit for Sunbird Phoenix

**Windows x86-64** · JavaScript · Sunbird for Discord Phoenix

MonoFit gives long names and controls more room when you use Cascadia Mono, JetBrains Mono or another wide font. Start with **Balanced**, then adjust individual panels in the plugin settings.

It changes layout only. It does not select a font, alter colors, or require native-code, gateway, network, or Discord API permissions.

[Install](#install) · [Download v0.1.6](https://github.com/Shanlayz/monofit-sunbird/releases/tag/v0.1.6) · [Report an issue](https://github.com/Shanlayz/monofit-sunbird/issues) · [Changelog](CHANGELOG.md) · [More Sunbird projects](https://github.com/Shanlayz/sunbird#projects-by-shanlayz)

> [!TIP]
> Using the [QuickCSS editor](https://github.com/Shanlayz/sunbird/blob/main/docs/quickcss.md)? Turn off **Enable live layout** and use **Copy layout CSS** to keep the editor in control of your layout.

## Features

- **Channel sidebar:** increases the minimum width while preserving larger manually resized widths. Voice and account panels benefit automatically because they sit inside the sidebar.
- **Member list:** widens `#member-list-aside` and makes `#member-list` fill it.
- **Profile cards:** increases the minimum width of `#profile-popout`.
- **Server-list buttons:** widens buttons such as Read All from 48 px to 64 px, still within the 72 px server rail, so labels fit monospace fonts.
- **Server tooltips:** sets a minimum width. Some Phoenix builds still clip long counts. [Member Count (Stacked)](https://github.com/Shanlayz/sunbird/releases/tag/member-count-stacked-v1.3.0) puts each count on its own line.
- **Presets and custom widths:** choose Compact, Balanced, Wide, or tune each panel independently.
- **Reliable application:** retries while Sunbird's theme hooks initialize, and includes **Apply layout now** to force the current settings and report the result in the console.
- **Theme-safe operation:** pauses live mode instead of replacing an active `.theme.css` theme, with a Copy layout CSS option for Quick CSS.

MonoFit uses stable selectors identified through Sunbird Phoenix's Elements recording. Account-specific avatar, message, and generated row IDs are deliberately not used.

## Requirements

- Sunbird Discord Phoenix on **Windows x86-64**.
- A Sunbird/Discord build that supports element rules.
- Optionally, a monospace main font selected through Font Changer or your theme. MonoFit does not change the font itself.

## Install

For updates, add `Shanlayz/sunbird-plugins` in **Sunbird → Plugin Catalog → Add Repository** and install MonoFit there. The manual alternative is below.

### Install from a URL

1. Open **Settings → Sunbird → Plugins → + URL**.
2. Paste:

   ```text
   https://raw.githubusercontent.com/Shanlayz/monofit-sunbird/refs/tags/v0.1.6/monofit.js
   ```

3. Enable **MonoFit** and open its settings.
4. Start with **Balanced**, then edit a numeric width and press Enter to save it.

You can also download `monofit.js` from the release and install it through **+ File**.

## Presets

| Preset | Sidebar extra | Member-list extra | Profile-card extra |
| --- | ---: | ---: | ---: |
| Compact | 16 px | 16 px | 12 px |
| Balanced | 40 px | 32 px | 24 px |
| Wide | 80 px | 64 px | 40 px |

Editing a panel width activates all three saved **Custom** widths. **Reset to Balanced** reapplies Balanced and re-enables live layout while retaining your custom values. Tooltip width applies independently to every preset.

**Server tooltip minimum width** defaults to **400 px**, which leaves room for six-digit member counts at larger monospace font and zoom sizes. It can be adjusted from **160–600 px** for other layouts. The rule targets Phoenix's wildcard tooltip IDs under `#layers-tips` and does not change member-count data or text.

## Using MonoFit with a theme

Sunbird's live `setCss` API replaces the active `.theme.css` theme rather than adding independent layout rules. MonoFit therefore has two modes.

### No active `.theme.css` theme

**Enable live layout** reads the saved QuickCSS when it applies the layout. If you edit QuickCSS later, press **Apply layout now** to read it again. Turning the switch off removes MonoFit’s live override.

### An active `.theme.css` theme

Live mode pauses automatically so MonoFit cannot replace your theme. To use MonoFit with that theme:

1. Press **Copy layout CSS** in MonoFit's settings.
2. Open **Settings → Sunbird → Themes → Edit QuickCSS** in the editor build.
3. Paste the copied rules **at the end** of your existing Quick CSS.
4. Save the Quick CSS.

After changing MonoFit's preset or widths, copy and replace its generated rules in Quick CSS again. Existing Quick CSS does not update automatically. The copied CSS contains layout rules only and does not include your theme or existing Quick CSS.

## Permissions and privacy

MonoFit requests no special Sunbird permissions. It has no native helper, performs no network requests, reads no messages or account data, and does not modify Discord API traffic.

## Development

The plugin is a single JavaScript file with no build step or runtime dependencies.

```sh
npm test
```

Or run the tests directly:

```sh
node --test test/monofit.test.js
```

The test suite covers generated CSS, presets, custom widths, reset behavior, Quick CSS preservation, active-theme protection, unsupported builds, the 64 px server-list button regression, and six-digit member-count tooltip sizing.

## Reporting layout issues

Open an issue with:

- Your Sunbird version and Discord Phoenix build.
- The affected panel and your selected MonoFit preset.
- Whether a `.theme.css` theme is active.
- A screenshot or relevant Elements path, with private names, messages, and account-specific IDs removed.

Discord can change its element hierarchy between releases, so some selectors may need adjustment after an update.

## License

[GPL-3.0-or-later](LICENSE).
