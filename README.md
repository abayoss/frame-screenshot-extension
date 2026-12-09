# Frame — Screenshot MVP

Capture the full visible page, with a curated smooth gradient background, continuous squircle-style corners, and a soft shadow. Everything runs locally; screenshots are never uploaded or stored by the extension.

## Load unpacked

1. Open `chrome://extensions` in Chrome, or `dia://extensions` in Dia.
2. Enable **Developer mode**, choose **Load unpacked**, and select this project folder.
3. Pin **Frame — Screenshot** from the extensions menu.
4. Open a regular website and click the toolbar icon, or press **Cmd+Shift+2** (Mac) / **Ctrl+Shift+2** (Windows/Linux).
5. Use the **Copy** icon or the adjacent **Expand** icon. Expand toggles a full-window preview; **Escape** or the close button closes either view. The preview receives keyboard focus after appearing.

If the shortcut is occupied, assign it in `chrome://extensions/shortcuts` (Dia: `dia://extensions/shortcuts`). Reload the extension after changing its files.

## MVP behavior

- Captures the entire visible tab viewport, not the full scrolling document or browser chrome.
- Expanded view uses a large centered preview and a compact translucent glass dock along the bottom. Color, browser frame, padding, finish, Copy, Collapse, and Close share one row. On narrow screens the dock scrolls horizontally.
- Starts as a compact top-right popover showing the screenshot, Copy/Expand icons, and a small close button. Copy image spans the compact header. A live color strip, Expand, and Close share the bottom row. No watermark is added. A short entrance animation suggests opening from the browser toolbar; reduced-motion preferences disable it. The page overlay cannot anchor to the exact browser toolbar icon location.
- Expand the preview and drag the continuous color strip to move through nine designed gradients, from pearl and peach–rose through cyan–lavender and blue–violet to plum and midnight. Matching color stops interpolate together, with one subtle glow and no grain. The choice updates live and is remembered. Choose **Clean**, **Mac Light**, or **Mac Dark** beneath the background swatches. macOS uses a distinct 56 CSS pixel light Safari-style toolbar with traffic lights, pill-shaped control groups, centered address field, share, and tab icons. Choose Mac Light or Mac Dark independently of the background preset. The address field uses neutral text rather than your actual URL. The separate visual Style picker offers **Default**, **Glass**, and **Bezel**. Glass adds a translucent highlighted rim; Bezel adds a dark rim. Both sit outside the capture and work with any browser header. Background, browser frame, and finish choices are remembered locally.
- Every frame uses the same output dimensions, reserving space for the browser toolbar. Clean centers the screenshot in that space; switching frames preserves screenshot size and aspect ratio.
- Style changes repaint a display-sized canvas from the decoded capture without PNG encoding. Copy/download encodes at the original capture resolution, with a small per-preview export cache.
- Curated background frame with Compact (24), Balanced (48, default), or Spacious (80) CSS pixels of padding. Padding is remembered locally and preserves the screenshot proportions. Export preserves the capture's native pixel resolution, including Retina displays.
- Copy: **Cmd/Ctrl+C**, shows “Copied!” and closes after success.
- Download (keyboard only): **Cmd/Ctrl+S**, saves `screenshot-YYYY-MM-DD-HHmmss.png`; keeps preview open.
- Clicking the extension icon again closes an existing preview.
- No region selection, resizing, zoom controls, or annotations in this MVP.

## Permissions and limitations

- `activeTab`: captures only after your explicit action.
- `scripting`: injects the preview into the current page.
- `clipboardWrite`: copies PNG images. No clipboard reading.
- `storage`: remembers only the selected background, browser frame, and finish, never screenshots.
- No broad host permissions, analytics, CDN dependencies, or build step. `overlay.css` is a public extension resource so the isolated preview can load its stylesheet.
- Browser settings pages, the extension store, and other protected pages cannot host the preview. A `!` badge and toolbar tooltip explain a capture failure; try a normal website.
- Clipboard writes may be unavailable on insecure HTTP pages or under browser policy. Download remains available with **Cmd/Ctrl+S**.
- PNG corners use a continuous superellipse approximation of iOS-style curves, so the extreme corner pixels are clipped for styling.

## Validation

Run `node --test tests/*.test.cjs` and `node --check content.js`.

Before release, manually verify in both Chrome and Dia: toolbar and shortcut activation; copy and paste into an image-capable app; download and filename; Escape; repeated captures; keyboard focus; Retina and browser zoom; restricted pages; HTTP clipboard fallback. Browser integration and clipboard behavior have not yet been manually verified. This is an unpacked MVP, not a store-release-certified build.
