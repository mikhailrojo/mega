import * as SQLite from 'expo-sqlite';

import { TRIP_RETENTION_MS, TRIPS_DATABASE_NAME } from '../constants';
import type { LastTripPoint, NewTripPoint, TripPoint, TripSummary } from './trip';
import { getTripId } from './trip-analysis';

type TripPointRow = Omit<TripPoint, 'isOver'> & { isOver: number };

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS trip_points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trip_id INTEGER NOT NULL,
    recorded_at INTEGER NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    speed_kmh INTEGER NOT NULL,
    limit_kmh INTEGER NOT NULL,
    is_over INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS trip_points_trip_id_recorded_at ON trip_points (trip_id, recorded_at);
  CREATE INDEX IF NOT EXISTS trip_points_recorded_at ON trip_points (recorded_at);
`;

const MIN_TRIP_POINTS = 2;

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

const getDatabase = (): Promise<SQLite.SQLiteDatabase> => {
  databasePromise ??= SQLite.openDatabaseAsync(TRIPS_DATABASE_NAME).then(async (database) => {
    await database.execAsync(SCHEMA);
    return database;
  });
  return databasePromise;
};

export const setTripPoint = async (point: NewTripPoint): Promise<undefined> => {
  const database = await getDatabase();
  const lastPoint = await database.getFirstAsync<LastTripPoint>(
    'SELECT trip_id AS tripId, recorded_at AS recordedAt FROM trip_points ORDER BY recorded_at DESC LIMIT 1',
  );
  await database.runAsync(
    'INSERT INTO trip_points (trip_id, recorded_at, latitude, longitude, speed_kmh, limit_kmh, is_over) VALUES (?, ?, ?, ?, ?, ?, ?)',
    getTripId(lastPoint ?? undefined, point.recordedAt),
    point.recordedAt,
    point.latitude,
    point.longitude,
    point.speedKmh,
    point.limitKmh,
    point.isOver ? 1 : 0,
  );
  return undefined;
};

export const getTripSummaries = async (): Promise<TripSummary[]> => {
  const database = await getDatabase();
  return database.getAllAsync<TripSummary>(
    `SELECT
       trip_id AS tripId,
       MIN(recorded_at) AS startedAt,
       MAX(recorded_at) AS endedAt,
       MAX(speed_kmh) AS maxSpeedKmh,
       SUM(is_over_start) AS overspeedCount
     FROM (
       SELECT
         trip_id,
         recorded_at,
         speed_kmh,
         CASE WHEN is_over = 1 AND COALESCE(LAG(is_over) OVER (PARTITION BY trip_id ORDER BY recorded_at), 0) = 0 THEN 1 ELSE 0 END AS is_over_start
       FROM trip_points
     )
     GROUP BY trip_id
     HAVING COUNT(*) >= ?
     ORDER BY trip_id DESC`,
    MIN_TRIP_POINTS,
  );
};

export const getTripPoints = async (tripId: number): Promise<TripPoint[]> => {
  const database = await getDatabase();
  const rows = await database.getAllAsync<TripPointRow>(
    `SELECT trip_id AS tripId, recorded_at AS recordedAt, latitude, longitude, speed_kmh AS speedKmh, limit_kmh AS limitKmh, is_over AS isOver
     FROM trip_points WHERE trip_id = ? ORDER BY recorded_at`,
    tripId,
  );
  return rows.map((row) => ({ ...row, isOver: row.isOver === 1 }));
};

export const deleteOldTripPoints = async (now: number): Promise<undefined> => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM trip_points WHERE trip_id < ?', now - TRIP_RETENTION_MS);
  return undefined;
};
