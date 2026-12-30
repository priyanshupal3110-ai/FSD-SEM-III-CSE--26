# Experiment 12 · React student management system

FSD Workshop-I · 25VA351 · Semester III · Hariom Mourya

Use Node.js 22 or later. Run `npm install` and `npm start` from this directory. The default port is 3000.

Open http://localhost:3000 to add, filter, edit and delete demo students. npm start builds the React client with esbuild before launching Express.

## Render deployment

Create a Render Blueprint from this repository using render.yaml. Supply MONGODB_URI as a secret for a dedicated MongoDB Atlas sandbox with access restricted to the service. Allow the service outbound addresses in Atlas. Verify /students and the home page after deployment. This unauthenticated demo allows visitors to change records. Never use real student information.

## Docker option

With Docker Compose v2, run `docker compose up --build -d` instead of installing Node and MongoDB locally. Run `docker compose exec app npm test` and inspect `docker compose logs app`. Use `docker compose down` to stop both services. The records volume persists.

## Native option

Start MongoDB locally before starting Node or set MONGODB_URI in your environment. Use a dedicated demo database. The app writes to studentDB.students. This lab has no authentication. Use fictional records only.

## Test with Postman

Use http://localhost:3000 and JSON request bodies. Replace :id with the returned _id.

| Method | Route | Body | Expected |
| --- | --- | --- | --- |
| POST | /students | `{"name":"Mira","age":20}` | 201 and a new ID |
| GET | /students | | 200 and a sorted array |
| PUT | /students/:id | `{"name":"Mira","age":21}` | 200 and updated student |
| DELETE | /students/:id | | 204 |
| DELETE | /students/:id | | 404 on repeat |

An empty name, invalid ID or fractional age returns 400.

## Project files

server.js contains the routes and MongoDB connection. package.json declares the dependencies. Run `npm test` in another terminal while the server runs to execute test.js. The test cleans up its own record. Keep credentials outside Git using environment variables. The .gitignore excludes local configuration, logs and installed packages.
