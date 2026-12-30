# Full Stack Development Workshop I

**Hariom Mourya** · B.Tech Computer Science and Engineering  
ABES Engineering College · Semester III · 25VA351

[**View Mongo DB certificate (PDF)**](Certificates/Hariom-Mourya-MongoDB.pdf) · Issued by Unstop

[Assignments](#assignments) · [Core experiments](#core-experiments) · [Value-added experiments](#value-added-experiments) · [Setup](#setup)

## Assignments

| No. | Project | What to check |
| --- | --- | --- |
| 01 | [Product management REST API](Assignments/01-Product-API/) | Add products, filter by category and test invalid requests |
| 02 | [The Reading Room](Assignments/02-Library/) | Add, edit and delete books through a browser |
| 03 | [Static files and HTTP headers](Assignments/03-HTTP-Headers/) | Compare HTML, JSON and plain text responses |
| 04 | [Railway booking with GraphQL](Assignments/04-Railway-GraphQL/) | Book a seat, check availability and cancel a ticket |
| 05 | [Student records REST API](Assignments/05-Student-Records/) | Store student records in MongoDB and reject duplicate emails |

## Core experiments

| No. | Experiment | Run in the project folder |
| --- | --- | --- |
| 01 | [Events and the Node.js event loop](Experiments/01-Events/) | `node events.js` |
| 02 | [Asynchronous file operations](Experiments/02-File-CRUD/) | `node files.js` |
| 03 | [HTTP server and status codes](Experiments/03-HTTP/) | `node server.js` |
| 04 | [GraphQL student directory](Experiments/04-GraphQL/) | `npm start` |
| 05 | [Express routing](Experiments/05-Routing/) | `npm start` |
| 06 | [Serving HTML with Express](Experiments/06-Express-Pages/) | `npm start` |
| 07 | [Create studentDB](Experiments/07-StudentDB/) | `mongosh --file setup.js` |
| 08 | [MongoDB CRUD operations](Experiments/08-Mongo-CRUD/) | `mongosh --file students.js` |
| 09 | [Student REST API](Experiments/09-Students-API/) | `npm start` |
| 10 | [Express and MongoDB project](Experiments/10-Express-MongoDB/) | `npm start`, then `npm test` in a second terminal |

## Value-added experiments

| No. | Project | Contents |
| --- | --- | --- |
| 11 | [Containerized student API](Experiments/11-Docker-API/) | Dockerfile, Compose configuration and CRUD tests |
| 12 | [Student management system](Experiments/12-Student-Management/) | React interface, Express API, MongoDB, Docker and Render configuration |

## Setup

1. Open a project above to see its source code and README. To run it locally, download or clone this repository and change into that project’s folder.
2. Use Node.js 22.13 or later. For projects with a package.json, run `npm install` before `npm start`. Run one server at a time to avoid port conflicts.
3. Use a dedicated MongoDB test database for database exercises. Experiments 7 and 8 require the MongoDB shell. The last two projects also support `docker compose up --build`.
