# SafeSpot Map — PRD

## Original problem
Crowdsourced safety & accessibility map for Nagpur, India. Dark glassmorphic UI, Leaflet map, sidebar/bottom drawer with filters + cards, spot detail with live voting, Report SafeSpot modal, Emergency SOS modal (112/1091/108 + copy coordinates). Persistent backend, auto-verify at 20+ votes, 6 seeded Nagpur spots.

## User choices
- One "Confirm Safe" per spot per device (device id in localStorage, unique index server-side)
- New reports appear immediately as unverified
- No login
- Near Me button (geolocation); seeds mix verified (GCOEN 34, Khapri 27, Sitabuldi 46) and unverified (VNIT 8, Airport South 16, MIHAN 12)

## Architecture
- FastAPI + MongoDB: `spots`, `votes` (unique spot_id+device_id). Endpoints: GET/POST /api/spots, GET /api/spots/{id}, POST /api/spots/{id}/confirm (atomic pipeline update; confirm counts as a 5-star rating), GET /api/votes/{device_id}. Seeds on startup if empty.
- React + react-leaflet 5. Tiles: Esri Dark Gray (CartoDB Dark Matter now requires an API key — returns watermark tiles).

## Implemented (2026-11-30)
- Full MVP UI + API; tested (iteration_1): all flows pass; fixed vote race condition, whitespace names, pill wrapping, singular label.

## Global upgrade (2026-11-30)
- Auto-center on visitor geolocation (fallback Nagpur); list sorted by distance from user
- Search: saved spots (name/tags) first, else OpenStreetMap Nominatim worldwide fly-to with place marker; "Search Map" button
- 6 global seeds (NYC, London, Bengaluru), added idempotently by name
- Tested iteration_2; toast moved below header

## Coordinate picker fix (2026-11-30)
- Map click / Report button (map center) / Use My Current Location all drive a shared `picked` state → preview pin + modal lat/lng; manual lat/lng edits move the pin; report modal docks right on desktop so the pin stays visible. Tested iteration_3.

## Backlog
- P1: Route planning between safe spots; report flagging/moderation
- P2: Night-mode heat layer, photo uploads per spot, share spot link
