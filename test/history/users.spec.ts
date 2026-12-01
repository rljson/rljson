// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { describe, expect, it } from 'vitest';

import { validateRljsonAgainstTableCfg } from '../../src/content/table-cfg';
import { isShortUserId } from '../../src/history/history-context';
import {
  createUsersTableCfg,
  exampleUsersTable,
  usersTableKey,
} from '../../src/history/users';
import { expectGolden } from '../setup/goldens';

describe('users', () => {
  describe('createUsersTableCfg', () => {
    it('creates the table config with the default key', async () => {
      const cfg = createUsersTableCfg();
      expect(cfg.key).toBe(usersTableKey);
      expect(cfg.type).toBe('components');
      await expectGolden('history/users-table-cfg.json').toBe(cfg);
    });

    it('takes another key', () => {
      expect(createUsersTableCfg('members').key).toBe('members');
    });
  });

  describe('exampleUsersTable', () => {
    it('matches the table config and has short IDs', () => {
      const table = exampleUsersTable();
      expect(table._hash).toBeTruthy();
      expect(
        validateRljsonAgainstTableCfg(table._data, createUsersTableCfg()),
      ).toEqual([]);
      for (const row of table._data) {
        expect(isShortUserId(row.shortId)).toBe(true);
        expect(row._hash).toBeTruthy();
      }
    });
  });
});
