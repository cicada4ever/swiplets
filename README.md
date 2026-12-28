# Cicada's Swiplets

A growing collection of independent [Swipt](https://github.com/swipt-automation/swipt) extensions. This repository is intended to host multiple Swiplets, each maintained in its own workspace and built together through one shared toolchain.

## Browse the collection

Every top-level Swiplet folder is a separate project with its own manifest, source code, dependencies, and build configuration.

### Available Swiplets

| Swiplet | Description |
| --- | --- |
| [Favorite Apps](./favorite-apps) | A configurable launcher grid for opening favorite apps installed on your iPhone. |

More Swiplets can be added as independent workspaces without turning this repository into a single-purpose project.

## Install the collection

The recommended way to receive Swiplets and future updates is to add this repository in Swipt:

1. Open **Swiplets** in Swipt.
2. Choose **Add → Add Repository**.
3. Paste the repository feed URL:

```text
https://github.com/cicada4ever/swiplets/releases/download/nightly/swiplets.json
```

4. Open the repository in Swipt and install the Swiplets you want.

You can also install an individual `.swiplet` package from the [latest nightly release](https://github.com/cicada4ever/swiplets/releases/tag/nightly).

## Repository structure

Each Swiplet lives in its own directory and is registered as a workspace in the root `package.json`.

```text
.
├── .github/
│   ├── build.sh
│   └── workflows/
│       └── build.yml
├── favorite-apps/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx
│       └── extension.ts
├── package.json
├── bun.lock
├── .gitignore
└── README.md
```

The root workspace configuration and shared build workflow make it possible to maintain and compile multiple Swiplets together. Each project keeps its own Swipt metadata, app and extension entry points, and project-specific configuration.

## Adding another Swiplet

1. Create a new top-level directory for the Swiplet.
2. Add its own `package.json` with the required Swipt metadata, app entry point, and any extension entry point it needs.
3. Add its source files and project configuration.
4. Register the new directory in the root `workspaces` array.
5. Add any required dependencies to that workspace and update the lockfile.
6. Push the changes to `main`. The shared workflow installs dependencies, checks the workspaces, and builds the collection.

Keep each Swiplet independent: its source, metadata, version, and dependencies should live with that Swiplet rather than being mixed into another project's folder.

## Automated builds

GitHub Actions runs automatically when changes are pushed to `main`. You can also start a build manually from **Actions → Build Swiplets → Run workflow**.

The workflow:

1. Sets up Node.js and Bun on a GitHub-hosted runner.
2. Installs dependencies for the workspace collection.
3. Runs the available workspace checks.
4. Assigns the build number.
5. Builds the Swiplet packages and repository index using the Swipt toolchain.
6. Uploads the generated `dist/` files as a workflow artifact.
7. Publishes the packages and `swiplets.json` feed in the `nightly` GitHub release.

Builds run on GitHub, so a Mac or local development machine is not required to compile the collection.

## Development references

- [Swipt project](https://github.com/swipt-automation/swipt)
- [Swipt documentation](https://swipt.io/en/docs/swiplets/)
- [Official Swiplets collection](https://github.com/swipt-automation/official-swiplets)
