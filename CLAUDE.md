# CLAUDE.md

## Project

`@gfazioli/mantine-wallet`: `Wallet`, a stack of cards and passes: the one you pick rises, the rest fall into a pile. Built from the `mantine-base-component` template, whose structure, build and tooling it shares.

## Commands

| Command | Purpose |
|---------|---------|
| `yarn build` | Build the npm package via Rollup |
| `yarn dev` | Start the Next.js docs dev server (port 9281) |
| `yarn test` | Full test suite (syncpack + oxfmt + typecheck + lint + jest) |
| `yarn jest` | Run only Jest unit tests |
| `yarn docgen` | Generate component API docs (docgen.json) |
| `yarn docs:build` | Build the Next.js docs site for production |
| `yarn docs:deploy` | Build and deploy docs to GitHub Pages |
| `yarn lint` | Run oxlint + Stylelint |
| `yarn format:write` | Format all files with oxfmt |
| `yarn storybook` | Start Storybook dev server |
| `yarn clean` | Remove build artifacts |
| `rm -rf ./package/dist ./docs/.next ./docs/out ./node_modules ./docs/node_modules ./package/node_modules` | Remove every build folder and install, all git-ignored, once the work is merged (`.desk.json`'s `settle`) |
| `yarn release:patch` | Bump patch version and deploy docs |
| `diny yolo` | AI-assisted commit (stage all, generate message, commit + push); it needs a TTY, so from Claude Code commit with `git commit` + `git push` |

> **Important**: After changing the public API (props, types, exports), always run `yarn clean && yarn build` before `yarn test`, because `yarn docgen` needs the fresh build output.

## Architecture

### Workspace Layout

Yarn workspaces monorepo with two workspaces: `package/` (npm package) and `docs/` (Next.js 16 documentation site).

### Package Source (`package/src/`)

- `Wallet.module.css`: every pose a card rests in, stack, out and pile. The server, a resize and a breakpoint need no JavaScript.
- `engine.ts`: `WalletEngine`, the motion. It knows nothing of React, so that a plain React twin can share it (mantine-extensions#105).
- `Wallet.tsx`: reads the children, holds the value and calls `engine.sync` after every render.
- `WalletItem.tsx`: what `WalletCard` and `WalletPass` have in common. `WalletDetails` is what opens under a card.
- `WalletMediaVariables.tsx`: the responsive props, as media queries.
- `use-wallet.ts`: the controller.

### Build Pipeline

Rollup bundles to dual ESM (`dist/esm/`) and CJS (`dist/cjs/`) with `'use client'` banner. CSS modules are hashed with `hash-css-selector` (prefix `me`). TypeScript declarations via `rollup-plugin-dts`. CSS is split into `styles.css` and `styles.layer.css` (layered version).

### Docs (`docs/`)

- `docs/data.ts` — Package metadata (name, description, repo URL, author)
- `docs/docs.mdx` — Main documentation content
- `docs/demos/` — Interactive demos using `@mantinex/demo`
- `docs/pages/index.tsx` — Assembles Shell, PageHeader, DocsTabs, and the MDX content
- `docs/styles-api/` — Styles API data for the documentation table
- `docs/docgen.json` — Auto-generated from TypeScript types (don't edit manually)

The `next.config.mjs` dynamically sets `basePath` from the repository field in `package/package.json`.

## Traps

- The style sheet owns the poses, the engine only the way there: it reads where a card was and where the new layout puts it, springs the difference to zero and takes its inline styles off. Never give a rest pose to the engine.
- `leanFor` in `engine.ts` and `--_lean` in the style sheet are one formula written twice: change both. So are `HINT` and `--_hint`, `PERSPECTIVE` and `--_perspective`.
- `readChildren` reads a card by its props (`value` and `label`), never by its type: a wrapper and a server component have another type.
- "Chosen" (`chosen`) and "out" (`out`) are two things: with `allowDeselect={false}` the stack shows a chosen card.
- The springs hold distances from the resting places, never positions: when a size changes in mid flight the places move and the distances stay.
- While the height changes the stage is held at its final height (a flex or grid parent would squeeze it), so the frame loop reads whether what the details hold has changed. The observer sets nothing from its callback in mid flight: that loops it.
- `Wallet.Details` has no element of its own around the children: one with an automatic height breaks a `ScrollArea h="100%"` in it.
- Safari holds the page where it is when something above the screen changes height on every frame: a wallet out of the screen takes its new height in one step, or the scroll to the card stops.
- `keepMounted={false}` follows the chosen card, not the one that is out: with `allowDeselect={false}` the fields of the choice must stay in the form while the stack is shown.
- Only a hand (a click, a key, a form it submits) makes the page scroll to a card, never a change of `value` or the controller. The owner of the value may answer late, so `target` waits for the card it names.
- The button of a card is beside its content, never around it: a card holds buttons and links.
- The tone (`data-tone`) must not depend on the color scheme, which the server does not know: the style sheet moves the lightness of the fill until the text reads.
- Relative colors go through `oklab`, never `oklch` or another space with a hue: Chrome 159 has no hue for a color close to gray and paints it as red (Chromium 161 is right). A gray card came out brown.
- The two shadows of a card are its siblings (the mask of a notch would cut them) and take the same tilt: a flat shadow leaves a gap beside a tilted card, and only a picture of a tilted card shows it.
- `overflow: hidden` or `filter` on `.item` would cut the focus ring and the shadow, and repaint them at every frame of the tilt.
- jsdom: `style.marginBottom = ''` does nothing there, `removeProperty` does.
- Playwright's WebKit flattens any perspective in its screenshots, so the pile looks skewed: judge it in Safari or in a `WKWebView` captured from its window.
- `docs/demos/_kit.source.ts` is the text of `_kit.tsx` for the code tabs, and a test holds them equal.
- At rest nothing runs: a test counts the pending timers and frames.

## Testing

Jest with `jsdom`, `esbuild-jest`, CSS mocked via `identity-obj-proxy`. `engine.test.ts` gives the engine a layout by hand (jsdom has none); `Wallet.test.tsx` drives the component with fake timers.

## Ecosystem

This repo is part of the Mantine Extensions ecosystem. See the workspace (the parent directory) for:
- Development checklist and cross-cutting patterns (compound components, responsive CSS, GitHub sync): the workspace's `.claude/rules/component-development.md`, which loads with this repo's files
- Update packages workflow: the workspace's `fleet-maintenance` skill
- Release process: the workspace's `/release` command
