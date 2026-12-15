# Put the page online with Render + christmas.thesanctum.space

Render publishes the site from a GitHub repository. Every time a file changes in the repository, Render updates the site on its own (usually within a minute).

## 1. Put the files on GitHub

1. Sign in at github.com (create a free account if needed).
2. Click **+ → New repository**. Name: `christmas-landing`. Private is fine. Click **Create repository**.
3. On the empty repository page, click **uploading an existing file**.
4. Drag in **all** the site files and folders: `index.html`, `styles.css`, `app.js`, `config.js`, `translations.js`, `privacy.html`, the `data` folder, the `apps-script` folder, the `docs` folder and `README.md`.
5. Click **Commit changes**.

## 2. Create the static site on Render

1. Sign in at dashboard.render.com (you can sign in with GitHub).
2. Click **+ New → Static Site**.
3. Connect your GitHub account if asked, and pick the `christmas-landing` repository.
4. Fill in:
   - Name: `sanctum-christmas`
   - Branch: `main`
   - Build Command: leave empty (if Render insists on one, type `echo done`)
   - Publish Directory: `.` (just a dot)
5. Click **Deploy Static Site**. After a minute you get a link like `https://sanctum-christmas.onrender.com`. Open it on your phone to check.

Static sites on Render are free and don't "sleep", so the page always loads fast.

## 3. Connect christmas.thesanctum.space

**In Render**

1. Open your static site → **Settings** → **Custom Domains** → **+ Add Custom Domain**.
2. Type `christmas.thesanctum.space` and save.
3. Render shows what DNS record to add: a **CNAME** pointing to your `….onrender.com` address. Keep this tab open.

**In Hostinger**

1. Sign in to hPanel → **Domains** → `thesanctum.space` → **DNS / Nameservers** → **DNS records**.
2. If a record named `christmas` already exists, delete it first.
3. Add a new record:
   - Type: **CNAME**
   - Name: `christmas`
   - Points to / Target: `sanctum-christmas.onrender.com` (exactly what Render showed, without `https://`)
   - TTL: leave the default
4. Click **Add record**.

**Back in Render**

1. Click **Verify** next to the domain. It can take from a few minutes up to a few hours for DNS to update.
2. Render adds the HTTPS certificate by itself. When it shows **Certificate issued**, `https://christmas.thesanctum.space` is live.

Note: this only works if Hostinger really manages the DNS of thesanctum.space (hPanel shows Hostinger nameservers). If the nameservers point somewhere else, add the same CNAME record there instead.

## Updating the site later

Edit a file on github.com (open it → ✏️ pencil → change → **Commit changes**). Render redeploys automatically. Typical edits: `config.js` (links, Apps Script URL), `translations.js` (texts), `data/offers-fallback.json` (backup numbers).

## Alternative: GitHub Pages

In the repository: **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**. GitHub Pages on a private repository needs a paid GitHub plan; on a public one it's free. For the subdomain, enter `christmas.thesanctum.space` under **Custom domain**, and in Hostinger add a CNAME `christmas` → `<your-github-username>.github.io`.
