# Portfolio — HTML + CSS

A static portfolio website built with plain HTML and CSS (plus a few small
vanilla JavaScript files for the theme toggle, mobile menu and form check).
No build step or `npm install` is needed.

## Run locally

Open `index.html` in a browser. Optionally serve the folder:

```bash
python3 -m http.server 8000
```

## Structure

- `index.html` — Home page
- `src/pages/` — About, Skills, Projects, Experience, Contact pages
- `src/components/` — notes on the repeated header/footer/card blocks
- `src/styles.css` — shared responsive styles (light + dark theme)
- `src/scripts/` — `theme-init.js` (theme before paint), `main.js` (menu, theme toggle, footer year), `contact.js` (form validation)
- `public/` — images (posters, designs, portrait)

The contact form validates in the browser and shows a success message. It does not send or store messages.
