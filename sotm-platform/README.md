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

## Deploying to the church server (planned)

`.github/workflows/deploy.yml` builds and deploys all three apps over SSH. It
only runs when started by hand (Actions > Deploy to church server) until the
server is ready.

**On the server, once** (Virtualmin with Apache, as root)

1. Install Git, Node.js 22.12 or newer and PM2 for all users (not with nvm:
   `node`, `npm` and `pm2` must work in a non-interactive SSH session).
2. In Virtualmin, create a virtual server for `segunobadje.org`, then
   `admin.segunobadje.org` and `api.segunobadje.org` as sub-servers of it, so
   all three belong to one Unix user. Give that user SSH login with a normal
   shell, and add the deploy key to its `~/.ssh/authorized_keys`.
3. As that user, clone this repo into a folder the user owns, outside
   `public_html` (the deploy refuses to run inside it, because the web server
   could then hand out the code and `.env`). That folder is the `SSH_APP_DIR`
   secret below. The user must be able to `git fetch` it: give the server a
   read-only deploy key for the repo. The clone is only used to fetch the code and to hold
   `.env`: each deploy is built in its own folder under `releases/`, and
   `current` is a link to the one that is live.
4. Create `sotm-platform/api/.env` in the clone with all the API settings
   above, including `DIRECT_URL`, because this deploy runs migrations.
   `ALLOWED_ORIGINS` needs `https://segunobadje.org`,
   `https://www.segunobadje.org` and `https://admin.segunobadje.org`.
5. Turn on the Apache modules `rewrite`, `headers`, `expires`, `proxy` and
   `proxy_http` (Webmin > Servers > Apache Webserver > Global configuration >
   Configure Apache Modules).
6. Get a Let's Encrypt certificate for each of the three domains in
   Virtualmin, and turn on its redirect from HTTP to HTTPS.
7. Run the first deploy (below), so that `current` exists.
8. Paste each block of `deploy/apache.conf` into that domain's HTTPS virtual
   host (Virtualmin > the domain > Configure Website > Edit Directives), with
   `APP_DIR` changed to the folder of the clone. For the website, replace the
   `DocumentRoot` line that is already there. Apply the changes.
9. Check that ports 3001, 3002 and 3003 are closed to the internet (Webmin >
   Networking > firewall). The apps only listen on the server itself, so this
   is a second lock.
10. Run `pm2 startup systemd -u USER --hp HOME` so the apps come back after a
    reboot, with the Unix user and its home folder filled in.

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
| Secret | `SSH_PRIVATE_KEY` | That user's private key |
| Secret | `SSH_FINGERPRINT` | The server's key fingerprint, starting `SHA256:`. On the server, run `ssh-keygen -l -f /etc/ssh/ssh_host_ed25519_key.pub \| cut -d ' ' -f2` |
| Secret | `SSH_APP_DIR` | Full path of the clone's folder on the server |
| Variable | `API_URL` | Public API address, e.g. `https://api.segunobadje.org` |

If the deploy stops with a fingerprint error, the server offered a different
key: use the fingerprint of `ssh_host_ecdsa_key.pub` or `ssh_host_rsa_key.pub`
instead.

**What a deploy does**

- It must be started from `main`, and deploys the commit it was started on.
- The live apps are not touched until all three have built. A failed build
  changes nothing.
- After restarting, it checks that each app answers. If one doesn't, it goes
  back to the previous release and the run fails. Database changes from the
  migration are not undone.
- The last three releases are kept. To go back by hand, point `current` at an
  older folder in `releases/` and run `pm2 restart all`.
