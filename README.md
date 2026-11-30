<div align="center">

# LifeOS

**A personal productivity workspace to plan tasks, organize projects, and understand your progress.**

[Live Demo](https://amirali0123.github.io/LifeOs/) · [Report a Bug](https://github.com/AmirAli0123/LifeOs/issues)

</div>

## Dashboard preview

![LifeOS dashboard preview](assets/lifeos-dashboard.png)

## What is LifeOS?

LifeOS is a personal productivity dashboard built with React, TypeScript, and Vite. It brings everyday planning into one interface, with task management, projects, notes, calendar views, analytics, and customizable preferences.

## Features

- Dashboard overview and daily progress
- Task creation, editing, completion, and deletion
- Project organization
- Calendar view
- Personal notes
- Productivity analytics
- English and Persian interface support
- Dark and light appearance options
- Browser-based data storage with Local Storage

## Tech stack

- React
- TypeScript
- Vite
- Lucide React
- CSS

## Run locally

### Requirements

- Node.js (current LTS recommended)
- npm

### Setup

```bash
git clone https://github.com/AmirAli0123/LifeOs.git
cd LifeOs/frontend
npm install
npm run dev
```

Open the local address printed by Vite (usually `http://localhost:5173/`).

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Deployment

LifeOS is configured for GitHub Pages. The Vite base path is `/LifeOs/`, and the repository includes a GitHub Actions workflow for deployment.

**Live site:** https://amirali0123.github.io/LifeOs/

## Data storage and privacy

LifeOS currently stores its application data in the browser's Local Storage. Data is local to the browser profile and device where it was created. There is no account system, hosted database, or automatic cross-device synchronization at this time.

Clearing browser site data may delete locally stored information. Keep a backup of important data using the application's backup/export features where available.

## Contributing

Suggestions and bug reports are welcome through [GitHub Issues](https://github.com/AmirAli0123/LifeOs/issues). See [CONTRIBUTING.md](CONTRIBUTING.md) for development and contribution guidance.

## License

A license has not yet been selected for this repository. Until a license is added, the default copyright rules apply.
