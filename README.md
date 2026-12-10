# Portfolio

Plain HTML/CSS/JS. No build step.

## Make it yours
1. Open `content.js`. Replace the placeholder name, email, Instagram, projects, about text and services.
2. Put images in `assets/` and point `image:` / `images:` / `portrait:` at them. Use `youtube: "VIDEO_ID"` for films.
3. Optional: paste a Formspree/Web3Forms URL in `formEndpoint` so the contact form emails you. Without it, the form opens the visitor's email app.
4. Preview: open `index.html`, or run `python -m http.server` and visit localhost:8000.

## Host on GitHub + Vercel (free)
1. Create a GitHub repo, then in this folder: `git init && git add . && git commit -m "portfolio" && git branch -M main && git remote add origin <repo-url> && git push -u origin main`
2. vercel.com → Add New → Project → import the repo → Deploy. Framework preset: Other. No build command.
3. Your site is live at `<project-name>.vercel.app`. Every `git push` redeploys. Add a custom domain under Project → Settings → Domains.
