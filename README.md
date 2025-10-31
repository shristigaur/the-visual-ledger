# The Visual Ledger (Neighborhood Alchemist V2) — Demo

This is a client-side demo of "The Visual Ledger": a neighborhood lost & found ledger with trust, verification, search, image-match and geofence features.

Features implemented (frontend-only demo):
- Item verification badges (Unverified, Location-Verified, In-Review, Resolved)
- User reputation (Trust level 1-5)
- Advanced filtering (Type, Status, Category, Area text search)
- Reverse image search (client-side image similarity demo)
- "I Saw This" sightings with optional geolocation and temporary pins recorded in the post
- Resolution workflow and testimonials
- Geofencing alerts (browser geolocation watch; warns when within a post radius)

Limitations:
- This is a frontend-only demo. There is no server, database, or third-party API keys included.
- Reverse image search is a simple client-side MSE-based image similarity. For production use, integrate a proper visual search API (e.g., a managed Vision/ML API).
- Map pins and location verification are simulated with raw lat/lng inputs or the browser geolocation API. To show maps, integrate Google Maps / Mapbox / Leaflet with proper keys.

How to run (frontend only):

1. Install dependencies

```bash
npm install
```

2. Start dev server

```bash
npm run dev
```

Open http://localhost:5173 (or the port Vite shows). The app uses localStorage to persist posts between reloads.

Backend (Express + MongoDB) — optional local setup

1. Copy the example env file and edit if needed:

```bash
cp .env.example .env
# edit .env to point to your MongoDB instance
```

2. Install server deps (already included in project dependencies):

```bash
npm install
```

3. Start the server (requires MongoDB running locally or a reachable MONGO_URI):

```bash
npm run server
```

4. Seed the DB (optional):

```bash
node server/seed.js
```

Docker compose for quick MongoDB (optional):

```yaml
version: '3.8'
services:
	mongo:
		image: mongo:6
		restart: unless-stopped
		ports:
			- 27017:27017
		volumes:
			- mongo-data:/data/db

volumes:
	mongo-data:
```

Run `docker compose up -d` and then `npm run server` in this project.

Next steps to make this production-ready:
- Add a backend with authentication, persistent storage, and moderation tools.
- Integrate a proper visual search API for accurate matches.
- Add email / SMS verification and robust reputation calculations.
- Add map provider for map pins, and geofencing push notifications for mobile.

Enjoy the demo! Use the posting form to create items, try reverse image search, and enable location in your browser to see geofence alerts.
