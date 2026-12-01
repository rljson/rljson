// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { hsh } from '@rljson/hash';

import { describe, expect, it } from 'vitest';

import { createEditHistoryTableCfg } from '../../src/edit/edit-history';
import {
  historyContextColumns,
  historyContextExample,
  historyContextOf,
  isEmptyHistoryContext,
  isShortUserId,
  maxShortUserId,
  serviceHistoryContextExample,
  validateHistoryContext,
} from '../../src/history/history-context';
import { createInsertHistoryTableCfg } from '../../src/insertHistory/insertHistory';
import { exampleTableCfg } from '../../src/content/table-cfg';
import { validateRljsonAgainstTableCfg } from '../../src/content/table-cfg';

describe('HistoryContext', () => {
  describe('isShortUserId', () => {
    it('accepts integers from 1 to two bytes', () => {
      expect(isShortUserId(1)).toBe(true);
      expect(isShortUserId(255)).toBe(true);
      expect(isShortUserId(maxShortUserId)).toBe(true);
      expect(maxShortUserId).toBe(65535);
    });

    it('refuses 0, negatives, fractions, too large values and non-numbers', () => {
      expect(isShortUserId(0)).toBe(false);
      expect(isShortUserId(-1)).toBe(false);
      expect(isShortUserId(1.5)).toBe(false);
      expect(isShortUserId(maxShortUserId + 1)).toBe(false);
      expect(isShortUserId('1')).toBe(false);
      expect(isShortUserId(undefined)).toBe(false);
    });
  });

  describe('validateHistoryContext', () => {
    it('accepts the examples and free keys', () => {
      expect(validateHistoryContext(historyContextExample())).toEqual([]);
      expect(validateHistoryContext(serviceHistoryContextExample())).toEqual(
        [],
      );
      expect(validateHistoryContext({})).toEqual([]);
      expect(
        validateHistoryContext({ user: 3, type: 'automation', rule: 'r1' }),
      ).toEqual([]);
    });

    it('refuses what is not an object', () => {
      const error = ['The history context must be an object.'];
      expect(validateHistoryContext(null)).toEqual(error);
      expect(validateHistoryContext([])).toEqual(error);
      expect(validateHistoryContext('user')).toEqual(error);
    });

    it('refuses an invalid user', () => {
      expect(validateHistoryContext({ user: 0 })).toEqual([
        'The user of a history context must be an integer ' +
          'from 1 to 65535, but is 0.',
      ]);
    });

    it('refuses an invalid type', () => {
      const error = [
        'The type of a history context must be a non-empty string.',
      ];
      expect(validateHistoryContext({ type: '' })).toEqual(error);
      expect(validateHistoryContext({ type: 5 })).toEqual(error);
    });

    it('needs service and user for type service', () => {
      expect(validateHistoryContext({ type: 'service' })).toEqual([
        'A history context of type service must name the service.',
        'A history context of type service must name the user ' +
          'the service acts on behalf of.',
      ]);
    });

    it('refuses a service without type service', () => {
      expect(validateHistoryContext({ user: 1, service: 'import' })).toEqual([
        'Only a history context of type service names a service.',
      ]);
    });
  });

  describe('isEmptyHistoryContext', () => {
    it('is true without a defined value', () => {
      expect(isEmptyHistoryContext(undefined)).toBe(true);
      expect(isEmptyHistoryContext(null)).toBe(true);
      expect(isEmptyHistoryContext({})).toBe(true);
      expect(isEmptyHistoryContext({ user: undefined })).toBe(true);
    });

    it('is false with a value', () => {
      expect(isEmptyHistoryContext({ user: 1 })).toBe(false);
    });
  });

  describe('historyContextColumns', () => {
    it('stores the user flat and the rest in context', () => {
      expect(historyContextColumns(historyContextExample())).toEqual({
        user: 7,
      });
      expect(historyContextColumns(serviceHistoryContextExample())).toEqual({
        user: 2,
        context: { type: 'service', service: 'nightly-import' },
      });
    });

    it('drops undefined values and hashes', () => {
      expect(
        historyContextColumns({ user: undefined, rule: 'r', _hash: 'h' }),
      ).toEqual({ context: { rule: 'r' } });
    });

    it('returns nothing for no context', () => {
      expect(historyContextColumns(undefined)).toEqual({});
      expect(historyContextColumns({})).toEqual({});
    });
  });

  describe('historyContextOf', () => {
    it('joins the columns again', () => {
      const context = serviceHistoryContextExample();
      expect(historyContextOf(historyContextColumns(context))).toEqual(
        context,
      );
      expect(historyContextOf({ user: 7 })).toEqual({ user: 7 });
    });

    it('drops the hash of the stored context and a user in it', () => {
      expect(
        historyContextOf({
          user: 2,
          context: { type: 'service', user: 9, x: undefined, _hash: 'h' },
        }),
      ).toEqual({ user: 2, type: 'service' });
    });

    it('returns undefined for a row without context', () => {
      expect(historyContextOf({})).toBeUndefined();
      expect(historyContextOf({ user: null as any, context: {} })).toBeUndefined();
    });
  });

  describe('in the history tables', () => {
    it('is stored in the columns user and context', () => {
      const insertCfg = createInsertHistoryTableCfg(exampleTableCfg());
      const editCfg = createEditHistoryTableCfg('cake');
      for (const cfg of [insertCfg, editCfg]) {
        const user = cfg.columns.find((c) => c.key === 'user');
        const context = cfg.columns.find((c) => c.key === 'context');
        expect(user?.type).toBe('number');
        expect(context?.type).toBe('json');
      }
    });

    it('passes the validation of a history row', () => {
      const cfg = createInsertHistoryTableCfg(exampleTableCfg());
      const errors = validateRljsonAgainstTableCfg(
        [
          {
            timeId: '1700000000000:AbCd',
            tableRef: 'ref',
            route: '/table',
            ...historyContextColumns(serviceHistoryContextExample()),
          },
        ],
        cfg,
      );
      expect(errors).toEqual([]);
    });

    it('leaves the hash of the data untouched', () => {
      // The context goes into the history row, never into the data row
      const data = { a: 'x', b: 1 };
      const before = hsh(data)._hash;
      const row = {
        timeId: '1700000000000:AbCd',
        tableRef: before,
        route: '/table',
        ...historyContextColumns(historyContextExample()),
      };
      expect(hsh(data)._hash).toBe(before);
      expect(hsh(row)._hash).not.toBe(hsh({ ...row, user: 8 })._hash);
    });
  });
});
