# Eloquent Case Study: reference interface replica

A replica of the reference dashboard at https://project-eloquentcasestudy.magicpatterns.app/, built for Part B of the Eloquent AI Agent Deployment Manager take-home.

**Live site:** https://eloquent-case-study-lime.vercel.app

## What it is

Two pages that share one set of data.

- **Dashboard** (`/`): three KPI cards and a table of 15 clients.
- **Client detail** (`/user/:id`): change the segment, or click Edit to change Lifetime Value, Total Transactions and Last Activity. Save updates the table and the KPIs. Nothing changes while you type.

One thing differs from the reference on purpose. The fourth client is called Mike Tomaras instead of Global Logistics, because a hidden note in the reference's page source asks candidates to make that change and keep everything else the same.

## Run it locally

Needs Node 20.19+ or 22.12+.

```
npm install
npm run dev
```

Then open http://localhost:5173. `npm run build` writes the production build to `dist/`.

## How the formulas were worked out

In three passes: from the numbers on screen, from the JavaScript the reference ships to the browser, and from edits on the live reference.

Every client has transactions that never appear on screen. The reference builds them at page load from a random generator with a fixed seed, so they are the same on every visit. `src/data.ts` uses the same recipe. Only completed transactions count. The formulas are plain functions in `src/formulas.ts`.

| Value | How it is calculated |
|---|---|
| Total Spent | Sum of the client's completed transactions, or the saved Lifetime Value |
| Transactions | Number of completed transactions, or the saved number |
| Last Active | Date of the latest completed transaction, or the saved date |
| Avg Customer LTV | Total Spent of all clients, divided by the number of clients, rounded to a whole dollar |
| Enterprise Revenue | Completed transaction money of Enterprise clients, divided by that of all clients, with one decimal |
| Churn Risk (High Value) | Active Enterprise or SME clients whose last activity is more than 60 days before today |

Four edits were made on both live sites and gave the same results.

| Edit | Result |
|---|---|
| Acme Corp Lifetime Value from 45,248 to 50,000 | Avg Customer LTV from $17,722 to $18,039 |
| Acme Corp segment from Enterprise to Startup | Enterprise Revenue from 95.5% to 78.5%, Churn Risk from 7 to 6 |
| Fourth client Last Activity to 1 Dec 2026 | Churn Risk from 7 to 6 |
| TechStart Inc Transactions from 3 to 10 | Only that row changes |

Churn Risk depends on the day you open the page. These numbers are from 11 Dec 2026.

Beyond the numbers, this build and a local copy of the reference were compared side by side in 64 situations, element by element and pixel by pixel. The only difference is the client name.

## What stood out in the reference

These look like bugs or quirks. I kept them, because the brief asks for the same numbers and behaviour. On a real project I would raise them.

- Enterprise Revenue ignores a saved Lifetime Value, while Avg Customer LTV uses it.
- Churn Risk uses today's real date, although the data sits around early 2026. It shows 7 now and would have shown 2 in March 2026.
- The 60 day check counts part of a day as a full day, so a date 60 days back is already at risk. So is a date more than 60 days in the future.
- Dates follow the visitor's browser language and time zone. In the Americas the Start Date shows one day early, and saving in edit mode moves Last Active back one day.
- Edit mode saves all three numbers, even untouched ones. An emptied Lifetime Value saves as $0, and negative values are accepted.
- The table assumes 57px rows when sizing a page. Rows are 69px, so the page overflows the window a little.
- All 15 rows open a detail page. The brief asks for the first five and says the rest do not need to be interactive, so I kept the reference's behaviour.

## Known limitations

- Data lives in memory, so a reload resets every edit. The reference does the same.
- Checked in Chrome only. Not tested in Safari or Firefox.
- The logo loads from the address the reference uses. If that changes, it disappears on both sites.
- React is started with the older `ReactDOM.render` call, because the reference does and the newer call times screen updates differently. `npm run dev` prints a warning about it. The production build does not.

## How it was built

I built this with Claude Code. I wrote the plan as eight steps and approved each one before the next started. Claude inspected the reference in my browser, wrote the code and ran the side by side checks. The decisions were mine: following the hidden rename note, keeping all 15 rows clickable, and copying the reference's quirks instead of fixing them.
