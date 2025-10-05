This file contains instructions for running additional docker commands related to image management and database interaction.

## Docker

### stop all containers

Stops all docker containers that are spun up

&nbsp; &nbsp; &nbsp; `docker stop $(docker ps -q)`

### delete images

Deletes all images on machine

&nbsp; &nbsp; &nbsp; `docker rm -f $(docker ps -aq)`

### Delete volumes?

Delete all volumes available

&nbsp; &nbsp; &nbsp; `docker rmi -f $(docker images -aq)`

### Docker start up

After changing a Dockerfile or anything in a service’s build context:
`group_7_proj/src> docker compose up -d --build`

Just start already-built services:
`group_7_proj/src> docker compose up -d`

Rebuild/start only one service:
`group_7_proj/src> docker compose up -d --build <service name>`

If you want to watch logs live (foreground):
`group_7_proj/src> docker compose up (no -d)`

### Docker database

#### Access DB through CLI

access the DB running in docker container through CLI

&nbsp; &nbsp; &nbsp; `docker exec -it src-db-1 psql -U dev -d bookings`
