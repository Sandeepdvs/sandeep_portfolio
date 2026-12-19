# Sandeep D V S: Portfolio

Personal portfolio of **Duravasula Venkat Sai Sandeep**, Synthesis & Physical Design Engineer (RTL to GDSII, 7/16/28nm).

A static site with no build step: plain HTML, CSS and a small JavaScript file for the animated chip-routing background.

## Structure

```
index.html        page content
assets/style.css  styles
assets/main.js    mobile nav + background animation
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Deploy on GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)`.
The site will be live at `https://sandeepdvs.github.io/sandeep_portfolio/`.

## Editing content

All text lives in `index.html`. Each project is an `<article class="card">` block in the Experience section; copy one to add a new project.
