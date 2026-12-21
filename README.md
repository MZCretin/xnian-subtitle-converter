# Subtitle Converter

Convert SRT and WebVTT subtitle files, shift timestamps, preview the result, and download it locally.

**[Try the live online demo](https://xnian.app/files/subtitle-converter/?utm_source=github&utm_medium=referral&utm_campaign=subtitle_converter)**

Built by [XNian Studio](https://xnian.app/). Try the hosted tool immediately or download the source to run it yourself.

## Features

- Convert SRT to WebVTT and WebVTT to SRT.
- Shift the complete timeline by a positive or negative offset.
- Paste subtitle text or import a subtitle file.
- Preview and download converted subtitles.
- Keep WebVTT notes, styles, regions, and cue settings when producing WebVTT.

## Run locally

Download this repository as a ZIP, extract it, and open `index.html` in a current browser. Keep `app.js` and `styles.css` beside it. The complete application runs without a build step or CDN.

For a stable browser origin, serve the directory with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/). The same three application files can be hosted on any static web server.

## Source files

- `index.html` contains the English interface and accessible controls.
- `app.js` contains the readable browser logic, utility functions.
- `styles.css` contains the responsive layout and tool styling.
- `LICENSE` covers the application under MIT.

## Privacy

All processing runs in your browser. This standalone application includes no analytics, remote scripts, or file-upload endpoint. Files, subtitle contents, keyboard events, and test results remain on your device. Clicking the demo link visits xnian.app with GitHub referral parameters. The hosted site has its own privacy behavior.

## Browser support and limitations

Use a current Chrome, Edge, Firefox, or Safari browser. Input is limited to 5 MiB. Files must be readable as UTF-8 text. A negative offset clips cue starts at zero and discards cues ending before zero. WebVTT-specific annotations and settings are simplified when converting to SRT.

## How to use this tool

1. **Get started.** Paste subtitles or open a file, choose the output format, and enter a time offset in seconds.

## Frequently asked questions

### What happens to cues before zero?

Cues that end before zero are dropped. A cue crossing zero starts at zero.

## License

MIT © 2026 MZCretin. See [LICENSE](LICENSE).
