This is our cycle 1 rendition of a web application used to facilitate UVic room booking. This file contains instructions for building and testing our application.

# Team Members
| V#   | Name     |
| ---- | -------- |
| V00707728 | Zachary Toews |
| V00952906 | Doug Cruz |
| V00953791 | Otto Willborn |
| V00975436 | Markus Swoveland |

# Starting all services
first navigate to the source directory:
```bash
cd src
```

then spin up the docker containers
```bash
docker-compose up -d --build
```

now you can connect to the frontend server on `http://localhost:3000/`

# Stopping all services
within the `src` directory, simply run
```bash
docker compose down
```

# Running backend tests
**All commands must be run from `src` directory**

The backend tests, along with its necessary services, can all be run using
```bash
docker compose run --rm --service-ports --use-aliases backend npm run test
```

Or if you prefer to run each service seperately:
1. Within the `src` diretory, first start up the database server using
```bash
docker compose up db -d --build
```

2. Then run the backend tests:
```bash
docker compose run backend npm run test
```

3. If you are done with backend testing, kill the database server
```bash
docker compose down db
```
