# Components (reference snippets)

Plain HTML has no components, so the pieces that were React components are
repeated in each page. Each repeated block is marked with an HTML comment
(`HEADER`, `PAGE CONTENT`, `FOOTER`). To change the header or footer,
update it in every page. Class names are unchanged from the React version.

| Former React component | Where it lives now                                   |
| ---------------------- | ---------------------------------------------------- |
| `Header.jsx`           | `<header class="site-header">` in every page         |
| `Footer.jsx`           | `<footer class="footer">` in every page              |
| `PageIntro.jsx`        | `.section-label` + `.inner-hero` at the top of pages |
| `ProjectCard.jsx`      | `<article class="project-card">`                     |
| `ProjectArtwork.jsx`   | `<div class="project-media">` inside each card       |
