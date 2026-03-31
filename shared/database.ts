// Shared database schema and utilities

export interface TimeTask {
  id: number;
  app_path: string;
  launch_time: string; // HH:MM format
  close_time: string | null; // HH:MM format or null
  recurrence: 'daily' | 'weekly' | 'monthly' | 'once';
  active: boolean;
  created_at: string; // ISO timestamp
}

export interface LocationTask {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  message: string;
  active: boolean;
  created_at: string; // ISO timestamp
}

// SQL schema for time-based tasks
export const TIME_TASKS_SCHEMA = `
CREATE TABLE IF NOT EXISTS time_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_path TEXT NOT NULL,
  launch_time TEXT NOT NULL,
  close_time TEXT,
  recurrence TEXT DEFAULT 'once',
  active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

// SQL schema for location-based tasks
export const LOCATION_TASKS_SCHEMA = `
CREATE TABLE IF NOT EXISTS location_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  radius_meters INTEGER NOT NULL,
  message TEXT NOT NULL,
  active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;

// Shared types between mobile and desktop
export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'once';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';