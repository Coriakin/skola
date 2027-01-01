# Contributing to Solskola

Bug reports, translations, accessibility feedback and exercise ideas are welcome in Swedish or English. For a bug, include the browser, device, steps to reproduce, expected result and actual result. Use invented examples and a fresh browser profile for screenshots. Keep children’s names, photos and real practice history out of issues, tests and pull requests.

By submitting original work, you agree to license it under the same [AGPL-3.0-only terms](LICENSE) as Solskola. Only submit material you have the right to share. For third-party assets, preserve the original license and attribution. Please discuss new exercises or major changes in an issue first.

Keep each pull request focused. Describe what changed and how you tested it. For interface changes, include Swedish and English text and check both portrait and landscape layouts. For new media, document the creator, source, permission or license and any edits.

## Run locally

Use Node.js 24 LTS and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. For an iPad on the same trusted Wi-Fi, run `npm run dev -- --host <Mac-LAN-IP>` and open the printed network address in Safari. This exposes the development server to the local network. Stop it with Ctrl+C after testing.

## Check your changes

Leave the development server running on port 5173. In a second terminal, run

```sh
npm run format:check
npm test
npm run build
npx playwright install webkit
npm run test:tablet
```

GitHub Actions runs these checks on pull requests and pushes to main. It starts its own Vite server. Install WebKit once and again after Playwright upgrades. Set `APP_URL` to point the tests at another development server. The shortcut tests need development mode. WebKit simulates touch input and tablet viewports. On an iPad, also check finger dragging when both hands point up, orientation changes, and Safari with toolbars visible.

### Development shortcuts

With `npm run dev`, Shift-click the kitten for sunglasses or Shift-click the fish counter to jump to the last question. On a touchscreen, open [the local preview with tap shortcuts](http://127.0.0.1:5173/?dev=1#/klockan) or append `?dev=1#/klockan` to the LAN URL, then tap the kitten or counter. Stroking the kitten still triggers purring. Solve the last question to see the normal reward and confetti.

Earlier attempts stay in history. After the jump, recording pauses until a new round starts. Register more shortcuts in the `import.meta.env.DEV` block in `src/app.js` using `shortcut(selector, action)`. Production builds omit this block.

## Exercise and theme modules

- Create a folder in `src/exercises/`. Export a module like `clock/index.js` and register it in the exercises array in `src/app.js`. The homepage creates a link for each registered exercise. Supply art(t) for the illustration and an optional route for bookmarks such as `#/klockan`. The route defaults to the exercise id. A matching id replaces its placeholder in `src/home.js`.
- Give it a stable id, translated name, defaults, settings fields and a parser returning null for invalid combinations. Provide invalidMessage(t) for validation, a Lucide icon and summary(config, t) for the settings list. Implement `validConfig(config)` for saved settings and `validAttempt(row)` for the exercise-specific mode, answer and submitted value. Both should return false for malformed data. Keep generation independent of the DOM. Return a nonempty array of questions with mode, answer and any exercise-specific data.
- Mount the interaction inside the supplied root. Call submit(value, correct) once per attempt. Keep retries on the same question. The shell handles timing, history, rewards and advancement. Supply mode and format functions that return plain text for reporting. Return trusted markup only and escape any free text before rendering.
- For another animal, implement mount, score and reward as in `src/themes/sea.js`, add scoped styles and select the new theme in app.js. The optional `arrive(done)` hook receives the number of questions solved whenever a question or the finish screen appears, so a theme can show one visitor per correct answer. The first release includes one seaside theme. The kitten and sea are AI-generated illustrations, compressed to WebP.

The clock is currently the only exercise. When adding another subject, test old saved rounds alongside new ones. Keep question generation tests in `tests/` and interaction tests in `e2e/`.
