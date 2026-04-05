# MINI Flight Route Planner

A simple beginner-friendly web app that finds the shortest flight route between airports using Dijkstra's algorithm and displays the route on a Leaflet map.

## File Structure

```text
weather/
|-- index.html
|-- style.css
|-- script.js
|-- README.md
```

## Features

- Select source and destination airports
- Find the shortest route using Dijkstra's algorithm
- Show total distance and estimated time
- Display the route on a Leaflet + OpenStreetMap map
- Detect nearest airport from browser location
- Show up to 3 alternative routes

## Setup

1. Open the `weather` folder.
2. Double-click `index.html` to run it directly in your browser.

Optional local server:

1. Open a terminal in the `weather` folder.
2. Run `npx serve` or any static server.
3. Open the local URL shown in the terminal.

## Notes

- The airport data is static and contains 10 Indian airports.
- Estimated time is based on an average flight speed of `780 km/h` plus `30 minutes` for taxi/takeoff/landing.
- Distances are sample graph values for learning purposes.
