// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { hip } from '@rljson/hash';
import { Json } from '@rljson/json';

import { TableCfg } from '../content/table-cfg.ts';
import { RljsonTable } from '../rljson.ts';

import { ShortUserId } from './history-context.ts';

// .............................................................................
/**
 * A row of a users table: maps the long ID of a user to the short ID that the
 * history contexts carry.
 *
 * A short ID is given once and never again: a later row with the same `id`
 * keeps the short ID, a new user gets one that no row used before.
 */
export interface UserRow extends Json {
  /** The long ID of the user, e.g. the ID of an identity provider */
  id: string;

  /** The short ID of the user, see {@link ShortUserId} */
  shortId: ShortUserId;

  /** A name to show for the user */
  displayName?: string;

  /** The hash of the row */
  _hash?: string;
}

/** A table of users */
export type UsersTable = RljsonTable<UserRow, 'components'>;

/** The default key of the users table */
export const usersTableKey = 'users';

// .............................................................................
/**
 * Creates the TableCfg of a users table
 * @param key - The key of the table, `users` by default
 * @returns The TableCfg
 */
export const createUsersTableCfg = (key: string = usersTableKey): TableCfg => ({
  key,
  type: 'components',
  columns: [
    { key: '_hash', type: 'string', titleLong: 'Hash', titleShort: 'Hash' },
    { key: 'id', type: 'string', titleLong: 'User ID', titleShort: 'ID' },
    {
      key: 'shortId',
      type: 'number',
      titleLong: 'Short User ID',
      titleShort: 'Short ID',
    },
    {
      key: 'displayName',
      type: 'string',
      titleLong: 'Display Name',
      titleShort: 'Name',
    },
  ],
  isHead: true,
  isRoot: true,
  isShared: false,
});

// .............................................................................
/**
 * Returns an example users table
 */
export const exampleUsersTable = (): UsersTable =>
  hip<UsersTable>({
    _type: 'components',
    _data: [
      { id: 'user-4f1c-alice', shortId: 1, displayName: 'Alice' },
      { id: 'user-9b2e-bob', shortId: 2, displayName: 'Bob' },
    ],
    _hash: '',
  });
