# Best Route

Plans the cheapest delivery path between hubs and reroutes pending deliveries when traffic changes or a road closes.

- `backend/`: Node.js, Express, MongoDB, Redis, BullMQ, Socket.IO
- `frontend/`: React, Vite, React Router
- `docs/ARCHITECTURE.md`: scalability and deployment answers (Parts 5 and 8)

## Run it

You need Node.js 20.19+ (or 22.12+) and MongoDB. Redis is optional in development.

```bash
# Terminal 1
cd backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run seed                # demo hubs, roads, deliveries and accounts
npm run dev

# Terminal 2
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Demo accounts, all with the password `Password@123`:

| Email | Role | Can |
|---|---|---|
| admin@bestroute.example | Admin | Everything, including hubs, roads and team roles |
| dispatcher@bestroute.example | Dispatcher | Report traffic, close roads, manage deliveries |
| viewer@bestroute.example | Viewer | Look only |

New sign-ups are viewers. To start without demo data, sign up and run `npm run make-admin -- you@company.com` in `backend/`. Then add at least two hubs on the Hubs page before adding roads.

`npm run seed` stops if the database already has hubs. `npm run seed -- --reset` deletes the hubs, roads, deliveries and users first.

**If you used the earlier version of this backend:** deliveries now have a unique `reference`, and roads and hubs have unique indexes. Start with a new database name or a reset seed.

### With Docker

```bash
cp .env.example .env        # then set JWT_SECRET
docker compose up --build   # http://localhost:8080
```

Sign up, then make yourself an admin:
`docker compose exec api node scripts/makeAdmin.js you@company.com`

Settings live in `backend/.env` and are read directly with `process.env`, for example `process.env.MONGODB_URI`. Optional ones fall back to the values in `.env.example`.

## Tests

```bash
cd backend
npm test                                                                  # algorithms
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/logistics_test npm test        # plus the full API; wipes that database
```

## API

Endpoints work with and without the `/api` prefix. All except health, sign-up and login need `Authorization: Bearer <token>`.

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/auth/signup`, `/auth/login` | public | Create an account, log in |
| GET | `/auth/me` | any | Current user |
| GET | `/auth/users` | admin | List people |
| PATCH | `/auth/users/:id/role` | admin | Change a role |
| GET | `/hubs` | any | List hubs (`page`, `limit`, `search`, `status`) |
| POST, PATCH, DELETE | `/hubs`, `/hubs/:id` | admin | Manage hubs |
| GET | `/routes` | any | List roads (`page`, `limit`, `search`, `condition`) |
| **POST** | **`/routes`** | admin | Create a route |
| DELETE | `/routes/:id` | admin | Delete a route |
| **GET** | **`/optimize?source=&destination=`** | any | Cheapest open path |
| **POST** | **`/traffic/update`** | admin, dispatcher | Change traffic or close a road, and recalculate |
| GET | `/traffic/events` | any | Recent changes and who made them |
| GET, POST | `/deliveries` | any; admin, dispatcher | List or create deliveries |
| GET | `/deliveries/:id` | any | One delivery |
| PATCH | `/deliveries/:id/status` | admin, dispatcher | Dispatch, complete or cancel |
| **GET** | **`/analytics/top-routes`** | any | Five fastest roads |
| GET | `/analytics/cycles` | any | Circular routes and affected hubs |
| GET | `/analytics/summary`, `/analytics/network` | any | Counts, map data |
| **GET** | **`/health`** | public | Health check |

Bold rows are the ones in the assignment.

### Live events (Socket.IO)

Connect with `auth: { token }`. Everyone receives `traffic:updated`, `network:changed`, `network:recalculated`, `delivery:created` and `delivery:status-changed`. Send `delivery:subscribe` with a delivery id to receive its `delivery:route-updated` events.

## How it behaves

- Cost is `distance × 0.4 + (travelTime × trafficMultiplier) × 0.4 + fuelCost × 0.2`. The assignment does not fix units. The demo uses km, minutes and hundreds of rupees.
- Roads are one-way records. A two-way road is two records, so each direction has its own traffic.
- "Top 5 fastest routes" ranks single roads by live travel time.
- Only pending deliveries are rerouted. One with no open path is marked as such, and gets a path when a road opens.
- A two-way road counts as a circular route (A → B → A). The Insights page separates these from longer loops. The search lists a representative set of loops, not every possible one; the list of affected hubs is complete.
- Demo positions, distances and times are approximate.

## Project structure

```
backend/src/
  controllers/  services/  repositories/  routes/  middlewares/
  utils/  algorithms/  queues/  configs/
backend/scripts/   demo data and make-admin
backend/tests/     algorithm and API tests
frontend/src/
  api/          one file per backend resource
  components/   common, forms, layout, map, routing
  context/      session, live connection, notifications
  hooks/  pages/  styles/  utils/
```
