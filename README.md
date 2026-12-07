# Design Forge

One React application for the public website and authenticated admin dashboard,
with an Express/PostgreSQL API.

```text
apps/web/       Website and admin screens in one codebase
apps/api/       API, database schema, and upload storage
compose.yml    Production Nginx, API, PostgreSQL and Certbot stack
deploy/docker/ Production container builds and certificate-aware Nginx
deploy/aws/    Private S3 upload/read IAM policy
```

## Local development

Run `npm install`. Configure `apps/api/.env` using its `.env.example`, then
run `npm run db:setup` against your local PostgreSQL database.

```sh
npm run dev
```

- Website: http://localhost:3000
- Admin login: http://localhost:3000/admin/login
- Protected dashboard: http://localhost:3000/admin
- API: http://localhost:3002 (the site proxies `/api` to it)

The public site has no admin shortcuts. Login requires the administrator
configured in the API environment. The login form contains no demo password.
Local uploads use disk by default; production stores files in private S3 and
streams public portfolio images through the API. CloudFront is not required.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the unified frontend and API together |
| `npm run dev:web` | Run the frontend separately |
| `npm run dev:api` | Run the API separately |
| `npm run build` | Build the frontend and check API syntax |
| `npm run lint` | Check frontend TypeScript |
| `npm run test:api` | PostgreSQL/HTTP integration and upload-storage tests |
| `npm run test:web` | Playwright admin route/authentication browser tests |
| `npm run test:deploy` | Compose structure, deployment scripts and secret initialization checks |
| `npm run db:setup` | Apply schema and initialize existing content |
| `npm run smtp:verify` | Check configured SMTP connection/authentication without sending mail |

Production uses `docker compose up -d --build` after the initial domain,
credentials and certificate setup: [VPS deployment instructions](deploy/README.md).
API contract and booking rules: [API README](apps/api/README.md).

## Search engine setup

The public homepage includes a canonical URL, Open Graph/Twitter previews,
Organization/WebSite/Service structured data, and a readable HTML overview
before JavaScript starts. `/robots.txt` references `/sitemap.xml`, which lists
the single public page. Sections and modal views are not separate indexable URLs.
Metadata targets `https://designforge3d.com/`; update the domain in
`apps/web/index.html`, `apps/web/public/robots.txt`, `apps/web/public/sitemap.xml`,
and `apps/web/src/Router.tsx` if the production hostname changes.

The build generates non-indexable admin and 404 HTML shells. Production Nginx
serves unknown URLs with HTTP 404 rather than the homepage with HTTP 200.
The initial overview is a static fallback, not server rendering of the full
portfolio. Interactive content and current portfolio records still use JavaScript.

Run `npm run test:seo` to build and check SEO output. Browser SEO checks are
included in `npm run test:web`.

After deployment, verify ownership of designforge3d.com in Google Search
Console using its DNS TXT record, submit `https://designforge3d.com/sitemap.xml`,
and inspect the homepage URL. Validate structured data and the live HTTP status
of an unknown URL. Search indexing and rankings are controlled by search engines.
