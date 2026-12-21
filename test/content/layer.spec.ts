// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { describe, expect, it } from 'vitest';

import {
  createLayerTableCfg,
  exampleLayersTable,
  isSliceIdKey,
} from '../../src/content/layer.ts';

import { expectGolden } from '../setup/goldens.ts';

describe('LayersTable', () => {
  it('provides a list of layers', async () => {
    const json = exampleLayersTable();
    await expectGolden('content/layers.json').toBe(json);
  });
});
describe('createLayersTableCfg', () => {
  it('provides a sample Layers TableCfg', async () => {
    const tableCfg = createLayerTableCfg('example');
    await expectGolden('content/layers-table-cfg.json').toBe(tableCfg);
  });
});

describe('isSliceIdKey', () => {
  it('is false for _hash only', () => {
    expect(['_hash', '_polo', 'golf', '_'].map(isSliceIdKey)).toEqual([
      false,
      true,
      true,
      true,
    ]);
  });
});
