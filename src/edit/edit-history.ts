// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { Json } from '@rljson/json';

import { ColumnCfg, TableCfg } from '../content/table-cfg.ts';
import { HistoryContext, ShortUserId } from '../history/history-context.ts';
import { RljsonTable } from '../rljson.ts';

export interface EditHistory extends Json {
  timeId: string;
  multiEditRef: string;
  dataRef: string;
  previous: string[];
  /** The user who caused the edit, see `historyContextColumns` */
  user?: ShortUserId;
  /** The rest of the history context, without `user` */
  context?: HistoryContext;
  _hash: string;
}

export type EditHistoryTable = RljsonTable<EditHistory, 'editHistory'>;

export const createEditHistoryTableCfg = (cakeKey: string): TableCfg =>
  ({
    key: `${cakeKey}EditHistory`,
    type: 'editHistory',
    columns: [
      {
        key: '_hash',
        type: 'string',
        titleLong: 'Hash',
        titleShort: 'Hash',
      },
      {
        key: 'timeId',
        type: 'string',
        titleLong: 'Time Identifier',
        titleShort: 'Time ID',
      },
      {
        key: 'multiEditRef',
        type: 'string',
        titleLong: 'Multi Edit Reference',
        titleShort: 'Multi Edit Ref',
        ref: {
          tableKey: `${cakeKey}MultiEdits`,
        },
      },
      {
        key: 'dataRef',
        type: 'string',
        titleLong: 'Data Reference',
        titleShort: 'Data Ref',
        ref: {
          tableKey: cakeKey,
        },
      },
      {
        key: 'previous',
        type: 'jsonArray',
        titleLong: 'Previous Values',
        titleShort: 'Previous',
      },
      {
        key: 'user',
        type: 'number',
        titleLong: 'User',
        titleShort: 'User',
      },
      {
        key: 'context',
        type: 'json',
        titleLong: 'Context',
        titleShort: 'Context',
      },
    ] as ColumnCfg[],
    isHead: false,
    isRoot: false,
    isShared: true,
  } as TableCfg);
