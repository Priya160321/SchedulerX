import Foundation
import SQLite3

class DatabaseHelper {
    private var db: OpaquePointer?
    private let dbPath: String
    
    init() {
        let fileURL = try! FileManager.default
            .url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: false)
            .appendingPathComponent("schedulerx.db")
        
        dbPath = fileURL.path
        openDatabase()
        createTables()
    }
    
    // Open database connection
    private func openDatabase() {
        if sqlite3_open(dbPath, &db) != SQLITE_OK {
            print("Unable to open database")
        }
    }
    
    // Create tables
    private func createTables() {
        // Create time tasks table
        let createTimeTasksTable = """
            CREATE TABLE IF NOT EXISTS time_tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                app_path TEXT NOT NULL,
                launch_time TEXT NOT NULL,
                close_time TEXT,
                recurrence TEXT DEFAULT 'once',
                active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        """
        
        // Create location tasks table
        let createLocationTasksTable = """
            CREATE TABLE IF NOT EXISTS location_tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                radius_meters INTEGER NOT NULL,
                message TEXT NOT NULL,
                active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        """
        
        if sqlite3_exec(db, createTimeTasksTable, nil, nil, nil) != SQLITE_OK {
            print("Failed to create time_tasks table")
        }
        
        if sqlite3_exec(db, createLocationTasksTable, nil, nil, nil) != SQLITE_OK {
            print("Failed to create location_tasks table")
        }
    }
    
    // Add a time task
    func addTimeTask(appPath: String, launchTime: String, closeTime: String?, recurrence: String = "once") -> Int32 {
        let insertStatementString = "INSERT INTO time_tasks (app_path, launch_time, close_time, recurrence, active) VALUES (?, ?, ?, ?, ?);"
        
        var insertStatement: OpaquePointer?
        let result = sqlite3_prepare_v2(db, insertStatementString, -1, &insertStatement, nil)
        
        if result == SQLITE_OK {
            sqlite3_bind_text(insertStatement, 1, appPath, -1, nil)
            sqlite3_bind_text(insertStatement, 2, launchTime, -1, nil)
            
            if let closeTime = closeTime {
                sqlite3_bind_text(insertStatement, 3, closeTime, -1, nil)
            } else {
                sqlite3_bind_null(insertStatement, 3)
            }
            
            sqlite3_bind_text(insertStatement, 4, recurrence, -1, nil)
            sqlite3_bind_int(insertStatement, 5, 1)
            
            if sqlite3_step(insertStatement) == SQLITE_DONE {
                let id = sqlite3_last_insert_rowid(db)
                print("Successfully inserted row with ID: \(id)")
                sqlite3_finalize(insertStatement)
                return Int32(id)
            } else {
                print("Could not insert row")
            }
        } else {
            print("INSERT statement could not be prepared")
        }
        
        sqlite3_finalize(insertStatement)
        return -1
    }
    
    // Add a location task
    func addLocationTask(name: String, latitude: Double, longitude: Double, radius: Int, message: String) -> Int32 {
        let insertStatementString = "INSERT INTO location_tasks (name, latitude, longitude, radius_meters, message, active) VALUES (?, ?, ?, ?, ?, ?);"
        
        var insertStatement: OpaquePointer?
        let result = sqlite3_prepare_v2(db, insertStatementString, -1, &insertStatement, nil)
        
        if result == SQLITE_OK {
            sqlite3_bind_text(insertStatement, 1, name, -1, nil)
            sqlite3_bind_double(insertStatement, 2, latitude)
            sqlite3_bind_double(insertStatement, 3, longitude)
            sqlite3_bind_int(insertStatement, 4, Int32(radius))
            sqlite3_bind_text(insertStatement, 5, message, -1, nil)
            sqlite3_bind_int(insertStatement, 6, 1)
            
            if sqlite3_step(insertStatement) == SQLITE_DONE {
                let id = sqlite3_last_insert_rowid(db)
                print("Successfully inserted location task with ID: \(id)")
                sqlite3_finalize(insertStatement)
                return Int32(id)
            } else {
                print("Could not insert location task")
            }
        } else {
            print("INSERT statement for location task could not be prepared")
        }
        
        sqlite3_finalize(insertStatement)
        return -1
    }
    
    // Get all location tasks
    func getAllLocationTasks() -> [LocationTask] {
        let queryStatementString = "SELECT id, name, latitude, longitude, radius_meters, message, active, created_at FROM location_tasks;"
        var queryStatement: OpaquePointer?
        var tasks: [LocationTask] = []
        
        if sqlite3_prepare_v2(db, queryStatementString, -1, &queryStatement, nil) == SQLITE_OK {
            while sqlite3_step(queryStatement) == SQLITE_ROW {
                let id = sqlite3_column_int(queryStatement, 0)
                let name = String(cString: sqlite3_column_text(queryStatement, 1))
                let latitude = sqlite3_column_double(queryStatement, 2)
                let longitude = sqlite3_column_double(queryStatement, 3)
                let radius = Int(sqlite3_column_int(queryStatement, 4))
                let message = String(cString: sqlite3_column_text(queryStatement, 5))
                let active = sqlite3_column_int(queryStatement, 6) != 0
                let createdAt = String(cString: sqlite3_column_text(queryStatement, 7))
                
                let task = LocationTask(
                    id: Int(id),
                    name: name,
                    latitude: latitude,
                    longitude: longitude,
                    radius: radius,
                    message: message,
                    active: active,
                    createdAt: createdAt
                )
                
                tasks.append(task)
            }
        } else {
            print("SELECT statement could not be prepared")
        }
        
        sqlite3_finalize(queryStatement)
        return tasks
    }
    
    // Deinitialize and close database
    deinit {
        sqlite3_close(db)
    }
    
    // Data structures
    struct TimeTask {
        let id: Int
        let appPath: String
        let launchTime: String
        let closeTime: String?
        let recurrence: String
        let active: Bool
        let createdAt: String
    }
    
    struct LocationTask {
        let id: Int
        let name: String
        let latitude: Double
        let longitude: Double
        let radius: Int
        let message: String
        let active: Bool
        let createdAt: String
    }
}