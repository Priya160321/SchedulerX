package com.schedulerx.mobile

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.util.Log

class DatabaseHelper(context: Context) : SQLiteOpenHelper(context, DATABASE_NAME, null, DATABASE_VERSION) {
    
    companion object {
        private const val DATABASE_NAME = "schedulerx.db"
        private const val DATABASE_VERSION = 1
        
        // Time tasks table
        private const val TABLE_TIME_TASKS = "time_tasks"
        private const val COLUMN_TIME_ID = "id"
        private const val COLUMN_TIME_APP_PATH = "app_path"
        private const val COLUMN_TIME_LAUNCH_TIME = "launch_time"
        private const val COLUMN_TIME_CLOSE_TIME = "close_time"
        private const val COLUMN_TIME_RECURRENCE = "recurrence"
        private const val COLUMN_TIME_ACTIVE = "active"
        private const val COLUMN_TIME_CREATED_AT = "created_at"
        
        // Location tasks table
        private const val TABLE_LOCATION_TASKS = "location_tasks"
        private const val COLUMN_LOCATION_ID = "id"
        private const val COLUMN_LOCATION_NAME = "name"
        private const val COLUMN_LOCATION_LATITUDE = "latitude"
        private const val COLUMN_LOCATION_LONGITUDE = "longitude"
        private const val COLUMN_LOCATION_RADIUS = "radius_meters"
        private const val COLUMN_LOCATION_MESSAGE = "message"
        private const val COLUMN_LOCATION_ACTIVE = "active"
        private const val COLUMN_LOCATION_CREATED_AT = "created_at"
        
        private const val TAG = "DatabaseHelper"
    }
    
    override fun onCreate(db: SQLiteDatabase) {
        Log.d(TAG, "Creating database tables")
        
        // Create time tasks table
        val createTimeTasksTable = """
            CREATE TABLE $TABLE_TIME_TASKS (
                $COLUMN_TIME_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                $COLUMN_TIME_APP_PATH TEXT NOT NULL,
                $COLUMN_TIME_LAUNCH_TIME TEXT NOT NULL,
                $COLUMN_TIME_CLOSE_TIME TEXT,
                $COLUMN_TIME_RECURRENCE TEXT DEFAULT 'once',
                $COLUMN_TIME_ACTIVE INTEGER DEFAULT 1,
                $COLUMN_TIME_CREATED_AT DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        """.trimIndent()
        
        // Create location tasks table
        val createLocationTasksTable = """
            CREATE TABLE $TABLE_LOCATION_TASKS (
                $COLUMN_LOCATION_ID INTEGER PRIMARY KEY AUTOINCREMENT,
                $COLUMN_LOCATION_NAME TEXT NOT NULL,
                $COLUMN_LOCATION_LATITUDE REAL NOT NULL,
                $COLUMN_LOCATION_LONGITUDE REAL NOT NULL,
                $COLUMN_LOCATION_RADIUS INTEGER NOT NULL,
                $COLUMN_LOCATION_MESSAGE TEXT NOT NULL,
                $COLUMN_LOCATION_ACTIVE INTEGER DEFAULT 1,
                $COLUMN_LOCATION_CREATED_AT DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        """.trimIndent()
        
        db.execSQL(createTimeTasksTable)
        db.execSQL(createLocationTasksTable)
    }
    
    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        Log.d(TAG, "Upgrading database from version $oldVersion to $newVersion")
        
        // Drop existing tables
        db.execSQL("DROP TABLE IF EXISTS $TABLE_TIME_TASKS")
        db.execSQL("DROP TABLE IF EXISTS $TABLE_LOCATION_TASKS")
        
