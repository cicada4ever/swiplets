# Cicada's Swiplets

A personal collection of Swiplets for [Swipt](https://github.com/swipt-automation/swipt).

## Swiplets

### Favorite Apps

A native SwiftUI-backed launcher interface that presents a two-column grid of favorite installed apps. Use **Manage** to add or remove apps; the selection is saved in the Swiplet's private data directory and survives reopening.

The initial selection is populated from these apps when they are installed:

- App Store
- Letterboxd
- Clock
- Camera
- Serializd
- GitHub
- Calculator
- a-Shell

The launcher discovers installed applications on the device and launches them by bundle identifier through the Swipt iOS device API.

## Repository layout

Each Swiplet is an independent Bun workspace:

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
└── README.md
```

Each workspace declares its Swipt metadata, app entry point, extension entry point, build script, and TypeScript check.

## Build

GitHub Actions builds on pushes to `main` and can also be started manually from **Actions → Build Swiplets → Run workflow**.

The pipeline:

1. Installs the pinned Swipt toolchain with Bun.
2. Type-checks every workspace.
3. Sets a monotonically increasing Swiplet build number.
4. Builds the Swiplet package and repository index with the official Swipt CLI.
5. Uploads the generated `dist/` folder as a workflow artifact.
6. Publishes the generated files in the `nightly` GitHub prerelease.

No local Node.js, Bun, Mac, or computer is required to compile the Swiplets.
