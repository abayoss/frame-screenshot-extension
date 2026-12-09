# Frame — Screenshot extension for Dia & Chrome

**An Arc-inspired screenshot workflow for the browser you use now.**

I kept hoping the next Dia update would bring the screenshot workflow I missed from Arc. Eventually, “maybe next update” got a little old. So I made a small extension to make my own screenshots a little nicer in the meantime.

Frame captures your visible tab, adds a background and an optional browser frame, and lets you copy or save a PNG. A small community project, built around a thing I wanted to use. If you’ve been missing that workflow too, I hope it helps.

Works with **Dia Browser and Google Chrome**. No account, watermark, or screenshot uploads. Independent project; not affiliated with Dia, Arc, or The Browser Company.

![Frame screenshot editor with a pastel gradient, Mac Light frame, and styling controls](docs/images/02-editor.jpg)

## What you can do

- **Capture and copy quickly.** Click the extension icon or use a keyboard shortcut, then copy from the compact preview.
- **Give screenshots a little breathing room.** Adjust the gradient background and choose small, medium, or large padding.
- **Choose your frame.** Clean, Mac Light, or Mac Dark, with Default, Glass, or Bezel finishes.
- **Keep the detail.** PNG exports preserve the capture’s native resolution, including Retina displays.
- **Keep it local.** Screenshot processing happens on your computer. Only appearance preferences are saved.

### A quick capture

The compact preview puts Copy image and the background slider within reach. Open the editor when you want more control.

![Compact Frame preview over a sample webpage, with Copy image and a background color slider](docs/images/01-compact.jpg)

### Or a darker finish

Switch the frame and background independently. Your appearance choices are remembered for the next capture.

![Frame editor with a Mac Dark browser frame and a dark blue-purple background](docs/images/03-dark-frame.jpg)

## Install in Dia or Chrome

Frame is currently installed manually as an unpacked extension.

1. [Download the source ZIP](https://github.com/abayoss/frame-screenshot-extension/archive/refs/heads/main.zip) and extract it. Keep the extracted folder somewhere permanent.
2. Open `dia://extensions` in Dia or `chrome://extensions` in Chrome.
3. Enable **Developer mode**, click **Load unpacked**, and select the extracted folder containing `manifest.json`.
4. Pin **Frame — Screenshot** from the browser’s Extensions menu.
5. Open a normal website and click the Frame icon.

To update, replace the files in the same folder, click **Reload** on the extension card, and refresh your website tab.

## Shortcuts

| Action | Mac | Windows / Linux |
| --- | --- | --- |
| Capture visible tab | Cmd+Shift+2 | Ctrl+Shift+2 |
| Copy PNG while preview is open | Cmd+C | Ctrl+C |
| Save PNG while preview is open | Cmd+S | Ctrl+S |
| Close preview | Escape | Escape |

If the capture shortcut is already taken, change it at `dia://extensions/shortcuts` or `chrome://extensions/shortcuts`. Clicking the toolbar icon again also closes an existing preview.

## Current limits

This is an early MVP. It captures the **visible viewport**, with optional decorative browser chrome. It does not capture a full scrolling page or offer region selection, annotations, blur, or resizing.

Browser settings, extension stores, and other protected pages cannot show the preview. Try a regular website if the icon shows a `!` badge. Clipboard writes can be unavailable on insecure HTTP pages or under browser policy; use Cmd/Ctrl+S to save a PNG instead.

The page preview cannot anchor to the exact toolbar icon position. Rounded output corners intentionally clip the extreme corner pixels.

## Privacy and permissions

No analytics, external runtime services, remote code, or broad host permissions. Screenshots are processed in memory and are never uploaded or saved by the extension. Copy writes to your clipboard; Save downloads a file at your request.

| Permission | Why Frame needs it |
| --- | --- |
| `activeTab` | Capture the active tab after you invoke Frame |
| `scripting` | Show the local preview and controls on that tab |
| `clipboardWrite` | Copy your PNG; no clipboard reading |
| `storage` | Remember background, frame, finish, and padding preferences |

The preview stylesheet is bundled as a web-accessible extension resource. Read the [privacy policy](store/PRIVACY.md) for details.

## Feedback and contributions

Missing that screenshot workflow too? [Share a bug or an idea](https://github.com/abayoss/frame-screenshot-extension/issues). For bugs, include your browser version, operating system, and steps to reproduce. Use sample content if you attach screenshots.

The extension uses plain JavaScript, CSS, and Manifest V3, with no build step or external runtime dependencies. Small fixes and usability improvements are welcome.

## Validation

Run `node --test tests/*.test.cjs` and `node --check content.js`.

Before release, manually verify in both Chrome and Dia: toolbar and shortcut activation; copy and paste into an image-capable app; download and filename; Escape; repeated captures; keyboard focus; Retina and browser zoom; restricted pages; HTTP clipboard fallback. Browser integration and clipboard behavior have not yet been manually verified. This is an unpacked MVP, not a store-release-certified build.
