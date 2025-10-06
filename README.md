This is our cycle 1 rendition of a web application used to facilitate UVic room booking. This file contains instructions for building and testing our application.

## Team Members

| V#        | Name             |
| --------- | ---------------- |
| V00707728 | Zachary Toews    |
| V00952906 | Doug Cruz        |
| V00953791 | Otto Willborn    |
| V00975436 | Markus Swoveland |

## ⚙️ Starting All Services

first navigate to the source directory:

```bash
group_7_proj> cd src
```

then spin up the docker containers

```bash
group_7_proj/src> docker-compose up -d --build
```

the `-d` flag indicates logging to the background; remove this flag to view logs.

now you can connect to the frontend server on `http://localhost:3000/`

## 🛑 Stopping All Services

within the `src` directory, simply run

```bash
group_7_proj/src> docker compose down
```

## 🧪 Running Backend Tests

**All commands must be run from `src` directory**

The backend tests, along with its necessary services, can all be run using

```bash
group_7_proj/src> docker compose run --rm --service-ports --use-aliases backend npm run test
```

---

Or if you prefer to run each service seperately:

1. Within the `src` diretory, first start up the database server using

```bash
group_7_proj/src> docker compose up db -d --build
```

2. Then run the backend tests:

```bash
group_7_proj/src> docker compose run backend npm run test
```

3. If you are done with backend testing, kill the database server

```bash
group_7_proj/src> docker compose down db
```

## 🏎️ Running Performance Tests

1. Start all services as dictated above

2. Then use

```bash
docker compose run --rm k6 run /scripts/test_api_performance.js
```

to run performance tests locally

## 💃 Using Swagger

1. Start all services as dictated above.

2. Open [localhost:4000/api-docs](localhost:4000/api-docs) in browser

3. To use end-points with JWT auth:

- Register a user and sign-in via Swagger to grab the token.

- Click the small lock and authorize with received token to access secure end points.
