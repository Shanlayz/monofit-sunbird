# Changelog

All notable changes to MonoFit are documented here.

## [0.1.6] - 2026-12-30

- Replace native sliders with numeric fields to avoid a suspected Windows settings crash.
- Preserve custom widths across presets and apply the tooltip width independently.

## [0.1.5] - 2026-12-22

### Changed

- Increase the default server tooltip minimum width from 240 px to 400 px so member-count rows fit larger monospace fonts and zoom levels.
- Raise the tooltip width cap from 400 px to 600 px and update its regression test.

## [0.1.4] - 2026-12-22

### Fixed

- Retry layout application while Sunbird's theme hooks initialize, preventing startup timing from leaving live mode unapplied.
- Add **Apply layout now** to force the current settings and report the result in the console.
- Add startup-retry and manual-application regression tests.

## [0.1.3] - 2026-12-22

### Changed

- Increase the channel sidebar custom width cap from 160 px to 320 px, allowing a 584 px minimum sidebar width for wider monospace layouts.
- Add a regression test covering the new cap and generated width.

## [0.1.2] - 2026-12-22

### Fixed

- Prevent six-digit online and total member counts from overflowing server tooltip borders by adding a configurable minimum width, defaulting to 240 px and adjustable from 160–400 px.
- Add a regression test for the member-count tooltip selector and custom width setting.

## [0.1.1] - 2026-12-21

### Fixed

- Widen server-list buttons, including Read All, from 48 px to 64 px so their labels fit monospace fonts while remaining inside the 72 px server rail.
- Add a regression test covering normal and text-only server-list button selectors.

## [0.1.0] - 2026-12-21

### Added

- Initial JavaScript plugin for Windows x86-64 Sunbird Phoenix.
- Channel sidebar, member-list, and profile-card width adjustments.
- Compact, Balanced, Wide, and Custom layouts.
- Live layout when no `.theme.css` theme is active.
- Active-theme protection and generated CSS export for Quick CSS.
