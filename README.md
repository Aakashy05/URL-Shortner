# URL Shortener

A small URL shortener built with Node.js, Express 5, MongoDB (Mongoose) and EJS.
Users sign up and log in, paste a long URL, and get a short link like
`http://localhost:4000/url/aB3dE9xZ`. Anyone who opens the short link is redirected
to the original URL; each visit is counted and timestamped.

## Features

- Sign up / log in / log out (passwords hashed with bcrypt, JWT + session cookie)
- Create short links (logged-in users only)
- Public redirects — no login needed to follow a short link
- Click count (`clickimpression`) and visit timestamps (`visitHistory`) per link

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer
- A MongoDB database — either a local MongoDB server or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## Setup

1. Install dependencies:

   ```powershell
   npm install
   ```

   If npm reports that it blocked bcrypt's install script and you later see bcrypt
   errors on signup/login, allow it and reinstall:

   ```powershell
   npm approve-scripts bcrypt
   npm install
   ```

2. Create a `.env` file in the project root (copy `.env.example`):

   ```powershell
   Copy-Item .env.example .env
   ```

   Then fill in the values:

   ```env
   MONGODB_URL=mongodb://127.0.0.1:27017/url-shortener
   secret_key=any-long-random-string
   ```

   | Variable      | Purpose                                                          |
   | ------------- | ---------------------------------------------------------------- |
   | `MONGODB_URL` | MongoDB connection string (local or Atlas `mongodb+srv://...`)   |
   | `secret_key`  | Secret used to sign login JWTs — keep it private                 |

   `.env` is git-ignored; never commit real credentials.

## Run

```powershell
npm run dev
```

This starts the server with nodemon (restarts on file changes). When you see

```
The Database is connected
The server is up at 4000
```

open <http://localhost:4000/home/signup> in your browser.

> The server only starts listening after MongoDB connects. If nothing is printed,
> check `MONGODB_URL` and that your database is reachable (for Atlas, make sure your
> IP is on the network access list).

### Pages and routes

| Method | Path             | Login required | What it does                         |
| ------ | ---------------- | -------------- | ------------------------------------ |
| GET    | `/home/signup`   | No             | Signup page                          |
| GET    | `/home/login`    | No             | Login page                           |
| GET    | `/home`          | No             | Home page with the "shorten" form    |
| POST   | `/auth/register` | No             | Create account, then log in          |
| POST   | `/auth/login`    | No             | Log in                               |
| POST   | `/auth/logout`   | No             | Log out                              |
| POST   | `/url`           | **Yes**        | Create a short link                  |
| GET    | `/url/:shortId`  | No             | Redirect to the original URL         |

## How to test

There are no automated tests yet (`npm test` is a placeholder). Test the app
manually with the steps below while `npm run dev` is running.

### 1. Sign up and log in

1. Go to <http://localhost:4000/home/signup>.
2. Enter an email, a username and a password of at least 6 characters, then submit.
   You should land on the home page (`/home`).
3. Click **Logout**, then log back in at <http://localhost:4000/home/login>.
   - A wrong password or unknown email should show an error on the login page.

### 2. Create a short link

1. On the home page, enter a full URL including the scheme, e.g.
   `https://www.wikipedia.org`, and click **Generate**.
2. A link like `http://localhost:4000/url/aB3dE9xZ` appears.

Creating a link requires being logged in. Login lasts 10 minutes; after that you are
sent to the login page when you try to create a link.

### 3. Follow the short link (no login needed)

1. Copy the generated link and open it in a **private/incognito window**
   (so you are not logged in).
2. You should be redirected to the original URL — not to the login page.
3. An unknown code, e.g. <http://localhost:4000/url/doesnotexist>, should return
   **404 url not found**.

You can also check the redirect from PowerShell (replace the code with yours):

```powershell
Invoke-WebRequest http://localhost:4000/url/aB3dE9xZ -MaximumRedirection 0 -SkipHttpErrorCheck | Select-Object StatusCode, @{n='Location';e={$_.Headers.Location}}
```

Expected: `StatusCode 302` and `Location` set to your original URL.
(`-SkipHttpErrorCheck` needs PowerShell 7; in Windows PowerShell 5.1 the command
reports the redirect as an error, but the message still shows the 302.)

### 4. Check visit tracking in the database

Open the link a few times, then look at the `urls` collection — with `mongosh`:

```powershell
mongosh "<your MONGODB_URL>" --eval "db.urls.find({}, {shortId:1, redirectedURL:1, clickimpression:1, visitHistory:1, createdAt:1}).toArray()"
```

or in MongoDB Compass / the Atlas "Browse Collections" view. For the link you
opened, you should see:

- `clickimpression` equal to the number of visits
- one `visitHistory` entry (with a `timestamp`) per visit
- `createdAt` and `updatedAt` fields

### 5. Check styling

Each page (signup, login, home, logout) should load its stylesheet from
`/css/<page>.css`. Quick check: <http://localhost:4000/css/home.css> should return
the CSS file, not a 404.

## Project structure

```
index.js                         App setup, routes, DB connection
routes/        auth.js           /auth/register, /auth/login, /auth/logout
               url.js            POST /url (create short link)
               staticRoute.js    /home pages
controllers/                     Route handlers (register, login, logout, shorten, redirect)
Middleware/authorizeUserByCookie.js   Login check for protected routes
services/cookieauth.js           In-memory session store
models/        urlSchema.js      Short link model
               users.js          User model
views/                           EJS pages
public/css/                      Stylesheets
```

## Known limitations

- Sessions are kept in memory, so restarting the server logs everyone out.
- Short links are not yet tied to the user who created them, and there is no
  "my links" page showing click stats.
- Enter URLs with `http://` or `https://`; a URL without a scheme (e.g.
  `google.com`) will not redirect correctly.
- The generated link on the home page is hardcoded to `http://localhost:4000`.
