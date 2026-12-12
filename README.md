# StreamList · Week 4, Assignment 1

This branch tests the React watchlist, movie search and cart from [Week 3](https://github.com/zerginox/INT499-StreamList/tree/week-3-cart). It fixes three ways an earlier watchlist action could conflict with what a viewer sees or saves.

## Run the project on Windows

Download **Code → Download ZIP** from **week-4-ai-testing**. Extract the archive and open the folder containing `package.json` in VS Code. Use Node.js 24 and Chrome or Edge. In **Terminal → New Terminal**, run these PowerShell commands one at a time.

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

Open the Local URL printed by Vite. Keep that terminal open while using StreamList. Press Ctrl+C to stop. On macOS or Linux use `npm` in place of `npm.cmd`. If the browser is installed in a custom location, set `CHROME_PATH` to its executable for the tests. Without an installed browser, run `npx.cmd playwright-core install chromium` once after installing the dependencies.

The tests start and stop their own Vite server and use isolated browser contexts. They do not use your normal profile. The movie test supplies a local response for `/api/movies`. Only live searches require a TMDB read token in a private `.env.local` file. Keep that file, `node_modules` and `dist` out of Git.

## AI review and test results

OpenAI Codex reviewed the React components and proposed edge cases. The same [ten browser tests](tests/streamlist.test.js) ran under Node.js 24 with Playwright and Chromium before and after the changes. The [first Week 4 commit](https://github.com/zerginox/INT499-StreamList/tree/b4c238cd3ab99141724a51becfaed226a10cb84c) contains the tests with the original application code. Download that revision separately to reproduce the three failures.

| Run | Passed | Failed |
| --- | ---: | ---: |
| Original application with the new tests | 7 | 3 |
| Revised application, same tests | 10 | 0 |

### What changed

1. **Outdated confirmation.** Add Dune and delete it. The empty watchlist used to retain the green “Added” message. [StreamList](src/pages/StreamList.jsx) supplies the most recent add ID. [TitleForm](src/components/TitleForm.jsx) shows the confirmation only while that event matches the local submission. Undo restores the row without repeating the message.
2. **Conflicting edits.** Open the same local address in two tabs of the same browser profile. Start editing Dune in tab A and type Dune (1984) without saving. In tab B change Dune to Dune (2021) and save. Previously A could overwrite B after receiving the change. [WatchlistItem](src/components/WatchlistItem.jsx) now compares the current title to the title when editing began. A keeps the draft, names the saved version in an alert and disables Save. Cancel shows the saved version. An edit on a different row remains usable.
3. **Cleared storage.** Clearing local storage for this origin reports a null key. [App](src/App.jsx) previously ignored that event, so a later edit could bring back cleared titles. It now accepts the event and applies the latest state without writing the old list back. [Activity storage](src/activity.js) prevents an old session copy from restoring cleared data. [Movies](src/pages/Movies.jsx) clears old results when the saved query disappears. The automated test clears data only in a disposable browser context.

### Decisions and limits

The review also considered replacing the open draft automatically and hiding the success message on a timer. Automatic replacement discards unsaved typing. A timer can still display incorrect feedback after a quick deletion. The implemented checks respond to the actual state change instead.

The seven other checks cover edits to different rows, blank input and Escape, a saved watch filter, invalid stored data, unavailable storage, the one-plan cart rule and $56.97 total after reload, and a movie result with no votes. The production build also completed. These tests cover an edit already received by another tab. Truly simultaneous writes would need stronger coordination. A live TMDB response and real payments are outside this test run.

## Cart behavior

- `src/data.js` is the supplied course catalog: four subscription products and four EZ Tech accessories. Prices come from the catalog. Each add starts with one unit. The supplied amount is used as the maximum accessory quantity.
- The cart holds one subscription overall. Selecting the same or a different plan shows a warning and keeps the current plan in place. Remove the current plan to select a replacement.
- Each accessory can be added repeatedly, increased, decreased, or removed. The navigation badge counts individual units. The cart shows each unit price, line total, and combined total in USD.
- `src/cart.js` handles cart rules, validates saved lines, and totals prices in integer cents. `src/useCart.js` persists item IDs and quantities under `eztechmovie.cart.v1`. It synchronizes open tabs and supports in-memory shopping when browser storage is unavailable.
- `src/pages/Subscriptions.jsx` and `src/pages/Cart.jsx` implement the catalog and order summary. Product images come from the course data; category icons remain available when a remote image fails.
- This classroom milestone supports selecting and reviewing items. Charges, renewals and provider activation belong to later work.
- Run `npm.cmd run build` to generate a production build. Run `npm.cmd run preview` to serve that build locally.

## Cart acceptance check

| Action | Expected cart count | Expected total |
| --- | ---: | ---: |
| Add Basic Subscription | 1 | $4.99 |
| Try Gold Subscription | 1, warning displayed | $4.99 |
| Add EZ Tech T-Shirt twice and EZ Tech Case once | 4 | $77.96 |
| Increase the shirt quantity to three | 5 | $103.95 |
| Decrease the shirt quantity to two | 4 | $77.96 |
| Remove the case | 3 | $56.97 |
| Reload or reopen the same address | 3 | $56.97 |
| Replace Basic with Gold by removing Basic first | 3 | $61.97 |

## Visual credits


The cinema photograph is [Red cinema chair by Felix Mooneeram](https://unsplash.com/photos/red-cinema-chair-evlkOfkQ5rE), used under the [Unsplash License](https://unsplash.com/license). Navigation icons are from [Lucide](https://lucide.dev/license). Watchlist controls use the Google Material Icons font installed through Fontsource. DM Sans and Playfair Display are self-hosted through Fontsource and distributed under their included SIL Open Font Licenses.
