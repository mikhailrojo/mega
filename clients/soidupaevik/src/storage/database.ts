import * as SQLite from 'expo-sqlite';

import { APP_STATE_DATABASE_NAME } from '../constants';
import { getThinnedRoute, type RoutePoint } from '../trips/route';
import type { NewTrip, Trip, TripEdit } from '../trips/trip';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS trips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at INTEGER NOT NULL,
    ended_at INTEGER NOT NULL,
    distance_km REAL NOT NULL,
    kind TEXT NOT NULL,
    source TEXT NOT NULL,
    purpose TEXT NOT NULL DEFAULT '',
    comment TEXT NOT NULL DEFAULT '',
    start_label TEXT NOT NULL DEFAULT '',
    end_label TEXT NOT NULL DEFAULT '',
    start_latitude REAL NOT NULL,
    start_longitude REAL NOT NULL,
    end_latitude REAL NOT NULL,
    end_longitude REAL NOT NULL,
    odometer_start REAL NOT NULL,
    odometer_end REAL NOT NULL
  );
  CREATE UNIQUE INDEX IF NOT EXISTS trips_started_at ON trips (started_at);
  CREATE TABLE IF NOT EXISTS trip_edits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trip_id INTEGER NOT NULL,
    edited_at INTEGER NOT NULL,
    field TEXT NOT NULL,
    old_value TEXT NOT NULL,
    new_value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS app_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS trip_points (
    trip_started_at INTEGER NOT NULL,
    recorded_at INTEGER NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS trip_points_trip ON trip_points (trip_started_at, recorded_at);
`;

const TRIP_COLUMNS = `id, started_at AS startedAt, ended_at AS endedAt, distance_km AS distanceKm, kind, source, purpose, comment,
  start_label AS startLabel, end_label AS endLabel, start_latitude AS startLatitude, start_longitude AS startLongitude,
  end_latitude AS endLatitude, end_longitude AS endLongitude, odometer_start AS odometerStart, odometer_end AS odometerEnd`;

const EDITABLE_COLUMNS: Record<string, string> = {
  kind: 'kind',
  purpose: 'purpose',
  comment: 'comment',
  startLabel: 'start_label',
  endLabel: 'end_label',
  odometerStart: 'odometer_start',
  odometerEnd: 'odometer_end',
  distanceKm: 'distance_km',
};

const AUDITED_FIELDS = ['kind', 'purpose', 'odometerStart', 'odometerEnd', 'distanceKm'];

export type TripChanges = Partial<Pick<Trip, 'kind' | 'purpose' | 'comment' | 'startLabel' | 'endLabel' | 'odometerStart' | 'odometerEnd' | 'distanceKm'>>;

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

const getDatabase = (): Promise<SQLite.SQLiteDatabase> => {
  databasePromise ??= SQLite.openDatabaseAsync(APP_STATE_DATABASE_NAME).then(async (database) => {
    await database.execAsync(SCHEMA).catch(async (error: unknown) => {
      await database.closeAsync();
      throw error;
    });
    return database;
  }).catch((error: unknown) => {
    databasePromise = undefined;
    throw error;
  });
  return databasePromise;
};

export const getStoredValue = async <Value>(key: string): Promise<Value | null> => {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>('SELECT value FROM app_state WHERE key = ?', key);
  return row === null ? null : JSON.parse(row.value);
};

export const setStoredValue = async <Value>(key: string, value: Value | null): Promise<undefined> => {
  const database = await getDatabase();
  if (value === null) {
    await database.runAsync('DELETE FROM app_state WHERE key = ?', key);
    return undefined;
  }
  await database.runAsync('INSERT OR REPLACE INTO app_state (key, value) VALUES (?, ?)', key, JSON.stringify(value));
  return undefined;
};

export const getTrips = async (): Promise<Trip[]> => {
  const database = await getDatabase();
  return database.getAllAsync<Trip>(`SELECT ${TRIP_COLUMNS} FROM trips ORDER BY started_at DESC`);
};

export const getTripByStartedAt = async (startedAt: number): Promise<Trip | null> => {
  const database = await getDatabase();
  return database.getFirstAsync<Trip>(`SELECT ${TRIP_COLUMNS} FROM trips WHERE started_at = ?`, startedAt);
};

export const setNewTrip = async (trip: NewTrip): Promise<number> => {
  const database = await getDatabase();
  const insertResult = await database.runAsync(
    `INSERT OR IGNORE INTO trips (started_at, ended_at, distance_km, kind, source, purpose, comment, start_label, end_label,
      start_latitude, start_longitude, end_latitude, end_longitude, odometer_start, odometer_end)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    trip.startedAt,
    trip.endedAt,
    trip.distanceKm,
    trip.kind,
    trip.source,
    trip.purpose,
    trip.comment,
    trip.startLabel,
    trip.endLabel,
    trip.startLatitude,
    trip.startLongitude,
    trip.endLatitude,
    trip.endLongitude,
    trip.odometerStart,
    trip.odometerEnd,
  );
  await database.runAsync(
    'INSERT INTO trip_edits (trip_id, edited_at, field, old_value, new_value) VALUES (?, ?, ?, ?, ?)',
    insertResult.lastInsertRowId,
    Date.now(),
    'created',
    '',
    trip.source,
  );
  return insertResult.lastInsertRowId;
};

