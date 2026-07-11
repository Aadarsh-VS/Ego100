# Putting ego100 on the internet

This walks through hosting all three pieces for free, so anyone with the link can use it — not just your own computer.

We'll use three free services:
- **Neon** — hosts the database
- **Render** — hosts the server
- **Vercel** — hosts the client (the actual website)

## 1. Put your code on GitHub

If you haven't already, create a GitHub account at github.com, then create a new repository called `ego100` and upload your whole `ego100` folder to it (drag and drop works on the GitHub website, under "uploading an existing file").

## 2. Set up the database (Neon)

1. Go to **neon.tech**, sign up for free
2. Create a new project, name it `ego100`
3. Once created, find the **connection string** — it looks like `postgres://user:pass@host/dbname`. Copy it somewhere safe.
4. In Neon's dashboard, find the **SQL Editor**
5. Open `database/schema.sql` from your project on your computer, copy all the text, paste it into Neon's SQL editor, and run it
6. You should see success messages — your tables now exist in the cloud

## 3. Set up the server (Render)

1. Go to **render.com**, sign up free (you can sign up with your GitHub account, which makes this easier)
2. Click **New +** → **Web Service**
3. Connect your `ego100` GitHub repository
4. When asked to configure:
   - **Root directory**: `server`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
5. Scroll to **Environment Variables** and add:
   - `DATABASE_URL` = the connection string you copied from Neon
6. Click **Create Web Service**. Wait a few minutes for it to build.
7. Once it's live, Render gives you a URL like `https://ego100-server.onrender.com` — copy this, you'll need it next.

## 4. Set up the client (Vercel)

1. Go to **vercel.com**, sign up free with GitHub
2. Click **Add New** → **Project**
3. Import your `ego100` repository
4. When asked to configure:
   - **Root directory**: `client`
   - Framework preset: it should auto-detect **Vite**
5. Before deploying, add an environment variable:
   - `VITE_API_URL` = your Render server URL + `/api`, e.g. `https://ego100-server.onrender.com/api`
6. Click **Deploy**. Wait a minute or two.
7. Vercel gives you a URL like `https://ego100.vercel.app` — **this is the link you share with friends**.

## 5. Connect the two (one last step)

Go back to **Render** → your server → **Environment**, and add:
- `CLIENT_URL` = your Vercel URL, e.g. `https://ego100.vercel.app`

This tells the server to only accept requests from your actual website. Save — Render will redeploy automatically.

## 6. Test it

Open your Vercel link in a browser. Create a profile. Ask a friend to open the same link on their own phone or computer — they should see the same data, since it's all stored in the shared Neon database.

---

**Costs:** all three services above have generous free tiers suitable for a small project like this. Render's free tier sleeps after inactivity and takes ~30 seconds to wake up on the first request — normal, not a bug.

**If something doesn't load:** open your browser's dev tools (F12) → Console tab, and check for red error messages. The most common issue is a typo in one of the environment variables above.
