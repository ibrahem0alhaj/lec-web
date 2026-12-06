# Deploy إشراقة فهم

Use one Linux VPS with Docker and Docker Compose. The application, SQLite database, and videos can share the server's persistent disk. Start with at least 25 GB of disk and check how much space remains after installing the OS and Docker. For 20 lectures at 0.5 GB each, one full viewing per student across 50 students would use about 500 GB of outbound traffic. Check the plan includes enough transfer for repeat viewing.

## Connect the domain and server

1. Provision a VPS with a public IP address and an SSH account. Allow inbound TCP ports 80 and 443 for the website.
2. Register your domain and create an `A` record pointing to the server's IPv4 address. Add an `AAAA` record only if you configure the server for IPv6. Use DNS-only mode if your DNS provider offers an HTTP proxy, so Caddy can see the client IP for sign-in rate limits.
3. On the server, clone the repository and enter its directory. For a private GitHub repository, use a read-only deploy key or another authorized Git credential stored on the server.

## Start the app

Create a `.env` file in the checkout with only the public hostname:

```ini
DOMAIN=lectures.example.com
```

Then run these commands in Bash:

```bash
docker compose build app
docker compose up -d caddy

read -r -p 'Instructor username: ' ADMIN_USERNAME
read -r -s -p 'Instructor password: ' ADMIN_PASSWORD
printf '\n'
ADMIN_USERNAME="$ADMIN_USERNAME" ADMIN_PASSWORD="$ADMIN_PASSWORD" \
  docker compose run --rm --no-deps -e ADMIN_USERNAME -e ADMIN_PASSWORD \
  app node server.mjs --initialize
unset ADMIN_USERNAME ADMIN_PASSWORD

docker compose up -d app
docker compose ps
```

Use a new password at least 12 characters long. The initialization command creates the instructor in the database. Credentials are supplied to the one-time command. Caddy requests an HTTPS certificate once DNS points to the VPS and ports 80 and 443 are reachable.

Open your domain for student sign-in and `/admin` for instructor sign-in. Upload a sample and verify student playback and access revocation before sharing the domain.

## Owner dashboard

To enable the separate owner sign-in, add a private path to the deployment `.env`. Generate it once:

```bash
printf 'OWNER_LOGIN_PATH=/control-%s\n' "$(openssl rand -hex 24)" >> .env
```

Keep the path private and save it with your deployment settings. Create the owner account in the same Bash session:

```bash
read -r -p 'Owner username: ' OWNER_USERNAME
read -r -s -p 'Owner password: ' OWNER_PASSWORD
printf '\n'
OWNER_USERNAME="$OWNER_USERNAME" OWNER_PASSWORD="$OWNER_PASSWORD" \
  docker compose run --rm --no-deps -e OWNER_USERNAME -e OWNER_PASSWORD \
  app node server.mjs --initialize
unset OWNER_USERNAME OWNER_PASSWORD
docker compose up -d app
```

Open the private path on your domain and sign in as the owner. The dashboard reports account totals, disk capacity and free space, and estimated usage from stored lectures and the SQLite database. It also provides instructor account controls and the existing student, subject, price, lecture, and browser alert tools.

## Data and updates

The `lectures` Docker volume holds the database and video files. It persists across container rebuilds and restarts. Keep backups off the VPS. The volume is removed by `docker compose down --volumes`.

For a consistent backup, briefly stop the app. In the same Bash session and directory, run:

```bash
umask 077
docker compose stop app
docker compose run --rm --no-deps -T app \
  tar -C /var/lib/lec-web -czf - . > "../lec-web-$(date +%F-%H%M%S).tar.gz"
docker compose up -d app
```

Copy the archive to private backup storage. After pulling an update, run `docker compose up -d --build` from the checkout.
