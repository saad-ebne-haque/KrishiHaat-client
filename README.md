# KrishiHaat Client

KrishiHaat is a farm-to-buyer marketplace for browsing harvest batches, pre-ordering crops, and managing orders. This directory contains the Next.js frontend.

- Live app: https://krishi-haat-client-gules.vercel.app/
- API repository: [../server](../server)

## Assignment requirements covered

- Responsive marketplace pages for browsing, searching, filtering, sorting, and viewing crop batches.
- Account registration and login, including Google sign-in when OAuth is configured on the server.
- Protected dashboards for buyers, operators, and administrators.
- Buyer order and payment history; operator batch and order management; administrator user-role assignment, crop, batch, and transaction management.
- Batch pre-order form, payment result pages, and order status views.
- Gemini-powered KrishiHaat AI Assistant with private saved chat history and multi-turn context.
- Dashboard charts, animated content with reduced-motion support, toast notifications, footer, and persistent light/dark theme.

## Requirements

- Node.js 20 or later
- npm
- A running KrishiHaat API (see [server setup](../server/README.md))

## Local setup

From this directory:

```bash
npm ci
```

Create `client/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000/api/auth
```

Set these public URLs to the deployed API endpoints when deploying the frontend. They are browser-visible configuration and must not contain secrets.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Marketplace home |
| `/batches` and `/batches/[id]` | Browse batches and view batch details |
| `/register` and `/login` | Create an account and sign in |
| `/dashboard/user` | Buyer overview |
| `/dashboard/user/orders` and `/dashboard/user/payments` | Buyer orders and payments |
| `/dashboard/operator` | Operator overview |
| `/dashboard/operator/add-batch` and `/dashboard/operator/my-batches` | Manage harvest batches |
| `/dashboard/admin` | Administrator overview |
| `/dashboard/admin/users`, `/crops`, `/batches`, and `/transactions` | Administrator management pages |
| `/dashboard/profile` | Account profile |
| `/ai-assistant` | Ask the KrishiHaat AI Assistant |

Payment gateway callbacks return to the `/payment/success`, `/payment/fail`, or `/payment/cancel` pages.

## Authentication and API

The frontend uses Better Auth for account sessions and obtains a short-lived API JWT from the server. Protected API requests include the bearer token; after a `401`, the client requests a fresh token and retries once. The server must allow the frontend origin through its `CLIENT_URL` CORS setting.

## Verification

Run `npm run lint` and `npm run build` from this directory. Live sandbox payment behavior and production behavior depend on the server's gateway configuration; a frontend page alone does not verify a completed payment.
