# Contributing to LifeOS

Thanks for taking the time to contribute.

## Before opening an issue

- Search existing issues to avoid duplicates.
- Include the browser and operating system when reporting a bug.
- Provide reproducible steps and the behavior you expected.
- Remove personal data from screenshots and logs.

## Development setup

```bash
git clone https://github.com/AmirAli0123/LifeOs.git
cd LifeOs/frontend
npm install
npm run dev
```

Before submitting a change, run:

```bash
npm run build
npm run lint
```

## Pull requests

- Keep changes focused and describe the reason for the change.
- Include screenshots for visible UI changes.
- Avoid committing `node_modules`, build output, credentials, or personal data.
- Update documentation when behavior or setup instructions change.
