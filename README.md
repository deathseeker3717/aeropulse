# ✈️ AeroPulse

**Real-Time Indian Airspace Intelligence System**

## 📌 Description

AeroPulse is a web application that tracks live flight data across Indian airspace. It fetches real-time ADS-B data from 7 regional zones covering all of mainland India and displays flights on an interactive dark-themed map with risk analysis.

## 🚀 Features

* Live flight tracking via [ADSB.lol](https://adsb.lol) API
* Full Indian airspace coverage (7 zones including Northeast)
* Search flights by callsign or registration
* Filter by status (Normal / Risky)
* Sort by speed or altitude
* Risk detection — low altitude, high speed, emergency squawk codes (7700/7600/7500)
* Interactive map with color-coded markers (Leaflet.js)
* Auto-refreshes every 30 seconds

## 🛠️ Tech Stack

* HTML / CSS / JavaScript
* [ADSB.lol API](https://api.adsb.lol) — real-time ADS-B flight data
* [Leaflet.js](https://leafletjs.com) — interactive map
* [CARTO](https://carto.com) — dark basemap tiles

## 📂 Project Structure

```
flight-analyzer/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
└── README.md
```

## 🗺️ Coverage Zones

| Zone | Lat | Lon | Region |
|------|-----|-----|--------|
| South India | 10.0 | 78.0 | TN, Kerala, Karnataka |
| West-Central | 17.5 | 73.5 | Maharashtra, Goa, Gujarat |
| East-Central | 17.5 | 83.0 | AP, Telangana, Odisha |
| North-West | 26.0 | 75.0 | Rajasthan, Delhi, Punjab |
| North-East | 26.0 | 84.0 | UP, Bihar, Jharkhand, WB |
| Far North | 33.0 | 76.0 | J&K, Himachal, Ladakh |
| Northeast | 26.0 | 92.0 | Assam, Meghalaya, Nagaland |

Each zone uses a 250 NM radius. Overlapping results are deduplicated by ICAO hex code.

## ⚙️ Setup

1. Clone the repository
2. Open `index.html` with a live server (e.g. VS Code Live Server)

## ⏳ Why does it take time to load?

AeroPulse runs entirely in the browser with no backend. Since browsers block direct cross-origin API calls (CORS), requests to ADSB.lol are routed through a **CORS proxy** (`allorigins.win`). To avoid rate-limiting by the proxy, the 7 zone requests are sent **sequentially** with a small delay between each, resulting in an initial load time of **~5–8 seconds**. However, the proxy may still occasionally reject requests, so it can take **1–2 minutes** for all flights to fully load. Data auto-refreshes every 30 seconds.

## 📅 Status

🟢 Active

---
