# SOTM Platform

The Segun Obadje Teaching Ministries website and its sermon library.

| Folder | What it is | Built with |
|---|---|---|
| `website/` | Public site | Vite, React |
| `admin/` | Admin panel for managing messages | Next.js |
| `api/` | Sermon library API | NestJS, Prisma |

Data is in Postgres ([Neon](https://neon.tech)). Audio and images are in
[Cloudflare R2](https://developers.cloudflare.com/r2/).

## Running locally

You need Node.js 22.12 or newer. Run each app in its own terminal.

**API**, http://localhost:3001. Create `api/.env` first (see
[Settings](#settings)).

```bash
cd api
npm install
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

**Website**, http://localhost:5173

```bash
cd website
npm install
VITE_API_URL=http://localhost:3001 npm run dev
```

**Admin**, http://localhost:3000

```bash
cd admin
npm install
NEXT_PUBLIC_API_URL=http://localhost:3001 npm run dev
```

If `api/.env` points at the live database, local changes and deletions are
real. Use a separate Neon branch for testing.

## Settings

**API** (`api/.env`)

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon pooled connection, used by the app |
| `DIRECT_URL` | Neon direct connection, used only for migrations |
| `JWT_SECRET` | Generate with `node generate-secret.js` |
| `ALLOWED_ORIGINS` | Website and admin addresses, separated by commas. Empty allows every site |
| `R2_ENDPOINT` | R2 S3 API endpoint |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | R2 API token |
| `R2_BUCKET_NAME` | Bucket name |
| `R2_PUBLIC_URL` | Public address of the bucket |

**Website:** `VITE_API_URL`. **Admin:** `NEXT_PUBLIC_API_URL`. Both are the API
address and are read at build time, so changing them needs a new deploy.

## Common tasks

Run these in `api/`.

| Task | Command |
|---|---|
| Run the tests | `npm test` |
| Create the first admin | Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then `npm run seed:admin` |
| Change the database | Edit `prisma/schema.prisma`, then `npx prisma migrate dev --name <change>` |
| List R2 files no message uses | `npm run cleanup:r2` |
| Delete those files | `npm run cleanup:r2 -- --delete` |

## Uploads

The admin uploads audio straight from the browser to R2, so the bucket needs a
CORS policy that allows `PUT` with the `Content-Type` header from the admin's
address. Images go through the API and are limited to 4 MB.

Deleting a message also deletes its files from R2.

## Deploying on Vercel (current)

Each app is its own Vercel project with its root directory set to
`sotm-platform/<app>`. Merging to `main` deploys all three. Add the settings
above to each project. The API project doesn't need `DIRECT_URL`.

- Vercel doesn't run migrations. Run `npx prisma migrate deploy` in `api/`
  before merging a database change.
- To check the API, open `<api-address>/messages`. It should return JSON.
- If the API moves to a new domain, add it to `connect-src` in
  `website/vercel.json`, or browsers will block the website's requests.

## Deploying to the church server

`.github/workflows/deploy.yml` builds and deploys all three apps over SSH. It
runs on every merge to `main` that changes something under `sotm-platform/`,
and can also be started by hand.

**On the server, once** (Virtualmin with Apache, as root)

1. Install Git and Node.js 22.12 or newer for all users, then PM2 with
   `npm install -g pm2`. Don't use nvm: `node`, `npm` and `pm2` must work in a
   non-interactive SSH session. Check with
   `ssh USER@SERVER 'command -v pm2 && pm2 --version'`.
2. In Virtualmin, create a virtual server for `segunobadje.org`, then
   `admin.segunobadje.org` and `api.segunobadje.org` as sub-servers of it, so
   all three belong to one Unix user. Give that user SSH login with a normal
   shell, and add the deploy key to its `~/.ssh/authorized_keys`.
3. As that user, clone this repo into a folder the user owns, outside
   `public_html` (the deploy refuses to run inside it, because the web server
   could then hand out the code and `.env`). That folder is the `SSH_APP_DIR`
   secret below. The user must be able to `git fetch` it: give the server a
   read-only deploy key for the repo. The clone is only used to fetch the code
   and to hold `.env`. Its own files will look out of date; never pull it by
   hand. Each deploy is built in its own folder under `releases/`, and
   `current` is a link to the one that is live.
4. Create `sotm-platform/api/.env` in the clone with all the API settings
   above, including `DIRECT_URL`, because this deploy runs migrations.
   `ALLOWED_ORIGINS` is one line with no spaces or trailing slashes:
   `https://segunobadje.org,https://www.segunobadje.org,https://admin.segunobadje.org`.
   After changing `.env`, run `pm2 restart sotm-api`.
5. Turn on the Apache modules and check the result:

   ```bash
   a2enmod headers expires rewrite proxy proxy_http
   apachectl configtest
   systemctl restart apache2
   ```

   Only restart once `configtest` says `Syntax OK`: a restart with a broken
   file takes every site on the server offline.
6. Get a Let's Encrypt certificate for each of the three domains in
   Virtualmin, and turn on its redirect from HTTP to HTTPS.
7. Run the first deploy (below), so that `current` exists.
8. Add each block of `deploy/apache.conf` to that domain's HTTPS virtual host
   (Virtualmin > the domain > Web Configuration > Configure SSL Website > Edit
   Directives, or the domain's file in `/etc/apache2/sites-available/`). The
   file says where each block goes and what to change. Keep Virtualmin's own
   lines. Apply the changes, then check:
   - `https://api.segunobadje.org/messages` returns JSON
   - `https://admin.segunobadje.org` shows the login page
   - `https://segunobadje.org/messages` lists messages
9. Check that ports 3001, 3002 and 3003 are closed to the internet (Webmin >
   Networking > firewall). The apps only listen on the server itself, so this
   is a second lock.
10. Run `pm2 startup systemd -u USER --hp HOME` so the apps come back after a
    reboot, with the Unix user and its home folder filled in.
    `systemctl is-enabled pm2-USER` should then say `enabled`.
11. When each domain shows a valid padlock, remove the `#` from its
    `Strict-Transport-Security` line and apply the changes.

Menu names differ a little between Virtualmin versions.

`deploy/nginx.conf` has the same setup for a server that runs Nginx instead of
Apache. The two files carry the same website headers: keep them in step.

**In GitHub**

Create an environment called `church-server` (Settings > Environments), limit
its deployment branches to `main`, and add these to it. Kept there, a workflow
edited on another branch cannot read the SSH key. Add yourself as a required
reviewer if each deploy should wait for approval.

| Type | Name | Value |
|---|---|---|
| Secret | `SSH_HOST` | Server address |
| Secret | `SSH_USERNAME` | The domain's Unix user (not root) |
| Secret | `SSH_PRIVATE_KEY` | Private half of a key pair made only for deploys (`ssh-keygen -t ed25519`, no passphrase). The public half goes in that user's `~/.ssh/authorized_keys` |
| Secret | `SSH_FINGERPRINT` | Fingerprint of one of the server's host keys, starting `SHA256:` (see below) |
| Secret | `SSH_APP_DIR` | Full path of the clone's folder on the server |
| Variable | `API_URL` | Exactly `https://api.segunobadje.org`: no trailing slash. It is built into the website and admin |

To list the server's host key fingerprints, run this on the server:

```bash
for f in /etc/ssh/ssh_host_*_key.pub; do ssh-keygen -l -f "$f"; done
```

The fingerprint is the second field of a line. Which key the deploy is offered
depends on the server, so if a run stops with "host key fingerprint mismatch",
try the ED25519 one, then ECDSA, then RSA.

**Running a deploy**

Merging to `main` starts one. To start one by hand: Actions > Deploy to church
server > Run workflow, on `main`. Don't use "Re-run jobs" on an old run: it
deploys that run's commit again, not the latest one.

**What a deploy does**

- It must be started from `main`, and deploys the commit it was started on.
- The live apps are not touched until all three have built. A failed build
  changes nothing.
- After restarting, it checks that each app answers. If one doesn't, it goes
  back to the previous release and the run fails. Database changes from the
  migration are not undone.
- The last three releases are kept. To go back by hand, point `current` at an
  older folder in `releases/` and run `pm2 restart all`.

**When a deploy fails**

The run's log says where it stopped. The live site is only touched in the last
case.

| The log says | Cause and fix |
|---|---|
| `host key fingerprint mismatch` | `SSH_FINGERPRINT` is for another key. See the fingerprint steps above |
| `... is not installed, or not on the PATH over SSH` | Install it for all users (step 1) |
| `Missing .../api/.env` | `SSH_APP_DIR` is not the clone's top folder, or `.env` was never created (steps 3 and 4) |
| A build is `Killed` | The server ran out of memory while building |
| `No good answer from http://127.0.0.1:...` | That app crashed on start (3001 API, 3002 admin, 3003 video). Its recent errors are printed just below. The deploy has gone back to the previous release |

On the server, `pm2 status` shows the apps and `pm2 logs sotm-api --lines 60
--nostream` shows the API's log.

npm 12 does not run packages' install scripts unless the project allows them.
A package that builds itself on install then fails when the app starts, with
`Cannot find module ... .node`. This is why the API uses `bcrypt` 6, which
ships ready built. Prefer packages like that.

If the website loads but shows no messages, the browser is being refused:
check `ALLOWED_ORIGINS` (step 4) and the `API_URL` variable, then press F12
and read the Console.
