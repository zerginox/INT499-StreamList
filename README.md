# StreamList · Week 3, Assignment 2

This increment adds Subscriptions at `#/subscriptions` and Cart at `#/cart` to the Week 3 watchlist and movie-search application. The cart runs locally without an API token.

## Run in Windows PowerShell

1. Download the **week-3-cart** branch with **Code → Download ZIP**. Extract it into a new folder for Assignment 2.
2. Open the extracted folder containing `package.json` in VS Code. With Node.js 24 installed, open a terminal and run `npm.cmd ci`.
3. Run `npm.cmd run dev`. Open the **Local** URL printed by Vite. Keep that terminal open during the demonstration. To stop, focus the terminal and press Ctrl+C.
4. Open **Subscriptions**, add a plan and accessories, and use **Cart** to inspect quantities and totals. Use the same browser profile and local URL when testing persistence.
5. To also run the earlier Movies feature, copy your existing Assignment 1 `.env.local` into this local project folder. Restart Vite after copying it. Private local configuration and generated dependencies are excluded from Git.

## Cart behavior

- `src/data.js` is the supplied course catalog: four subscription products and four EZ Tech accessories. Prices come from the catalog. Each add starts with one unit. The supplied amount is used as the maximum accessory quantity.
- The cart holds one subscription overall. Selecting the same or a different plan shows a warning and keeps the current plan in place. Remove the current plan to select a replacement.
- Each accessory can be added repeatedly, increased, decreased, or removed. The navigation badge counts individual units. The cart shows each unit price, line total, and combined total in USD.
- `src/cart.js` handles cart rules, validates saved lines, and totals prices in integer cents. `src/useCart.js` persists item IDs and quantities under `eztechmovie.cart.v1`. It synchronizes open tabs and supports in-memory shopping when browser storage is unavailable.
- `src/pages/Subscriptions.jsx` and `src/pages/Cart.jsx` implement the catalog and order summary. Product images come from the course data; category icons remain available when a remote image fails.
- This classroom milestone supports selecting and reviewing items. Charges, renewals and provider activation belong to later work.
- Run `npm.cmd run build` to generate a production build. Run `npm.cmd run preview` to serve that build locally.

## Reproduce the acceptance check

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