export const setTripChanges = async (trip: Trip, changes: TripChanges): Promise<undefined> => {
  const database = await getDatabase();
  const changedEntries = Object.entries(changes).filter(([field, value]) => String(trip[field as keyof Trip]) !== String(value));
  await Promise.all(
    changedEntries.map(async ([field, value]) => {
      await database.runAsync(`UPDATE trips SET ${EDITABLE_COLUMNS[field]} = ? WHERE id = ?`, value ?? '', trip.id);
      if (AUDITED_FIELDS.includes(field)) {
        await database.runAsync(
          'INSERT INTO trip_edits (trip_id, edited_at, field, old_value, new_value) VALUES (?, ?, ?, ?, ?)',
          trip.id,
          Date.now(),
          field,
          String(trip[field as keyof Trip]),
          String(value),
        );
      }
    }),
  );
  return undefined;
};

export const removeTrip = async (tripId: number): Promise<undefined> => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM trip_points WHERE trip_started_at = (SELECT started_at FROM trips WHERE id = ?)', tripId);
  await database.runAsync('DELETE FROM trips WHERE id = ?', tripId);
  await database.runAsync('INSERT INTO trip_edits (trip_id, edited_at, field, old_value, new_value) VALUES (?, ?, ?, ?, ?)', tripId, Date.now(), 'deleted', '', '');
  return undefined;
};

export const getTripEdits = async (tripId: number): Promise<TripEdit[]> => {
  const database = await getDatabase();
  return database.getAllAsync<TripEdit>(
    'SELECT id, trip_id AS tripId, edited_at AS editedAt, field, old_value AS oldValue, new_value AS newValue FROM trip_edits WHERE trip_id = ? ORDER BY edited_at',
    tripId,
  );
};

export const setTripPointAdded = async (tripStartedAt: number, point: RoutePoint): Promise<undefined> => {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT INTO trip_points (trip_started_at, recorded_at, latitude, longitude) VALUES (?, ?, ?, ?)',
    tripStartedAt,
    point.recordedAt,
    point.latitude,
    point.longitude,
  );
  return undefined;
};

export const getTripRoute = async (tripStartedAt: number): Promise<RoutePoint[]> => {
  const database = await getDatabase();
  return database.getAllAsync<RoutePoint>(
    'SELECT recorded_at AS recordedAt, latitude, longitude FROM trip_points WHERE trip_started_at = ? ORDER BY recorded_at',
    tripStartedAt,
  );
};

export const removeTripPoints = async (tripStartedAt: number): Promise<undefined> => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM trip_points WHERE trip_started_at = ?', tripStartedAt);
  return undefined;
};

export const removeTripPointsAfter = async (tripStartedAt: number, recordedAt: number): Promise<undefined> => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM trip_points WHERE trip_started_at = ? AND recorded_at > ?', tripStartedAt, recordedAt);
  return undefined;
};

export const setTripRouteThinned = async (tripStartedAt: number): Promise<undefined> => {
  const thinnedRoute = getThinnedRoute(await getTripRoute(tripStartedAt));
  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.runAsync('DELETE FROM trip_points WHERE trip_started_at = ?', tripStartedAt);
    await thinnedRoute.reduce<Promise<undefined>>(async (previous, point) => {
      await previous;
      await database.runAsync(
        'INSERT INTO trip_points (trip_started_at, recorded_at, latitude, longitude) VALUES (?, ?, ?, ?)',
        tripStartedAt,
        point.recordedAt,
        point.latitude,
        point.longitude,
      );
      return undefined;
    }, Promise.resolve(undefined));
  });
  return undefined;
};
