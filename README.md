# React Hook Form + TanStack Query + JSON Server

A working reference implementation that integrates **React Hook Form** with **TanStack Query (React Query)** against a local **JSON Server** mock REST API. The project demonstrates the full data lifecycle of a form: fetching remote data, seeding inputs, submitting mutations, invalidating the cache, and mapping server-side rejections back to individual field errors.
YouTube Lnk: https://youtu.be/XrXY38fPm34
---

## What the program does

The app renders a single **Profile Settings** form backed by a mock REST API running on `localhost:3001`. Here is what each layer is responsible for:

### Data fetching — `useQuery`

On mount, TanStack Query fires `GET /profile` under the cache key `["userProfile"]`. While the request is in-flight, `isLoading` is `true` and an explicit loading block is shown. Once the response resolves, a `useEffect` calls React Hook Form's `reset()` with the server payload, which seeds all four fields and sets the dirty-tracking baseline so the form knows what "unchanged" looks like.

### Form fields and client-side validation

| Field | Type | Rules |
|---|---|---|
| Username | Text input | Required, 3–30 chars, alphanumeric + underscores |
| Email | Email input | Required, valid email format |
| Bio | Textarea | Optional, max 300 chars |
| Notifications | Checkbox | Optional boolean |

Validation runs on submit. Errors render inline beneath each field.

### Save button — `isDirty` + `isPending`

The Save button is disabled until at least one field differs from the last `reset()` baseline (`isDirty === true`). It also disables while a mutation is in-flight (`mutation.isPending === true`). Both states are tracked natively — no manual `useState` flags.

### Data mutation — `useMutation`

Clicking Save fires `PUT /profile` with the full form payload. On success:

1. `queryClient.invalidateQueries(["userProfile"])` marks the cache stale and triggers a background re-fetch — the "↻ Syncing cache…" badge appears briefly in the header.
2. `reset(serverData)` is called with the confirmed server response, clearing `isDirty` and updating the form baseline to match what the server actually stored.

### Server-side conflict simulation — `setError`

If the email field contains `conflict@example.com`, the `mutationFn` short-circuits before issuing any network request and throws a 409-shaped error. The mutation's `onError` callback receives it and calls `setError("email", { message: "…" })`, which attaches the server rejection message directly to the email field inline — no banner, no page reload.

### Developer panel

A collapsible panel at the bottom of the form shows the live query cache, current mutation state flags, and a reminder of how to trigger the conflict scenario.

---

## Project structure

```
├── db.json                   # JSON Server database (single /profile object)
├── package.json              # npm scripts: dev, server, build
└── src/
    ├── main.jsx              # QueryClientProvider wraps the app
    ├── App.jsx               # Root component
    ├── index.css             # All styles
    ├── api/
    │   └── profileApi.js     # fetch() wrappers for GET and PUT /profile
    ├── hooks/
    │   └── useProfile.js     # useProfileQuery + useProfileMutation
    └── components/
        └── ProfileForm.jsx   # Form UI — RHF + TanStack Query wired together
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm v9 or later (bundled with Node)
- Git

---

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

### 2. Install dependencies

```bash
npm install
```

This installs React, Vite, React Hook Form, TanStack Query, and JSON Server.

### 3. Start the mock REST API

Open a terminal and run:

```bash
npm run server
```

JSON Server starts on `http://localhost:3001` and watches `db.json`. The `/profile` endpoint is immediately available:

```
GET  http://localhost:3001/profile
PUT  http://localhost:3001/profile
```

### 4. Start the development server

Open a **second terminal** and run:

```bash
npm run dev
```

Vite starts on `http://localhost:5173` (or the next available port). Open that URL in your browser.

> Both terminals must stay running at the same time — the API server and the dev server are separate processes.

---

## Available scripts

| Script | What it does |
|---|---|
| `npm run dev` | Starts the Vite development server with hot module replacement |
| `npm run server` | Starts JSON Server on port 3001, watching `db.json` |
| `npm run build` | Produces an optimised production build in `dist/` |
| `npm run preview` | Serves the production build locally for inspection |

---

## Testing the conflict scenario

1. Make sure both servers are running.
2. Change the **Email** field to `conflict@example.com`.
3. Click **Save Profile**.
4. The mutation short-circuits before sending any network request, and the error `"This email address is already registered to another account."` appears inline under the email field — routed there by `setError("email", { … })` inside the `onError` callback.

---

## Tech stack

| Library | Version | Role |
|---|---|---|
| [React](https://react.dev) | 19 | UI rendering |
| [Vite](https://vitejs.dev) | 8 | Dev server and bundler |
| [React Hook Form](https://react-hook-form.com) | 7 | Form state, validation, dirty tracking |
| [TanStack Query](https://tanstack.com/query) | 5 | Data fetching, caching, mutations |
| [JSON Server](https://github.com/typicode/json-server) | 1 | Local mock REST API |
