# TaskPilot

TaskPilot is a lightweight kanban board that runs entirely in the browser. It is designed as a clean GitHub-ready starter project: no build step, no backend, and no dependencies.

## Features

- Create tasks with title, description, priority, due date, and status
- Drag tasks between Todo, Doing, and Done columns
- Search and filter tasks
- Save automatically with `localStorage`
- Export and import board data as JSON
- Responsive layout for desktop and mobile

## Demo

Open `index.html` directly in a browser, or publish the repository with GitHub Pages.

## Project Structure

```text
.
+-- index.html
+-- src
|   +-- app.js
|   +-- styles.css
+-- .github
|   +-- workflows
|       +-- pages.yml
+-- .gitignore
+-- .nojekyll
+-- LICENSE
+-- README.md
```

## Getting Started

1. Clone the repository.
2. Open `index.html` in your browser.
3. Start adding tasks.

No installation is required.

## Publish To GitHub Pages

1. Push this folder to a GitHub repository.
2. Open the repository settings.
3. Go to **Pages**.
4. Set **Source** to **GitHub Actions**.
5. Push to the `main` branch, or run the `Deploy GitHub Pages` workflow manually.

GitHub will provide a public URL after deployment.

## License

MIT
