# 🛡️ SafeSpot Map — Women's Safety & Accessibility

> **A crowdsourced map of verified safe spaces, well-lit transit stops, and emergency shelters with live community safety ratings to help women navigate safely.**

Built for the **InnovateHER Hackathon** under the **Safety & Accessibility** track.

---

## 🌟 Overview

Standard navigation apps optimize strictly for the *fastest* route—ignoring real-world safety factors like street lighting, open businesses, security presence, and step-free accessibility. **SafeSpot Map** transforms community awareness into live, actionable spatial data with **zero login required**, allowing women and girls to identify safe havens and report conditions anywhere in the world in seconds.

## 📸 Preview

<img width="185" height="395" alt="Main Map" src="https://github.com/user-attachments/assets/6ee74067-f68d-4f8b-9bb4-0263767877fd" />
<img width="186" height="394" alt="Filter Drawer" src="https://github.com/user-attachments/assets/e21ad050-65c3-4e14-9666-7a1e861324b8" />
<img width="186" height="397" alt="Spot Detail Card" src="https://github.com/user-attachments/assets/5ef52ebd-7a66-4436-9f4f-acfa22b0ed75" />
<img width="182" height="395" alt="Emergency SOS" src="https://github.com/user-attachments/assets/9a3652f8-d2b0-4f84-88d3-53dfbb287fc8" />
<img width="430" alt="Desktop Map & Sidebar" src="https://github.com/user-attachments/assets/477550d9-0f91-4082-a648-b23286068705" />
<img width="430" alt="Report SafeSpot Modal" src="https://github.com/user-attachments/assets/13a16981-e59e-47c8-8a70-d59c3f9a869c" />




## ✨ Key Features

- **Color-Coded Interactive Safety Map:** Dark-mode map powered by Leaflet and CartoDB Dark Matter tiles categorizing locations into:
  - 🟢 **Safe Spaces** (24/7 security posts, open pharmacies, safe zones)
  - 🔵 **Well-Lit Transit Stops** (LED-lit metro/bus stations with active foot traffic)
  - 🟠 **Emergency Shelters** (community help centers, medical/women's aid desks)
- **Community Verification Pipeline (20+ Votes):** Newly submitted locations appear immediately as *Unverified* and automatically earn a **Verified SafeSpot** badge once **20 unique devices** press **"Confirm Safe (+1)"**.
- **Global Search & Auto-Geolocation:**
  - Automatically centers on the user's GPS location via the browser **Geolocation API** (with a one-tap **"Near Me"** button).
  - Integrated **OpenStreetMap Nominatim API** lets users search any city, landmark, or address worldwide, alongside pre-seeded locations in Nagpur, Bengaluru, London, and New York.
- **Click-to-Pin Reporting:** Clicking anywhere on the map drops a preview marker and auto-fills exact Latitude/Longitude coordinates into the **Report SafeSpot** modal (with a fallback to current map center or live GPS).
- **One-Tap Emergency SOS Modal:** Quick-access helpline directory for India (`112` National Emergency, `1091` Women Helpline, `108` Ambulance) plus a one-click **"Copy My Live Coordinates"** tool.
- **Responsive Glassmorphic UI:** Split-screen desktop layout and collapsible bottom-sheet mobile drawer designed for high readability at night.

---

## 🛠️ Tech Stack

- **Frontend:** React, CRACO, Tailwind CSS, Lucide Icons
- **Mapping & Geocoding:** Leaflet.js, CartoDB Dark Matter Tiles, OpenStreetMap Nominatim API, Browser Geolocation API
- **Backend & Database:** Python, FastAPI (`server.py`), Pytest, persistent database storage for SafeSpots, tags, ratings, and device-level vote tracking

---

## 📁 Project Structure

```text
SafeSpot-Map/
├── backend/            # FastAPI server (server.py), requirements.txt, and pytest suite
├── frontend/           # React + Tailwind CSS + CRACO frontend application
├── memory/             # Development context and project notes
├── test_reports/       # Automated test execution reports
├── tests/              # End-to-end and integration tests
├── .gitignore
├── LICENSE
├── README.md
├── test_result.md      # Verification and test summary logs
└── yarn.lock
```



---

## 🚀 Running Locally

### Prerequisites
- **Node.js** (v18+) & **Yarn**
- **Python** (v3.10+)
- **MongoDB** (running locally or via connection URI in `backend/.env`)

### 1. Clone the Repository
```bash
git clone https://github.com/Aditi-Atrey/SafeSpot-Map.git
cd SafeSpot-Map
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --reload --port 8000
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
yarn install
yarn start
```
Open `http://localhost:3000` in your browser to explore the map.

---

## 🙏 Acknowledgments & Attributions

- **Map Tiles & Geocoding:** [OpenStreetMap](https://openstreetmap.org), [CartoDB Dark Matter](https://carto.com), and the [Nominatim Geocoding API](https://nominatim.org) (no proprietary API keys required).
- **AI Development Assistance:** Built and iterated using [Emergent](https://emergent.sh) for full-stack scaffolding, UI layout generation, and state debugging.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

