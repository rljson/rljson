// @license
// Copyright (c) 2025 Rljson
//
// Use of this source code is governed by terms that can be
// found in the LICENSE file in the root of this package.

import { Json } from '@rljson/json';

// .............................................................................
/**
 * A short number that names a user within one data set.
 *
 * A user ID of an identity provider is long. Written into every entry of an
 * insert or edit history, it would make the history grow fast. A table of
 * users (see `createUsersTableCfg`) maps the long ID to this short one, which
 * fits into one or two bytes.
 */
export type ShortUserId = number;

/** The largest short user ID: two bytes */
export const maxShortUserId = 0xffff;

// .............................................................................
/**
 * Checks whether a value is a valid short user ID: an integer from 1 to
 * {@link maxShortUserId}. 0 is left free to mean "nobody".
 * @param value - The value to check
 * @returns true if the value is a short user ID
 */
export const isShortUserId = (value: unknown): value is ShortUserId =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 1 &&
  value <= maxShortUserId;

// .............................................................................
/**
 * The well-known values of the `type` of a {@link HistoryContext}.
 *
 * - `user`: a user made the change themselves (the default)
 * - `service`: a service made the change on behalf of a user, e.g. an import
 */
export type HistoryContextType = 'user' | 'service';

// .............................................................................
/**
 * Describes who or what caused a change. It is attached to an entry of the
 * insert or edit history, never to the data rows: equal data keeps its hash,
 * whoever wrote it.
 *
 * The context is free JSON. The keys below have a fixed meaning; any other key
 * may be added by the application.
 *
 * A history row stores it in two columns, see {@link historyContextColumns}:
 * `user` as a plain number, as most changes name a user and nothing else, and
 * the rest in the `json` column `context`, which Rljson hashes like every
 * nested object.
 */
export interface HistoryContext extends Json {
  /**
   * The user who caused the change, as short ID. For a service, the user the
   * service acts on behalf of.
   */
  user?: ShortUserId;

  /**
   * What kind of actor made the change, see {@link HistoryContextType}.
   * Absent means `user`. Other values may be used by the application.
   */
  type?: HistoryContextType | (string & {});

  /** The ID of the service that made the change, when `type` is `service` */
  service?: string;
}

// .............................................................................
/**
 * Checks a history context and returns its errors.
 * @param context - The context to check
 * @returns The errors, empty if the context is valid
 */
export const validateHistoryContext = (context: unknown): string[] => {
  if (
    typeof context !== 'object' ||
    context === null ||
    Array.isArray(context)
  ) {
    return ['The history context must be an object.'];
  }

  const errors: string[] = [];
  const { user, type, service } = context as HistoryContext;

  if (user !== undefined && !isShortUserId(user)) {
    errors.push(
      `The user of a history context must be an integer from 1 to ` +
        `${maxShortUserId}, but is ${JSON.stringify(user)}.`,
    );
  }

  if (type !== undefined && (typeof type !== 'string' || type === '')) {
    errors.push('The type of a history context must be a non-empty string.');
  }

  if (type === 'service') {
    if (typeof service !== 'string' || service === '') {
      errors.push('A history context of type service must name the service.');
    }
    if (user === undefined) {
      errors.push(
        'A history context of type service must name the user ' +
          'the service acts on behalf of.',
      );
    }
  } else if (service !== undefined) {
    errors.push('Only a history context of type service names a service.');
  }

  return errors;
};

// .............................................................................
/**
 * Returns true if the context carries no key with a value
 * @param context - The context to check
 * @returns true for undefined, null and objects without defined values
 */
export const isEmptyHistoryContext = (
  context: HistoryContext | undefined | null,
): boolean =>
  !context || Object.values(context).every((v) => v === undefined);

// .............................................................................
/** The columns a history row stores a {@link HistoryContext} in */
export interface HistoryContextColumns {
  /** The short ID of the user, see {@link HistoryContext.user} */
  user?: ShortUserId;

  /** Everything but the user, absent if there is nothing else */
  context?: HistoryContext;
}

// .............................................................................
/**
 * Splits a history context into the columns of a history row
 * @param context - The context
 * @returns `user` and the rest as `context`; both absent for an empty context
 */
export const historyContextColumns = (
  context: HistoryContext | undefined,
): HistoryContextColumns => {
  const result: HistoryContextColumns = {};
  if (!context) return result;

  const rest: HistoryContext = {};
  for (const [key, value] of Object.entries(context)) {
    if (value === undefined || key === '_hash') continue;
    if (key === 'user') {
      result.user = value as ShortUserId;
    } else {
      rest[key] = value;
    }
  }

  if (Object.keys(rest).length > 0) result.context = rest;
  return result;
};

// .............................................................................
/**
 * Reads the history context back from the columns of a history row
 * @param row - The history row, or anything with `user` and `context`
 * @returns The context without hashes, undefined if the row has none
 */
export const historyContextOf = (
  row: HistoryContextColumns,
): HistoryContext | undefined => {
  const result: HistoryContext = {};
  if (row.user !== undefined && row.user !== null) result.user = row.user;
  if (row.context) {
    for (const [key, value] of Object.entries(row.context)) {
      if (key !== '_hash' && key !== 'user' && value !== undefined) {
        result[key] = value;
      }
    }
  }
  return Object.keys(result).length > 0 ? result : undefined;
};

// .............................................................................
/**
 * Returns an example context of a change made by a user
 */
export const historyContextExample = (): HistoryContext => ({ user: 7 });

// .............................................................................
/**
 * Returns an example context of a change made by a service on behalf of a
 * user
 */
export const serviceHistoryContextExample = (): HistoryContext => ({
  type: 'service',
  service: 'nightly-import',
  user: 2,
});
