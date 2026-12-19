// Writes packages/ from src/. With --check, only reports whether it is up to date.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file));
const check = process.argv.includes("--check");
const {version, license, homepage, repository, bugs} = JSON.parse(read("package.json"));

const colours = [
	{id: "green", name: "VT100 Green", themeColor: "#040804"},
	{id: "amber", name: "VT100 Amber", themeColor: "#0a0600"},
];

const fonts = [
	{
		file: "vt323-latin.woff2",
		range: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
	},
	{
		file: "vt323-latin-ext.woff2",
		range: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
	},
];

// Installed with `thelounge install`, the font is under packages/. Copied into
// public/themes/, it is next to the stylesheet. The browser tries both.
const fontFace = (pkg) =>
	fonts
		.map(
			({file, range}) => `@font-face {
	font-family: VT323;
	font-display: swap;
	src:
		url("../packages/${pkg}/${file}") format("woff2"),
		url("${file}") format("woff2");
	unicode-range: ${range};
}
`
		)
		.join("\n");

// Text in the same colour as its background is a spoiler: keep it hidden until
// it is selected.
const spoilers = `/* Spoilers: same text and background colour, readable when selected */
${Array.from({length: 99}, (_, n) => `.irc-fg${n}.irc-bg${n}`).join(",\n")} {
	background: var(--vt-phosphor) !important;
	color: var(--vt-phosphor) !important;
}
`;

const stale = [];

function write(file, content) {
	const path = join(root, file);
	const data = Buffer.from(content);

	if (existsSync(path) && readFileSync(path).equals(data)) {
		return;
	}

	stale.push(file);

	if (!check) {
		mkdirSync(dirname(path), {recursive: true});
		writeFileSync(path, data);
	}
}

for (const {id, name, themeColor} of colours) {
	const pkg = `thelounge-theme-vt100-${id}`;
	const dir = `packages/${pkg}`;
	const fontFiles = fonts.map(({file}) => file);

	const css = [
		`/*! ${name} for The Lounge, v${version}. MIT. Generated from src/, do not edit. */\n`,
		fontFace(pkg),
		read(`src/${id}.css`),
		read("src/vt100.css"),
		spoilers,
	].join("\n");

	const manifest = {
		name: pkg,
		version,
		description: `A plain 1990s VT100 terminal in ${id}, as a theme for The Lounge`,
		main: "package.json",
		files: ["theme.css", "*.woff2", "OFL.txt"],
		thelounge: {
			name,
			type: "theme",
			css: "theme.css",
			themeColor,
			files: fontFiles,
			supports: ">=4.5.0",
		},
		keywords: ["thelounge", "thelounge-theme", "vt100", "terminal", "retro"],
		license,
		homepage,
		repository: {...repository, directory: dir},
		bugs,
	};

	write(`${dir}/package.json`, JSON.stringify(manifest, null, "\t") + "\n");
	write(`${dir}/theme.css`, css);
	write(`${dir}/README.md`, `# ${name}\n\n${manifest.description}.\n\nHow to install and adjust it: ${homepage}\n`);
	write(`${dir}/LICENSE`, read("LICENSE"));

	for (const file of [...fontFiles, "OFL.txt"]) {
		write(`${dir}/${file}`, read(`src/fonts/${file}`));
	}
}

if (check && stale.length) {
	console.error(`Out of date, run "npm run build":\n  ${stale.join("\n  ")}`);
	process.exit(1);
}

console.log(stale.length ? `Wrote ${stale.length} files` : "Up to date");
