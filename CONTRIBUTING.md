# Contributing

This repository holds QuPai's plugins, one folder each under `plugins/`. Every change goes through a pull request, and `check.yml` must pass before it is merged.

## Development setup

You need Node.js 22.18 or later. Releases are built with Node.js 24.

```sh
cd plugins/<name>
npm ci --ignore-scripts
npm test
```

A plugin must build and pass its tests with no account, key or private repository.

## Adding a plugin

1. Create `plugins/<name>/` with a `package.json`. Its `test` script runs the tests, and `repository.directory` is `plugins/<name>`.
2. Add a `README.md`, a `LICENSE` and a `RELEASING.md` in that folder. Keep `README.md` the only file there whose name starts with `README`, because npm shows one of them as the package page.
3. Add `<name>` to the `plugin` list in `.github/workflows/check.yml`.
4. Add the plugin to the Plugins and Compatibility tables in the root `README.md`.

## Adding a skill

1. Create `plugins/<name>/skills/<skill>/SKILL.md`.
2. Write its front matter: `name`, equal to the folder name, and a one-line `description` in English that says when the agent should load the skill.
3. Keep long material in reference files beside `SKILL.md` and link to them from it.
4. Add the skill to the plugin's routing prompt and to the tests that count its skills.
5. Add the skill to the Skills table in the root `README.md`.

## Pull requests

- Branch from `main` and keep one topic per pull request.
- Say what changed, what was checked and what was not.
- Do not commit credentials, tokens, `.env` files or `.npmrc`.
- Version changes follow the plugin's `RELEASING.md`.

## Releases

Maintainers release each plugin from its tag, `<name>-v<version>`. See the plugin's `RELEASING.md`.
