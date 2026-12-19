# VT100 themes for The Lounge

Two plain terminal themes for [The Lounge](https://thelounge.chat), the self-hosted web IRC client. They look like a VT100 in the early 1990s: one colour on black, a bitmap font and no icons.

| Green | Amber |
|---|---|
| ![Green theme](screenshots/green.jpg) | ![Amber theme](screenshots/amber.jpg) |

- **One phosphor.** Things stand out by being dim, bright, underlined or in reverse video, never by colour. A message that mentions you is a whole line in reverse video.
- **Nicknames** get one of three intensities instead of 32 colours.
- **mIRC colours** become plain text, and coloured backgrounds become reverse video. Spoilers (same text and background colour) stay hidden until you select them. Spoilers made with hex colours are shown.
- **Characters instead of icons**: `-->` for joins, `<--` for parts, `[x]` for checkboxes. Hover over a button to see what it does.
- **The font is included** ([VT323](https://github.com/phoikoi/VT323)), so nothing is loaded from other sites.

Tested with The Lounge 4.5.2, on desktop and at phone size.

## Install

Clone this repository on the machine that runs The Lounge, then install the colour you want, or both:

```sh
git clone https://github.com/free-kittens/thelounge-theme-vt100.git
thelounge install "file:$PWD/thelounge-theme-vt100/packages/thelounge-theme-vt100-green"
thelounge install "file:$PWD/thelounge-theme-vt100/packages/thelounge-theme-vt100-amber"
```

Restart The Lounge and pick the theme under **Settings > Appearance > Theme**. To make it the default for everyone, set this in `config.js`:

```js
theme: "thelounge-theme-vt100-green",
```

### Without the installer

Copy `theme.css` from one of the packages to The Lounge's `public/themes/` folder as `vt100-green.css` or `vt100-amber.css`, and put the two `.woff2` files next to it. Restart The Lounge. The theme is then named after the file, so the default is `theme: "vt100-green"`.

## Adjust

Put any of these in **Settings > Appearance > Custom Stylesheet** (turn on advanced settings to see it):

```css
:root {
	--vt-font-size: 22px;      /* VT323 is small, the default is 20px */
	--vt-glow: none;           /* no glow around the text */
	--vt-scanlines: 0.25;      /* visible scan lines, the default is 0 */
	--vt-phosphor: #e8f0ff;    /* any other colour, such as a white tube */
}
```

## Develop

Edit the files in `src/`, then run `npm run build` to update `packages/`. There is nothing to install. `npm test` fails if `packages/` is out of date.

| File | What |
|---|---|
| `src/vt100.css` | Everything the two themes share |
| `src/green.css`, `src/amber.css` | The colour of each tube |
| `scripts/build.mjs` | Puts them together, one package per colour |

## License

[MIT](LICENSE). The VT323 font is under the [SIL Open Font License](src/fonts/OFL.txt).
