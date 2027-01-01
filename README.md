# We Must Catch Up

Plan a meet-up that suits everyone. Live at https://wemustcatchup.violetbirch.co.uk

- `src/worker.js`: serves the pages and the data.
- `src/app.txt`: the browser code. `src/style.txt`: the look. Raise `V` in `worker.js` when either changes, so phones fetch the new copy.
- `src/planner.js`: the suggested plans. It uses free services that need no key: Postcodes.io, OpenStreetMap (routing by FOSSGIS, places by Private.coffee with a UK backup), Transitous (trains and buses) and Cloudflare Workers AI.
- `schema.sql`: the database tables (Cloudflare D1, already created).
- Changes to `main` go live automatically through Cloudflare. Use a branch for anything unfinished.

The admin can refresh suggestions once an hour. Overnight, a meet-up is refreshed only if someone has changed their details since its last suggestions. With no changes, nothing runs beyond one quick check. The whole app is capped at 150 refreshes a day.

There are no accounts. A device that has joined a meet-up can show a one-time code or QR code that signs in another device, and both then share the same meet-ups. Only hashes of keys and codes are stored.

Meet-ups are deleted 90 days after the last change. It runs on the Cloudflare free plan, with no paid services.

The database is still called `gatherway`, the app's first name. A small Worker of that name forwards the old address.

## Services and credits

Please read each service's usage policy before running your own copy, and change the contact address in `UA` in `src/planner.js`.

- Places and driving routes: © OpenStreetMap contributors, through Overpass and the FOSSGIS routing server.
- Trains and buses: [Transitous](https://transitous.org/sources/), powered by [National Rail Enquiries](https://www.nationalrail.co.uk/).
- Towns and postcodes: [Postcodes.io](https://postcodes.io), containing OS and Royal Mail data.
- Font: Hanken Grotesk, under the SIL Open Font License.

## Licence

The code is under the [MIT licence](LICENSE). The Violetbirch name and logo are not included.
