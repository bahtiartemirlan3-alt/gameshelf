# GameShelf

GameShelf is a personal video game library tracker that lets users organize games by platform, genre, status, and rating.

**Team Members:**

* Bakhtiyar Temirlan

* Yernur Zhassuzak

* **Aldiyar Aimbetov**

## Installation & Running

* **Node.js version:** 20.x or newer (supports `node --watch`)

* **Port:** `3000` (configurable via the `PORT` environment variable)

Install dependencies and start the development server:

```
cd server
npm ci
npm run dev

```

Start the server without file watching:

```
npm start

```

Once running, the API and client are available at `http://localhost:3000`.

## API Endpoints

| Method | Path | Request Body | Success Code | Error Codes | 
| ----- | ----- | ----- | ----- | ----- | 
| `GET` | `/api/games` | None (supports `?search=`, `?status=`, `?limit=`) | `200` | `500` | 
| `GET` | `/api/games/:id` | None | `200` | `400`, `404`, `500` | 
| `POST` | `/api/games` | `{ title, platform, genre, status, rating }` | `201` | `400`, `500` | 
| `PUT` | `/api/games/:id` | `{ title, platform, genre, status, rating }` | `200` | `400`, `404`, `500` | 
| `DELETE` | `/api/games/:id` | None | `204` | `400`, `404`, `500` | 

## Folder Structure

* `src/app.js` — configures the Express application, middleware, static client serving, routes, and error handlers.

* `src/server.js` — reads `process.env.PORT` and starts the HTTP server with `app.listen`.

* `src/routes/` — defines Express routers mapping API URLs to controller functions.

* `src/controllers/` — validates incoming request payloads, handles HTTP status codes, and sends responses.

* `src/models/` — stores the in-memory games array and provides CRUD and filtering functions.

* `src/middleware/` — contains the request logger, ID validator, JSON 404 handler, and global error handler.

## Example Request

```
curl -X POST http://localhost:3000/api/games \
  -H "Content-Type: application/json" \
  -d '{"title":"Elden Ring","platform":"PC","genre":"RPG","status":"Playing","rating":10}'

```

**Response (`201 Created`):**

```
{
  "id": 4,
  "title": "Elden Ring",
  "platform": "PC",
  "genre": "RPG",
  "status": "Playing",
  "rating": 10
}

```
