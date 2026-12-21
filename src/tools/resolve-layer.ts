// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { ComponentRef } from '../content/components.ts';
import { isSliceIdKey, Layer, LayersTable } from '../content/layer.ts';
import { SliceId } from '../typedefs.ts';

import { rowOf } from './ref.ts';

/**
 * The assignments of a layer: which component each slice id gets
 */
export type LayerAssignments = Record<SliceId, ComponentRef>;

/**
 * Merges a layer with the resolved assignments of its base.
 *
 * Starts with the assignments of the base, applies `add`, which adds or
 * overrides assignments, and drops the slice ids named in `remove`. A slice
 * id the row adds and removes is dropped, as in `mergeSliceIds`. The key
 * `_hash` is no slice id and is skipped; slice ids that start with `_` are
 * kept.
 * @param base - The resolved assignments of `row.base`, or an empty record without a base
 * @param row - The layer
 * @returns The assignments of the layer
 */
export const mergeLayer = (
  base: LayerAssignments,
  row: Layer,
): LayerAssignments => {
  const result = new Map<SliceId, ComponentRef>(Object.entries(base));
  for (const [sliceId, componentRef] of Object.entries(row.add)) {
    if (!isSliceIdKey(sliceId)) continue;
    result.set(sliceId, componentRef);
  }
  for (const sliceId of Object.keys(row.remove ?? {})) {
    result.delete(sliceId);
  }
  return Object.fromEntries(result);
};

/**
 * Resolves a layer: follows its `base` chain within the table and merges
 * each layer with its base.
 * @param table - The table that holds the layer and its bases
 * @param row - The layer, e.g. a derived one
 * @returns The assignments of the layer
 * @throws Error if a base is not in the table, or if the bases form a cycle
 */
export const resolveLayer = (
  table: LayersTable,
  row: Layer,
): LayerAssignments => {
  // Collect the chain from the layer down to the first layer without a base
  const chain: Layer[] = [row];
  const visited = new Set<string>();
  let current = row;
  while (current.base) {
    if (visited.has(current.base)) {
      throw new Error(
        `resolveLayer: The bases of the layer form a cycle at "${current.base}".`,
      );
    }
    visited.add(current.base);
    current = rowOf(table, current.base);
    chain.push(current);
  }

  // Merge from the first base up to the layer
  return chain.reduceRight<LayerAssignments>(mergeLayer, {});
};