        // Create new tables
        onCreate(db)
    }
    
    // Time task methods
    
    fun addTimeTask(
        appPath: String,
        launchTime: String,
        closeTime: String?,
        recurrence: String = "once"
    ): Long {
        val db = this.writableDatabase
        val values = ContentValues().apply {
            put(COLUMN_TIME_APP_PATH, appPath)
            put(COLUMN_TIME_LAUNCH_TIME, launchTime)
            put(COLUMN_TIME_CLOSE_TIME, closeTime)
            put(COLUMN_TIME_RECURRENCE, recurrence)
            put(COLUMN_TIME_ACTIVE, 1)
        }
        
        val id = db.insert(TABLE_TIME_TASKS, null, values)
        db.close()
        Log.d(TAG, "Added time task with ID: $id")
        return id
    }
    
    fun getAllTimeTasks(): List<TimeTask> {
        val tasks = mutableListOf<TimeTask>()
        val db = this.readableDatabase
        val cursor = db.query(
            TABLE_TIME_TASKS,
            null, // All columns
            null, // No selection
            null, // No selection args
            null, // No group by
            null, // No having
            "$COLUMN_TIME_CREATED_AT DESC" // Order by creation date
        )
        
        if (cursor.moveToFirst()) {
            do {
                val task = TimeTask(
                    id = cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_TIME_ID)),
                    appPath = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_TIME_APP_PATH)),
                    launchTime = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_TIME_LAUNCH_TIME)),
                    closeTime = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_TIME_CLOSE_TIME)),
                    recurrence = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_TIME_RECURRENCE)),
                    active = cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_TIME_ACTIVE)) == 1,
                    createdAt = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_TIME_CREATED_AT))
                )
                tasks.add(task)
            } while (cursor.moveToNext())
        }
        
        cursor.close()
        db.close()
        return tasks
    }
    
    fun updateTimeTaskActiveStatus(id: Int, active: Boolean): Boolean {
        val db = this.writableDatabase
        val values = ContentValues().apply {
            put(COLUMN_TIME_ACTIVE, if (active) 1 else 0)
        }
        
        val rowsAffected = db.update(
            TABLE_TIME_TASKS,
            values,
            "$COLUMN_TIME_ID = ?",
            arrayOf(id.toString())
        )
        
        db.close()
        val success = rowsAffected > 0
        Log.d(TAG, "Updated time task $id active status to $active: $success")
        return success
    }
    
    fun deleteTimeTask(id: Int): Boolean {
        val db = this.writableDatabase
        val rowsAffected = db.delete(
            TABLE_TIME_TASKS,
            "$COLUMN_TIME_ID = ?",
            arrayOf(id.toString())
        )
        
        db.close()
        val success = rowsAffected > 0
        Log.d(TAG, "Deleted time task $id: $success")
        return success
    }
    
    // Location task methods
    
    fun addLocationTask(
        name: String,
        latitude: Double,
        longitude: Double,
        radius: Int,
        message: String
    ): Long {
        val db = this.writableDatabase
        val values = ContentValues().apply {
            put(COLUMN_LOCATION_NAME, name)
            put(COLUMN_LOCATION_LATITUDE, latitude)
            put(COLUMN_LOCATION_LONGITUDE, longitude)
            put(COLUMN_LOCATION_RADIUS, radius)
            put(COLUMN_LOCATION_MESSAGE, message)
            put(COLUMN_LOCATION_ACTIVE, 1)
        }
        
        val id = db.insert(TABLE_LOCATION_TASKS, null, values)
        db.close()
        Log.d(TAG, "Added location task with ID: $id")
        return id
    }
    
    fun getAllLocationTasks(): List<LocationTask> {
        val tasks = mutableListOf<LocationTask>()
        val db = this.readableDatabase
        val cursor = db.query(
            TABLE_LOCATION_TASKS,
            null, // All columns
            null, // No selection
            null, // No selection args
            null, // No group by
            null, // No having
            "$COLUMN_LOCATION_CREATED_AT DESC" // Order by creation date
        )
        
        if (cursor.moveToFirst()) {
            do {
                val task = LocationTask(
                    id = cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_ID)),
                    name = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_NAME)),
                    latitude = cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_LATITUDE)),
                    longitude = cursor.getDouble(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_LONGITUDE)),
                    radius = cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_RADIUS)),
                    message = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_MESSAGE)),
                    active = cursor.getInt(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_ACTIVE)) == 1,
                    createdAt = cursor.getString(cursor.getColumnIndexOrThrow(COLUMN_LOCATION_CREATED_AT))
                )
                tasks.add(task)
            } while (cursor.moveToNext())
        }
        
        cursor.close()
        db.close()
        return tasks
    }
    
    fun updateLocationTaskActiveStatus(id: Int, active: Boolean): Boolean {
        val db = this.writableDatabase
        val values = ContentValues().apply {
            put(COLUMN_LOCATION_ACTIVE, if (active) 1 else 0)
        }
        
        val rowsAffected = db.update(
            TABLE_LOCATION_TASKS,
            values,
            "$COLUMN_LOCATION_ID = ?",
            arrayOf(id.toString())
        )
        
        db.close()
        val success = rowsAffected > 0
        Log.d(TAG, "Updated location task $id active status to $active: $success")
        return success
    }
    
    fun deleteLocationTask(id: Int): Boolean {
        val db = this.writableDatabase
        val rowsAffected = db.delete(
            TABLE_LOCATION_TASKS,
            "$COLUMN_LOCATION_ID = ?",
            arrayOf(id.toString())
        )
        
        db.close()
        val success = rowsAffected > 0
        Log.d(TAG, "Deleted location task $id: $success")
        return success
    }
    
    // Data classes for tasks
    
    data class TimeTask(
        val id: Int,
        val appPath: String,
        val launchTime: String,
        val closeTime: String?,
        val recurrence: String,
        val active: Boolean,
        val createdAt: String
    )
    
    data class LocationTask(
        val id: Int,
        val name: String,
        val latitude: Double,
        val longitude: Double,
        val radius: Int,
        val message: String,
        val active: Boolean,
        val createdAt: String
    )
}