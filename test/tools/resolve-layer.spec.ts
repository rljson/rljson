// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { hip } from '@rljson/hash';

import { describe, expect, it } from 'vitest';

import { Layer, LayersTable } from '../../src/content/layer';
import { ref } from '../../src/tools/ref';
import { mergeLayer, resolveLayer } from '../../src/tools/resolve-layer';

const layer = (props: Partial<Layer>): Layer => ({
  sliceIdsTable: 'cars',
  sliceIdsTableRow: 'carsRow',
  componentsTable: 'prices',
  add: {},
  ...props,
});

const prices2025 = hip<Layer>(
  layer({ add: { taycan: 'p1', macan: 'p2', ex30: 'p3' } }),
);
const prices2026 = hip<Layer>(
  layer({
    base: ref(prices2025),
    add: { taycan: 'p4', ex90: 'p5' },
    remove: { macan: 'p2' },
  }),
);
const prices2027 = hip<Layer>(
  layer({
    base: ref(prices2026),
    add: { macan: 'p6' },
    remove: { ex30: 'p3' },
  }),
);
const layers = hip<LayersTable>({
  _type: 'layers',
  _data: [prices2025, prices2026, prices2027],
});

describe('mergeLayer(base, row)', () => {
  it('returns the assignments of a layer without a base', () => {
    expect(mergeLayer({}, layer({ add: { a: 'x', b: 'y' } }))).toEqual({
      a: 'x',
      b: 'y',
    });
  });

  it('adds, overrides and removes assignments of the base', () => {
    expect(
      mergeLayer(
        { a: 'x', b: 'y' },
        layer({ add: { b: 'z', c: 'w' }, remove: { a: 'x' } }),
      ),
    ).toEqual({ b: 'z', c: 'w' });
  });

  it('drops a slice id that the layer adds and removes', () => {
    expect(
      mergeLayer({}, layer({ add: { a: 'x', b: 'y' }, remove: { a: 'x' } })),
    ).toEqual({ b: 'y' });
  });

  it('skips keys that are no slice ids', () => {
    expect(mergeLayer({}, prices2025)).toEqual({
      taycan: 'p1',
      macan: 'p2',
      ex30: 'p3',
    });
  });

  it('keeps slice ids that start with _', () => {
    const row = hip<Layer>(layer({ add: { _polo: 'p1', golf: 'p2' } }));
    expect(mergeLayer({}, row)).toEqual({ _polo: 'p1', golf: 'p2' });
    expect(
      mergeLayer(
        { _polo: 'p1', golf: 'p2' },
        layer({ remove: { _polo: 'p1' } }),
      ),
    ).toEqual({ golf: 'p2' });
  });
});

describe('resolveLayer(table, row)', () => {
  it('returns the assignments of a layer without a base', () => {
    expect(resolveLayer(layers, prices2025)).toEqual({
      taycan: 'p1',
      macan: 'p2',
      ex30: 'p3',
    });
  });

  it('resolves a derived layer', () => {
    expect(resolveLayer(layers, prices2026)).toEqual({
      taycan: 'p4',
      ex30: 'p3',
      ex90: 'p5',
    });
  });

  it('resolves a chain of bases', () => {
    expect(resolveLayer(layers, prices2027)).toEqual({
      taycan: 'p4',
      ex90: 'p5',
      macan: 'p6',
    });
  });

  it('throws if a base is not in the table', () => {
    const table = hip<LayersTable>({ _type: 'layers', _data: [prices2025] });

    // prices2027 builds on prices2026, which is missing
    expect(() => resolveLayer(table, prices2027)).toThrow(
      `rowOf: The table has no row with hash "${ref(prices2026)}".`,
    );
  });

  it('throws if the bases form a cycle', () => {
    // Hashed rows cannot form a cycle, so write the hashes by hand
    const a = layer({ _hash: 'A', base: 'B', add: { a: 'x' } } as any);
    const b = layer({ _hash: 'B', base: 'A', add: { b: 'y' } } as any);
    const table = { _type: 'layers', _data: [a, b] } as LayersTable;

    expect(() => resolveLayer(table, a)).toThrow(
      'resolveLayer: The bases of the layer form a cycle at "B".',
    );
  });
});
