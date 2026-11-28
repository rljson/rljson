<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# A payload names who holds a state

## Motivation

- A sync payload says which ref a route is at (`r`) and which client sent
  it (`c`). Who else holds that state, and which node holds which older
  one, it could not say.
- A node that misses rows under a ref can read them from any node that
  holds the ref completely. To find such a node it needs the holders, sent
  with the state, and a way for a node to say that it holds one.
- And the build failed on Windows: its last step used `cp` and `mkdir`,
  which `cmd.exe`, pnpm's script shell there, does not know in that form.

## Strategy

- A type for the holders of a route, and one for "I hold this ref".
- An optional field on the payload, so that a sender without holders
  stays valid.
- A sync event for the report, next to the route's other events.
- A Node script instead of the shell commands in the build.

## The holders of a route

- `RouteHolders` maps a node id to the newest ref that node holds:
  `Record<string, InsertHistoryTimeId>`. `routeHoldersExample()` shows the
  shape.
- `ConnectorPayload.holders` carries them, optional. The full example
  payload carries holders, so tests see the field.
- A holder holds a ref completely: every row under it is in its store. Who
  decides that, and when, is up to the side that sends the map.

## Saying what one holds

- `HeldPayload` is `{ r }`: the ref a node holds completely.
  `heldPayloadExample()` shows it.
- `syncEvents(route).held` is the event for it, `${route}:held`. The list
  of a route's sync events has eight entries now.

## A build that runs on Windows

- `pnpm build` ran `cp README* dist && mkdir dist/src && cp src/example.ts
  dist/src` at its end. `cmd.exe` reads `/src` as a switch, so the build
  stopped with a syntax error after vite and tsc had passed.
- `scripts/copy-readme-to-dist.js` does the same with Node's `fs`, on every
  platform. The `dist` it produces is the same as before.

## Result

- The payload can name the holders of a route's state, and a node has an
  event to say what it holds.
- Older senders and receivers are unaffected: the field is optional, and
  the new event is one more name in `syncEvents`.
- 320 tests, coverage at 100 %; the build passes in `cmd.exe` and in Git
  Bash.

## Open Points

- The holders are a hint, not a guarantee: a node named holder may have
  gone since. Readers have to fall back.
- Nothing in this repo checks that a holder really holds what it is named
  for; that belongs to the side that keeps the map.
