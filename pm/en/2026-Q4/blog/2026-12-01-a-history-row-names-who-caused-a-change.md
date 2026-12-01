<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# A history row names who caused a change

## Motivation

- The insert and the edit history said what changed when, but nowhere who
  caused it. Who created an object, who worked on it and who changed a
  value could not be answered from the data.
- The author must not go into the data rows: two users writing the same
  data would produce two hashes, and every row would grow.
- An author named by the long ID of an identity provider would make every
  history row grow by dozens of bytes.

## Strategy

- A type `HistoryContext` says who or what caused a change, as free JSON
  with three fixed keys
- It lives on the history row only; data rows and their hashes stay as
  they are
- The user is a short ID of one or two bytes; a users table maps the long
  ID to it
- The user is stored as a plain column, the rest as JSON, because Rljson
  hashes every nested object
- The sync payload carries the context, so a receiver can keep the author

## The history context

- `HistoryContext`: `user` (the short ID of the user, for a service the
  user it acts on behalf of), `type` (`user` by default, `service`, or an
  own value) and `service` (the ID of the service); any other key may be
  added
- `validateHistoryContext()` checks the fixed keys; a context of type
  `service` must name the service and the user
- `isEmptyHistoryContext()`, `historyContextExample()` and
  `serviceHistoryContextExample()` help callers and tests

## Two columns on every history row

- `InsertHistoryRow` and `EditHistory` get the optional columns `user`
  (`number`) and `context` (`json`); both table configs list them
- A nested `{ "context": { "user": 7 } }` would be stored with a hash of
  its own, about 50 bytes; `"user": 7` takes 9
- `historyContextColumns(context)` splits a context into the columns,
  `historyContextOf(row)` joins them again and drops the hash of the
  stored JSON
- Rows without the columns stay valid; an existing history table gets the
  columns when it is extended with the new config

## Short user IDs

- `ShortUserId` is an integer from 1 to 65535; `isShortUserId()` checks
  it, `maxShortUserId` names the limit, 0 stays free for "nobody"
- `UserRow` (`id`, `shortId`, `displayName`) and `createUsersTableCfg()`
  describe the users table that maps long IDs to short ones;
  `exampleUsersTable()` gives two rows
- A short ID is meant to be given once and never again, so an old history
  row never names a different user

## The sync payload

- `ConnectorPayload.ctx` carries the history context of the announced
  change; the full example payload shows it
- Old payloads without the field stay valid

## Open Points

- Who assigns short IDs, and how a store makes sure two writers never give
  the same one, is left to the code that uses the users table
- Nothing checks yet that a received context belongs to the sender
