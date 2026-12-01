// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { HistoryContext } from '../history/history-context.ts';
import { InsertHistoryTimeId } from '../insertHistory/insertHistory.ts';

import { ClientId } from './client-id.ts';
import { RefStamp } from './ref-stamp.ts';
import { RouteHolders, routeHoldersExample } from './route-holders.ts';

// .............................................................................
/**
 * Wire-protocol payload transmitted between Connector and Server.
 *
 * The two required fields (`o`, `r`) provide backward-compatible
 * self-echo filtering and ref identification. All other fields are
 * optional and activate only when the corresponding `SyncConfig`
 * flags are set.
 *
 * | Field     | Concept           | Purpose                                 |
 * |-----------|-------------------|-----------------------------------------|
 * | `r`       | existing          | The ref being announced                 |
 * | `o`       | existing          | Ephemeral origin for self-echo filter   |
 * | `c`       | Client identity   | Stable client id across reconnections   |
 * | `t`       | Client identity   | Client-side wall-clock timestamp (ms)   |
 * | `seq`     | Predecessor chain | Monotonic counter per (client, route)   |
 * | `p`       | Predecessor chain | Causal predecessor timeIds              |
 * | `cksum`   | Acknowledgment    | Content checksum for ACK verification   |
 * | `stamp`   | Hub order         | Where a stamping hub placed the ref     |
 * | `src`     | Source node       | Node to read the ref's data from first  |
 * | `holders` | Holders           | Which node holds which ref of the route |
 * | `ctx`     | History context   | Who or what caused the change           |
 */
export type ConnectorPayload = {
  /** The ref (InsertHistoryTimeId) being announced. */
  r: string;

  /** Ephemeral origin of the sending Connector (for self-echo filtering). */
  o: string;

  /** Stable client identity (survives reconnections). */
  c?: ClientId;

  /** Client-side wall-clock timestamp in milliseconds since epoch. */
  t?: number;

  /** Monotonic sequence number per (client, route) pair. */
  seq?: number;

  /** Causal predecessor InsertHistory timeIds. */
  p?: InsertHistoryTimeId[];

  /** Content checksum of the referenced data, for ACK verification. */
  cksum?: string;

  /**
   * Where a stamping hub placed the ref in the order it relays them.
   *
   * Set by the first hub that relays the ref; a hub that receives a payload
   * already carrying a stamp forwards it unchanged.
   */
  stamp?: RefStamp;

  /**
   * The node the relaying hub received the ref from, by its node id.
   *
   * Set by the hub when it relays the ref, never by the sender: a hub
   * overwrites what arrives, and leaves the field out when it does not know
   * the sending node. A receiver may read the ref's data from that node
   * directly before it asks the hub. It is a hint, not a promise: the node
   * may be gone or unreachable, and the hub can still serve the data.
   */
  src?: string;

  /**
   * Which node holds which ref of the route, as the hub knows it: per node,
   * the newest ref it holds completely.
   *
   * Set by a hub on what it sends its clients — relayed refs, the bootstrap,
   * the state beacon — never by a sender: a hub overwrites what arrives. Only
   * nodes the receiver may read from are named. A hint, like `src`: a reader
   * may ask these nodes for the data before the hub.
   */
  holders?: RouteHolders;

  /**
   * Who or what caused the change the ref stands for, as the sender's insert
   * history recorded it. A receiver that writes the change into its own
   * history keeps it there, so every node names the same author.
   */
  ctx?: HistoryContext;
};

// .............................................................................
/**
 * Returns a minimal example ConnectorPayload (backward-compatible format).
 */
export const connectorPayloadExample = (): ConnectorPayload => ({
  o: '1700000000000:AbCd',
  r: '1700000000001:EfGh',
});

// .............................................................................
/**
 * Returns a fully-populated example ConnectorPayload with all optional fields.
 */
export const connectorPayloadFullExample = (): ConnectorPayload => ({
  o: '1700000000000:AbCd',
  r: '1700000000001:EfGh',
  c: 'client_ExAmPlE12345',
  t: 1700000000001,
  seq: 42,
  p: ['1700000000000:XyZw'],
  cksum: 'sha256:abc123def456',
  stamp: { domain: 'example', epoch: 1, hub: 'hub_ExAmPlE', n: 1 },
  src: 'node_ExAmPlE',
  holders: routeHoldersExample(),
  ctx: { user: 7 },
});
