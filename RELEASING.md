# Releasing QuPilot

The npm package is `@quspect/qupilot`. Its first release is **0.1.0**. This repository does not publish on push or tag. An npm administrator publishes a reviewed artifact manually.

## 1. Prepare a candidate

Use a clean checkout of the intended commit with Node.js 24 and npm 11. Run all commands from the repository root. Make sure the version in `package.json` and the root package entries in `package-lock.json` agree. For a later release, update the version and example tarball names before review.

```sh
npm ci --ignore-scripts
npm test
npm pack
```

`npm pack` builds `client.js` through the prepack script. It creates `quspect-qupilot-0.1.0.tgz` for the initial release. Inspect the file list and record the archive digest.

```sh
tar -tzf quspect-qupilot-0.1.0.tgz
shasum -a 256 quspect-qupilot-0.1.0.tgz
```

The tarball should contain one DSH bundle and its CLI, the compiled Web client, login and MCP adapters, icon and locales, prompt, seven skill directories, 74 algorithm notes, documentation, license and notices. Exclude development dependencies, generated test output, credentials, private service code and SDK implementation files.

## 2. Smoke-test the archive

Test in an isolated DSH home. The example below runs in a subshell so the temporary setting does not persist.

```sh
(
  export DSH_HOME="$(mktemp -d)"
  dsh plugin --profile web add "$PWD/quspect-qupilot-0.1.0.tgz"
  dsh web --dump-config
)
```

Check that `qupilot` and `qupilot-skills` appear once each. In an isolated Web session test the QuPilot account dialog, a Bell circuit and a follow-up with an X gate. Verify that charts precede the final text and survive reload. Use a test account if connecting to QuPai. Online model and tool usage may incur costs.

## 3. Administrator publication

Confirm npm organization access for `@quspect` and run `npm whoami` in the administrator's own terminal. Verify that the intended version is unpublished and that the release owner permits public distribution of the reviewed files. Never commit an npm token or send a one-time code to another person.

Publish the exact artifact that passed the checks. For the initial stable release the administrator runs

```sh
npm publish ./quspect-qupilot-0.1.0.tgz --access public --tag latest
```

For a beta, use a prerelease version such as `0.1.1-beta.1` and the `beta` tag together. DSH uses the version to identify prereleases. See [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/) and [npm distribution tags](https://docs.npmjs.com/cli/v11/commands/npm-dist-tag/).

## 4. Verify the registry release

```sh
npm view @quspect/qupilot@0.1.0 version dist.integrity bin
npx @quspect/qupilot@0.1.0 --version
```

Use a clean Web profile to test `npx @quspect/qupilot@latest install`. Verify the installed version and that DSH saved a registry dependency. The CLI passes its own exact version to the DSH plugin manager. An existing preview profile requires the explicit `migrate` command. Publish a new patch version for any corrections.
