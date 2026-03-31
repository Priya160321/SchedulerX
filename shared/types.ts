// Shared types between mobile and desktop applications

export interface TimeBasedTask {
  id: number;
  appName: string;
  appPath: string;
  launchTime: string; // HH:MM format
  closeTime?: string; // HH:MM format
  recurrence: 'daily' | 'weekly' | 'monthly' | 'once';
  active: boolean;
  createdAt: Date;
}

export interface LocationBasedTask {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  message: string;
  active: boolean;
  createdAt: Date;
}

export type TaskType = 'time' | 'location';
export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | 'once';
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface GeofenceRegion {
  id: number;
  latitude: number;
  longitude: number;
  radius: number; // in meters
}