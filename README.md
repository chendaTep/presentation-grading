# Presentation Grading Rubric App

A fast, frontend-only presentation grading web application built with **React, TypeScript, Vite, Tailwind CSS, and shadcn/ui**. Runs completely in the browser with `localStorage` persistence and formal **Print / Save as PDF** output — ready for static hosting on **GitHub Pages**.

## Features

- **School Logo & PDF Header**: Upload your school logo (PNG, SVG, JPG, or WebP) and optionally set your institution/course name. Stored locally in your browser and printed automatically at the top of every PDF grading sheet.
- **Team & Individual Scoring Modes**: Switch between **Team** (with Team/Group Name and a Team Members list sharing the unified team score) and **Individual** (Student Name + optional ID/Class).
- **Dynamic Rubric Builder**: Pre-loaded with 5 criteria summing to **10.0** points. Add, edit inline, delete, and reorder criteria via Move Up/Down buttons or drag-and-drop.
- **Live Score & Weight Validation**: Real-time `Total Score: X.XX / Y.YY` readout, decimal step toggle (`0.25` or `0.5`), strict `[0, maxPoints]` clamping, configurable target total (default `10`), and live warning badge whenever criteria max points don't match the target total.
- **Local Persistence & History**: Auto-saves your active draft to `localStorage` and lets you save, search, load, update, and delete past graded presentations.
- **Print / Save as PDF**: Clean `@media print` layout hides all interactive UI and generates a crisp formal grading sheet with School Logo, Presentation Details, Team Members, Criteria Table, Final Score, Overall Feedback, and Evaluator Signature/Date line.

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deploying to GitHub Pages

`vite.config.ts` is already configured with `base: './'` so the built static files work cleanly under any GitHub Pages repository path (`https://<username>.github.io/<repo-name>/`).

### Option 1: Automatic deploy via GitHub Actions (Recommended)

1. Push this repository to GitHub on the `main` branch.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push a commit (or run the **Deploy to GitHub Pages** workflow manually from the **Actions** tab). Your site will publish automatically.

### Option 2: Manual static upload

1. Run `npm run build`.
2. Deploy the generated `dist/` folder to GitHub Pages (or any static host).

> If you prefer an explicit subpath instead of `base: './'`, update `base` in `vite.config.ts` to `'/<repo-name>/'`.
