# People & Basics | Sano Thimi, Bhaktapur

A one-page grocery price comparison for students and households shopping on a budget. SDG 2 (Zero Hunger) includes access to affordable, nutritious food. Compare the same variety and date before choosing a shop. A lower price may not justify another trip.

**Live site** — 

## Using the board

Open index.html with VS Code Live Server. Search for one item, select a category and sort by price. The chart shows the lowest visible price for each item. Hearts, theme and entries persist on the same browser and origin. Share view copies the search, category and sort only.

## How the code works

- HTML landmarks and labels describe the page. Flexbox aligns navigation and Grid lays out cards. The layout changes at 640 and 940 px.
- loadPrices fetches JSON, then skips local IDs already present in the file. matchingPrices filters before sorting, leaving the original order intact.
- render passes the same rows to the chart, summary and cards. reduce carries the cheapest price forward. map builds one article per row.
- A click bubbles from a heart to the cards container. The button ID tells the handler which favourite to change.
