<!-- SPDX-License-Identifier: EPL-2.0 -->

# Publishing @knowvah/dot-engine and @knowvah/dot-engine-mathjax

Releases are automated with **semantic-release + npm Trusted Publishing (OIDC)** —
no long-lived tokens. Day to day you never run `npm publish`: merge a PR whose
commits are Conventional Commits (`feat:` / `fix:` / `feat!:`) and GitHub Actions
derives the version, publishes, tags, and creates the GitHub Release. See the
[Releasing section of CONTRIBUTING](CONTRIBUTING.md#releasing-semantic-release).

Both packages are released together, with one version and one tag
([ADR-0011](docs/adr/0011-latex-math-in-labels.md)), whichever of them changed. The
plugin's peer range for dot-engine is set to `^<version>` as the version is written.

The one-time trusted-publisher setup below is already done for
`@knowvah/dot-engine`; it's kept here as reference (and for future packages). For the
plugin, see [The first release of the plugin](#the-first-release-of-the-plugin).

## One-time trusted-publisher setup (reference — already done)

### 1. Create the `@knowvah` npm org

npmjs.com → **Add Organization** → `knowvah` (the free tier is fine). This owns
the `@knowvah/*` scope so the scoped packages can be published.

### 2. Do the first publish manually (to create the package)

Trusted publishing is configured on a package's *Settings* page, which requires
the package to **already exist** on npm. So the very first
`@knowvah/dot-engine` publish is manual, done interactively with your 2FA:

```sh
git checkout main && git pull        # publish from the released tree
npm run publish:check                # typecheck + build + packed-types check + `npm pack --dry-run`
npm login                            # once per machine
npm publish                          # publishes 0.1.0; prompts for your 2FA OTP
```

`prepublishOnly` re-runs typecheck + build, so a stale `dist/` can't ship.
`publishConfig.access` is already `public` — no `--access` flag needed.

### 3. Configure the trusted publisher (so CI publishes from now on)

npmjs.com → **@knowvah/dot-engine → Settings → Trusted Publishers → Add →
GitHub Actions**:

| Field | Value |
| --- | --- |
| Organization or user | `knowvah` |
| Repository | `dot-engine` |
| Workflow filename | `release.yml` |
| Environment | `release` |

After this, you never publish `@knowvah/dot-engine` by hand again.

### 4. Deprecate the old `graphviz-ts` package

The predecessor `graphviz-ts` (unscoped, date-stamp versions up to
`0.1.26072117`) is superseded. Point installers at the new name:

```sh
npm deprecate graphviz-ts "renamed to @knowvah/dot-engine"
```

### 5. (Optional) gate publishes behind an approval

The `release` environment is auto-created on the first workflow run with no
protection. To require a manual approval before each publish, add reviewers:
GitHub → repo **Settings → Environments → `release` → Required reviewers**.

> The sibling **`@knowvah/dot-plugins`** monorepo publishes the same way. Repeat
> steps 1–3 there for each package (`@knowvah/dot-core`,
> `@knowvah/dot-markdown-it`, `@knowvah/vitepress-plugin-dot`,
> `@knowvah/eleventy-plugin-dot`, `@knowvah/docusaurus-plugin-dot`,
> `@knowvah/dot-react`), with repository `dot-plugins`, workflow `release.yml`,
> environment `release`.

## The first release of the plugin

`@knowvah/dot-engine-mathjax` must exist on npm, and trust `release.yml`, **before** the
commit that adds it to `.releaserc.json` reaches `main`. Otherwise every release stops at
the check of npm's credentials, with nothing tagged or published.

A trusted publisher that has not published within **2 days** expires, so do all of this
in one go, from the branch of the release (npm 11.15 or later, with 2FA on the account):

```sh
npm ci
npm login
cd packages/mathjax
npm publish --tag bootstrap          # 0.0.0-development, only to create the package
npm trust github @knowvah/dot-engine-mathjax --repo knowvah/dot-engine \
  --file release.yml --env release --allow-publish
npm trust list @knowvah/dot-engine-mathjax
```

Then merge. After the release:

```sh
npm view @knowvah/dot-engine-mathjax dist-tags peerDependencies "--@knowvah:registry=https://registry.npmjs.org/"
npm deprecate @knowvah/dot-engine-mathjax@0.0.0-development "use the latest version"
```

If npm takes dot-engine but not the plugin, the tag is already there and a new run of the
workflow does nothing. Fix the cause and merge a `fix:` commit: the next release has both.

## Day-to-day releasing (after the bootstrap)

1. Open a PR whose **commits are Conventional Commits** — `fix:` (patch),
   `feat:` (minor), `feat!:` / `BREAKING CHANGE:` (major). PRs land as merge
   commits, so semantic-release reads each commit. `docs:`/`chore:`/`ci:`
   commits publish nothing.
2. Merge it. The **Release** workflow runs semantic-release, which — if the
   commit is releasable — pushes the `v<version>` tag, publishes both packages to
   npm via OIDC (with provenance), and creates a GitHub Release with the notes.

No `NPM_TOKEN`, no `npm publish`, no version bumping, no changeset files. The
version lives in the git tag / npm / GitHub Release (`package.json` stays
`0.0.0-development`).

## What gets published

`package.json` `files`: `dist/` (esbuild ESM bundles + `.d.ts`) and `src/`
(excluding tests). `README.md` + `LICENSE` (EPL-2.0) are always included by npm.
Entry points of dot-engine:

| import | bundle | types |
| --- | --- | --- |
| `@knowvah/dot-engine` | `dist/index.js` | `dist/index.d.ts` |
| `@knowvah/dot-engine/api` | `dist/api.js` | `dist/api/index.d.ts` |
| `@knowvah/dot-engine/render` | `dist/render.js` | `dist/render/index.d.ts` |

The plugin ships `dist/index.js` (one bundle, with MathJax and its font), its types, and the
licence notices.

`canvas` is an **optional** peer dependency (text measurement defaults to the
built-in Estimate measurer; no native deps required).

## Removing a published version

- Within **72 h** of publishing: `npm unpublish @knowvah/dot-engine@<version>`.
- A version number can **never be reused** — cut a new one via a new releasable commit.
- After 72 h, prefer `npm deprecate @knowvah/dot-engine@<version> "<message>"`
  (keeps it installable, warns on install).

## Notes

- Trusted publishing requires npm **≥ 11.5.1** (the workflow upgrades it);
  provenance is automatic — no `--provenance` flag.
- npm is retiring 2FA-bypass **token** publishing (sensitive-op limits ~Aug 2026;
  no direct token publish ~Jan 2027), which is why CI uses OIDC rather than a
  long-lived publish token. Interactive `npm publish` with 2FA (step 2) stays
  supported for the one-time bootstrap.
