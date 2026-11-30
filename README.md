# LifeOS

A personal productivity dashboard for organizing tasks, projects, notes, and daily activity in one place.

**Live demo:** https://amirali0123.github.io/LifeOs/  
**Repository:** https://github.com/AmirAli0123/LifeOs

> LifeOS is a client-side web application. User data is stored locally in the browser using Local Storage; it does not currently provide accounts, cloud synchronization, or a hosted backend.

## Features

- **Dashboard** — overview of daily tasks, productivity indicators, and recent activity.
- **Tasks** — create, edit, complete, reopen, and delete tasks.
- **Projects** — organize work into projects and track related tasks.
- **Calendar** — view scheduled tasks by date.
- **Notes** — create and manage personal notes.
- **Analytics** — review task activity and completion trends.
- **Preferences** — language, appearance, and other interface settings.
- **Localization** — English and Persian interface support, including right-to-left layout.
- **Local-first storage** — data remains in the current browser profile.

Feature availability and behavior may evolve as the project develops. Focus-time and habit metrics should not be considered tracked unless explicitly implemented in a future release.

## Tech stack

- React
- TypeScript
- Vite
- Lucide React
- CSS

## Getting started

### Requirements

- Node.js (use a current LTS release)
- npm

### Install

```bash
git clone https://github.com/AmirAli0123/LifeOs.git
cd LifeOs/frontend
npm install
```

### Run locally

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173/`).

### Production build

```bash
npm run build
```

The build output is generated in `frontend/dist`.

### Preview the production build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Deployment

The project is configured for GitHub Pages at `/LifeOs/` through the Vite `base` setting. The GitHub Actions workflow in `.github/workflows/` builds the frontend and publishes the generated `frontend/dist` directory.

Live site: https://amirali0123.github.io/LifeOs/

## Data and privacy

LifeOS currently stores application data in the browser's Local Storage. This means:

- Data is specific to the browser and device where it was created.
- Clearing browser site data can remove locally stored information.
- Private browsing sessions may not retain data after the session ends.
- There is currently no user account, remote database, or automatic cross-device sync.

Export or backup functionality should be used where available before clearing browser data or changing devices.

## Project structure

```text
LifeOs/
├── .github/
│   └── workflows/       # GitHub Actions deployment workflow
└── frontend/
    ├── public/          # Static public assets
    ├── src/
    │   ├── modules/     # Feature pages (analytics, calendar, notes, projects, settings)
    │   ├── App.tsx      # Main application and dashboard
    │   └── ...
    ├── index.html
    ├── package.json
    ├── package-lock.json
    └── vite.config.ts
```

## Roadmap

- Improve validation and reliability of locally stored data.
- Expand automated tests for core user flows.
- Continue improving accessibility and responsive layouts.
- Strengthen backup and restore workflows.
- Evaluate optional synchronization only when a backend is introduced.

## Contributing

Bug reports and suggestions are welcome through GitHub Issues. Please include clear reproduction steps, expected behavior, and screenshots where useful.

## License

No license has been selected for this repository yet. Until a license is added, the default copyright rules apply; do not assume the code is available for reuse or redistribution.
