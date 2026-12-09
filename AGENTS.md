This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## About this project

Sock Calculator turns foot measurements and yarn tension into a starting stitch plan for a pair of socks.

- **Deploy target:** this repo deploys only the Expo **web** build, to GitHub Pages (`.github/workflows/deploy-pages.yml`). Android/iOS builds are done by a separate repository that consumes this one as a git submodule. Keep platform-specific code working on native too, but verify changes on web.
- **Units:** all lengths are stored and calculated in **centimetres**. Metric/imperial conversion happens only at input and display (`src/lib/units.ts`, `src/context/DisplayUnitContext.tsx`). Never store converted values.
- **Calculations:** the formula assumptions live in `src/lib/calculations.ts` and `src/lib/constructions.ts`. Change a formula only with matching tests in the adjacent `*.test.ts`.
- **Saved data:** records persist locally through AsyncStorage, and import/export uses versioned JSON (`schemaVersion`, see `src/lib/domain.ts` and `src/lib/validation.ts`). A change to the record shape must keep older exports importable.
- **Privacy:** never log measurement data or imported records (see `.github/instructions/security.instructions.md`).
- **Deeper docs:** `docs/codebase/` covers architecture, structure, conventions, testing and known concerns. Read the relevant file before making large changes.

## Commands (this project)

This project uses **npm** (`package-lock.json`).

```bash
npm test -- --watchAll=false --ci   # run tests once; plain `npm test` starts watch mode and never exits
npx jest src/lib/units.test.ts      # run a single test file
npx expo lint                       # lint
npx tsc --noEmit                    # typecheck
npx expo export -p web              # confirm the web build (what CI deploys) still builds
npm run build:privacy               # regenerate public/PrivacyPolicy.html
```

Before declaring a task done, run lint, typecheck and the tests.

## Things to ignore

- `android/` is a generated native folder and gitignored. Do not edit it.
- `dist/`, `out/`, `coverage/` and `.expo/` are build output.
- `next-env.d.ts`, the Capacitor rules in `.gitignore`, and any Next.js/Vitest references in `.github/copilot-instructions.md` are left over from an earlier Next.js/Capacitor version of the app. Do not follow them.

## Commands (Expo general)

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
