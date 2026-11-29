# StreamList

StreamList is EZTechMovie’s React watchlist. Add movies and series, edit a title, mark it watched, and delete or restore an entry. The Week 2 assignment uses the `week-2-user-events` branch.

## Run locally

Open the folder containing `package.json` in Visual Studio Code. Use Node.js 22.12 or later on the 22.x line, or Node.js 24 LTS.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To check a production build, run `npm run build` and then `npm run preview`.

## Try the watchlist

1. Add two titles with the button or **Enter**. Each appears in **My titles**, and the field clears for the next entry. A spaces-only submission displays a prompt.
2. Choose **Edit** on one row. **Save** or **Enter** commits the new title. **Cancel** or **Escape** discards the draft.
3. Select **To watch** on a row to mark it **Watched**. Use the three filters to switch views. Select **Watched** on the row to move it back.
4. Choose **Delete**, then **Undo deletion** to restore the most recently removed entry in its original list position.
5. Visit Movies, Cart, or About. Their active navigation links and return links lead back to the list. Refresh in the same tab to verify that the list survives. The app uses session storage for titles and watched status. If storage is blocked, the list works in memory while the app is open.

## Source map

| File | Responsibility |
| --- | --- |
| `src/App.jsx` | Holds the list above the routes and saves changes in the browser tab. |
| `src/pages/StreamList.jsx` | Adds, renames, toggles, deletes, restores, filters, and counts entries. |
| `src/components/TitleForm.jsx` | Trims and validates input, submits it, clears the field, and returns keyboard focus. |
| `src/components/WatchlistItem.jsx` | Renders the row controls and manages the unsaved edit draft. |
| `src/components/Navigation.jsx` | Provides active links to the four routes. |
| `src/components/MaterialIcon.jsx` | Pairs locally installed Google Material Icons with visible action labels. |

The Movies, Cart, and About destinations remain available for later course milestones. Source control excludes generated dependencies and build output.

## Visual credits

The cinema photograph is [Red cinema chair by Felix Mooneeram](https://unsplash.com/photos/red-cinema-chair-evlkOfkQ5rE), used under the [Unsplash License](https://unsplash.com/license). Navigation icons are from [Lucide](https://lucide.dev/license). Watchlist controls use the Google Material Icons font installed through Fontsource. DM Sans and Playfair Display are self-hosted through Fontsource and distributed under their included SIL Open Font Licenses.
