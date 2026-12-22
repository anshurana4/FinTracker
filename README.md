# FinTrack – Income & Expense Tracker

## Overview
A browser-based personal finance dashboard for students and individuals.

## Problem statement
Small daily expenses are easy to forget. FinTrack records them and shows what is left.

## Features
Add, edit and delete transactions; validation and feedback; live totals; search and type, category and month filters; category chart and monthly overview; CSV export; dark mode; responsive layout; LocalStorage saving.

## Tech stack
HTML5, CSS3, JavaScript (ES6+), LocalStorage, Git and GitHub.

## Structure
    FinTrack/
    ├── index.html
    ├── style.css
    ├── script.js
    ├── README.md
    └── assets/images/

## Setup and use
Open `index.html` in a browser. Click **Add Transaction**, fill in the form and save. Use the sidebar to view Transactions, Analytics and Settings.

## Screenshots
- Dashboard: _add assets/images/dashboard.png_
- Mobile: _add assets/images/mobile.png_

## Links
- GitHub: `<your-repository-link>`
- Live demo: `<your-deployment-link>`

## Git and deployment
    git init
    git add index.html assets
    git commit -m "Add page structure"
    git add style.css
    git commit -m "Add responsive styling"
    git add script.js
    git commit -m "Add transaction features"
    git add README.md
    git commit -m "Add documentation"
    git branch -M main
    git remote add origin https://github.com/YOUR-USERNAME/FinTrack.git
    git push -u origin main

Create an empty `FinTrack` repository on GitHub before adding the remote.

**GitHub Pages:** repository Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.

**Vercel:** import the repository at vercel.com/new, keep the preset "Other" and click Deploy.

## AI acknowledgement
AI tools were used for project planning, UI ideas, code generation, debugging help and learning explanations.
