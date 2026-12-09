# Frame

A screenshot extension for Dia and Chrome, inspired by Arc.

I missed taking screenshots in Arc and kept hoping a Dia update would bring something similar. After a few too many “maybe next update” moments, I built this.

Frame captures the visible part of a tab. You can add a gradient background, pick a browser frame, then copy or save the image. If you’ve been waiting for something like this too, give it a try.

Everything runs locally. No account, watermark, or screenshot uploads.

This is an independent project, with no affiliation to Dia, Arc, or The Browser Company.

![Frame screenshot editor with a pastel gradient, Mac Light frame, and styling controls](docs/images/02-editor.jpg)

## Features

- Capture from the toolbar or a keyboard shortcut.
- Copy or save a PNG at the capture’s original resolution.
- Adjust the background color and padding.
- Choose Clean, Mac Light, or Mac Dark frames, with optional Glass or Bezel borders.
- Save appearance preferences for your next capture.

The compact preview has a copy button and background slider. Open the editor for the other settings.

![Compact Frame preview over a sample webpage, with Copy image and a background color slider](docs/images/01-compact.jpg)

You can change the frame and background separately. Here’s Mac Dark:

![Frame editor with a Mac Dark browser frame and a dark blue-purple background](docs/images/03-dark-frame.jpg)

## Install in Dia or Chrome

Frame is currently installed manually as an unpacked extension.

1. [Download the source ZIP](https://github.com/abayoss/frame-screenshot-extension/archive/refs/heads/main.zip) and extract it. Keep the extracted folder somewhere permanent.
2. Open `dia://extensions` in Dia or `chrome://extensions` in Chrome.
3. Enable **Developer mode**, click **Load unpacked**, and select the extracted folder containing `manifest.json`.
4. Pin **Frame** from the browser’s Extensions menu.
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

This is an early version. It captures the visible part of a page, not the whole scrolling page. Region selection, annotations, blur, and resizing aren’t included.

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

[Report a bug or suggest a change](https://github.com/abayoss/frame-screenshot-extension/issues). For bugs, include your browser version, operating system, and steps to reproduce. Use sample content if you attach screenshots.

The extension uses plain JavaScript, CSS, and Manifest V3, with no build step or external runtime dependencies. Small fixes and usability improvements are welcome.

## Development

Run `node --test tests/*.test.cjs` and `node --check content.js`.

Before release, manually verify in both Chrome and Dia: toolbar and shortcut activation; copy and paste into an image-capable app; download and filename; Escape; repeated captures; keyboard focus; Retina and browser zoom; restricted pages; HTTP clipboard fallback. Browser integration and clipboard behavior have not yet been manually verified. This version is installed manually and hasn’t been released through an extension store.
