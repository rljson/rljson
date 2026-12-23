# Changelog

## [Unreleased]

### One form for `add` and `remove`

- **New error `removeIsEmpty`**: a slice ids row or a layer whose `remove` is
  empty. Leave it out; an empty one gives the same content another hash.
- **New error `derivedRowChangesNothing`**: a slice ids row with a `base` that
  adds and removes nothing, and such a layer on the slice ids row of its base.
- Both are checked before the references, so an import that lets missing
  references pass still reports them.
- `layerAssignmentsDoNotMatchSliceIds` counts the assignments a layer inherits
  from its `base`. Before, a layer that changed one assignment on the slice
  ids row of its base was reported.
- The bakery example has no empty `remove` any more; its hashes changed.

### Validation: insert histories and cake references

- The rule on `isRoot`, `isHead` and `isShared`
  (`tableCfgHasRootHeadSharedError`) skips insert history tables: their
  config, made by `createInsertHistoryTableCfg`, sets none of the flags.
- `refsNotFound` reads the ref of a `CakeReference` (`{ ref, sliceIds }`).
  Before, such a reference was looked up as a hash and reported missing.

### Slice ids that start with `_`

- **New `isSliceIdKey(key)`**: whether a key of `add` or `remove` of a
  layer names a slice id. Only `_hash` does not; a slice id may start with
  `_`, as a hashed id can.
- `mergeLayer` and `resolveLayer` keep such slice ids; before, every key
  starting with `_` was skipped and the layer lost its assignment.
- The validator checks their components too
  (`layerComponentAssignmentsNotFound`).
- **New error `sliceIdsNamedHash`**: a slice ids row that adds or removes
  a slice id named `_hash`, which a layer could not tell from its own hash.

### Validation: rows of root and head tables need an id

- **New error `rootOrHeadTableRowsHaveNoId`**: a row of a root or head table
  whose `id` is missing, `null` or empty is reported with its table and
  hash. It completes `rootOrHeadTableHasNoIdColumn`, which checks only that
  the table definition has the column, as the doc of `TableCfg` asks.

### `Revision.version`: the version number of a revision

- **New optional field `version`** in `Revision`: a whole number that names
  the version of the successor. Revisions without it stay valid, and a
  revisions table that does not list the column is unchanged. The order of
  versions is up to the reader; nothing in this package sorts by it.
- **`exampleRevisionWithVersion()`**: an example revision that carries a
  version.

### `resolveLayer`: the assignments of a layer along its base chain

- **`mergeLayer(base, row)`** merges a layer with the resolved assignments
  of its base: `add` adds or overrides, the slice ids in `remove` are
  dropped, keys starting with `_` are skipped.
- **`resolveLayer(table, row)`** follows the `base` chain of a layer within
  its table, as `resolveSliceIds` does for slice ids, and throws on a
  missing base or a cycle.
- **`Layer.remove`** stays a record slice id → component ref; its doc now
  says what it means and how it differs from `SliceIds.remove`.

## [0.0.92]

### `HistoryContext`: who caused a change

- **New type `HistoryContext`**: free JSON that says who or what caused a
  change, with the fixed keys `user` (a `ShortUserId`), `type` (`user`,
  `service` or an own value) and `service`. `validateHistoryContext()` checks
  them, `isEmptyHistoryContext()` tells an empty one.
- **New optional columns `user`** (`number`) **and `context`** (`json`) in the
  insert history (`InsertHistoryRow`) and the edit history (`EditHistory`):
  the user as a plain number, the other keys of the context in `context`.
  `historyContextColumns()` splits a context into them, `historyContextOf()`
  joins them again. The data rows and their hashes stay untouched. Rows
  without a context stay valid; an existing history table gets the columns
  when it is extended with the new config.
- **`ShortUserId`**: an integer from 1 to 65535, `isShortUserId()`,
  `maxShortUserId`.
- **Users table**: `UserRow` (`id`, `shortId`, `displayName`), `UsersTable`,
  `createUsersTableCfg()`, `exampleUsersTable()`: maps the long ID of a user
  to the short one.
- **New optional field `ctx`** in `ConnectorPayload`: the `HistoryContext` of
  the announced change.

## [0.0.91]

### `ConnectorPayload.holders`: which node holds which ref

- **New optional field `holders`** (`RouteHolders`): per node id, the newest
  ref of the route that node holds completely. A hub sets it on what it sends
  its clients; a sender never does. A hint for readers, like `src`. Old
  payloads without the field stay valid.
- **New event `held`** in `syncEvents(route)`: `${route}:held`, client →
  server, with a `HeldPayload` (`{ r }`): the client's node holds that ref
  completely.

### The build runs on Windows

- **`pnpm run build` copies with a node script:** the READMEs and
  `src/example.ts` go into `dist` through `scripts/copy-readme-to-dist.js`
  instead of `cp` and `mkdir`, which `cmd.exe` refuses. `dist` holds the same
  files as before.

## [0.0.90]

### The rljson DNA 0.4.0: docs language first, no prompts hook

- `@rljson/dna-rljson` 0.4.0, on dna-gg 2.0: the guides and templates of the
  DNA live in `doc/en/`, `doc/de/` and `doc/fa/`. The Claude Code hook that
  would keep every prompt in a project management repo is gone, with
  `.claude/hooks` and `.claude/settings.json`. New are the architecture guide
  and the `/gg-review-architecture` skill.
- The own documentation follows: `doc/<file>` to `doc/en/<file>`, the blog
  posts to `pm/<lang>/2026-Q4/blog/`. The links point to the new places.

## [0.0.89]

### `ConnectorPayload.src`: the node a ref came from

- **New optional field `src`:** the node id of the client a hub received the
  ref from. The hub sets it when it relays the ref; a sender never does. A
  receiver may read the ref's data from that node first and fall back to the
  hub. Old payloads without the field stay valid.

### CLAUDE.md keeps this repo's own rules

- The rules every rljson repo shares (coverage, pinning, docs, releases,
  reviews) come with the rljson DNA: `doc/guides/rljson-guide.md` and
  `doc/guides/for-ai/rljson-review-guide.md`. `CLAUDE.md` no longer repeats
  them and no longer describes the old `gg one` workflow.

## [0.0.87]

### Developed in gg tickets

- **Developed in gg tickets.** The repo carries the rljson DNA (`@rljson/dna-rljson`): gg's `/gg-*` skills, the guides and the quick check (`.github/workflows/quick_check.yaml`).
- **Pull requests are checked by the quick check** (`gg one did commit`: every commit went through gg's local lint, tests and coverage). `Build and Test` runs on `main` after the merge.
- **`tsconfig.json` lists `node` in `types`:** TypeScript 6 includes no `@types` by default.
- **vitest also runs `test/**/*.test.ts`,** where gg's release writes the version test.
- **`minimumReleaseAgeExclude: ['@rljson/*']`:** pnpm 11 holds back packages younger than a day, and a release of the chain installs versions published minutes earlier.
- **Dependencies raised to their newest versions** (TypeScript 6 among them).

### Releases go through gg

**What changed for contributors.** A release happens only when the owner
runs `gg one do publish`, which merges first and uploads only what `main`
holds (`--merge-only` merges without a release); the CI publish was already
switched off. CLAUDE.md describes
the whole workflow through gg — `gg one do create ticket`, `gg one do
commit`, `gg one do push`, `gg one do publish`. The scripts gg replaces —
`create-branch.js`, `push-branch.js`, `wait-for-pr.js`, `publish-to-npm.js`,
`add-version-tag.js` — are removed.

## [0.0.1]

Initial commit.
