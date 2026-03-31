# SchedulerX - An Intelligent Personal Scheduler

SchedulerX is a cross-platform application that automates tasks based on time triggers (launch/close apps) and location triggers (geofence-based notifications).

## Project Structure

```
schedulerx/
├── mobile/                 # React Native Mobile App
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── screens/
│   │   └── database/
│   ├── App.tsx
│   ├── app.json
│   ├── package.json
│   └── tsconfig.json
├── desktop/               # Electron Desktop App
│   ├── src/
│   │   ├── main/
│   │   ├── renderer/
│   │   └── shared/
│   ├── package.json
│   └── electron-builder.json
├── shared/               # Shared code between mobile/desktop
│   ├── types.ts
│   └── database.ts
└── README.md
```

## 🧱 Phase 1: Technology Stack & Architecture

### Recommended Technology Stack:

**Cross-Platform Approach:**
Since we need deep OS integration for both desktop and mobile platforms, we recommend a hybrid approach:

1. **Mobile Apps:** 
   - **Android:** Kotlin with Android Jetpack libraries
   - **iOS:** Swift with SwiftUI
   - **Shared Logic:** Kotlin Multiplatform Mobile (KMM) for business logic

2. **Desktop Apps:**
   - **Electron.js** with **React** for UI
   - **Node.js** for system-level operations
   - Native modules for OS-specific features

3. **Database:**
   - **SQLite** for local storage on all platforms
   - **TypeORM** or **SQLDelight** for database abstraction

4. **Background Services:**
   - **Mobile:** Native background services (Android Services, iOS Background Modes)
   - **Desktop:** Node.js child processes or native addons

### Background Service Architecture:

```
┌─────────────────┐    ┌──────────────────┐
│   Scheduler     │    │  Task Manager    │
│   (Time/Geo)    │◄──►│  (DB Interface)  │
└─────────────────┘    └──────────────────┘
         ▲                       ▲
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌──────────────────┐
│  Notification   │    │   SQLite Local   │
│   Manager       │    │     Storage      │
└─────────────────┘    └──────────────────┘
```

### OS Permissions & APIs Needed:

**Desktop (Windows/macOS):**
- Process management: `psutil` (Python) or `child_process` (Node.js)
- File system access: Standard OS APIs
- Background execution: Windows Services/macOS Launch Agents
- System tray integration

**Mobile (Android):**
- `ACCESS_FINE_LOCATION` for geofencing
- `ACCESS_BACKGROUND_LOCATION` for background location updates
- `RECEIVE_BOOT_COMPLETED` for restart persistence
- `FOREGROUND_SERVICE` for background service
- `GeofencingClient` from Google Play Services

**Mobile (iOS):**
- `NSLocationWhenInUseUsageDescription`
- `NSLocationAlwaysAndWhenInUseUsageDescription`
- CoreLocation framework for geofencing
- UserNotifications framework for local notifications

### Key Challenges:

1. **Battery Drain:** Optimize geofence regions, use batching, and efficient polling
2. **Background Execution Limits:** Handle OS restrictions on background processes
3. **App Termination Detection:** Platform-specific process monitoring
4. **GPS Accuracy vs Battery:** Balance precision with power consumption
5. **Cross-Platform Consistency:** Maintain uniform behavior across platforms

## 🖥️ Phase 3: UI Design (Text-Based Wireframes)

### Dashboard Screen
```
┌─────────────────────────────────────┐
│ SchedulerX                  ☰      │
├─────────────────────────────────────┤
│                                     │
│  [+] Add New Task                   │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Time Task: Notepad            │  │
│  │ Launch: 09:00  Close: 10:00   │  │
│  │ Daily                [ON/OFF] │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Location Task: Office         │  │
│  │ Radius: 100m    [ON/OFF]      │  │
│  └───────────────────────────────┘  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │ Time Task: Calculator         │  │
│  │ Launch: 12:00                 │  │
│  │ Once                 [ON/OFF] │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

### Add Task Screen
```
┌─────────────────────────────────────┐
│ Add Task                    ←  Save │
├─────────────────────────────────────┤
│                                     │
│  [ Time-Based ] [ Location-Based ]  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  App: [ Select Application ▼ ]│  │
│  │                               │  │
│  │  Launch Time: [ 09:00 ▼ ]     │  │
│  │  Close Time:  [ 10:00 ▼ ]     │  │
│  │                               │  │
│  │  Recurrence: [ Daily ▼ ]      │  │
│  │                               │
│  │  [ Save Task ]                │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

### Add Location Task Screen
```
┌─────────────────────────────────────┐
│ Add Location Task           ←  Save │
├─────────────────────────────────────┤
│                                     │
│  [ Time-Based ] [ Location-Based ]  │
│                                     │
│  Name: [ Office ________ ]          │
│                                     │
│  [ Map View / Select Location ]     │
│                                     │
│  Radius: [----●----] 100m           │
│                                     │
│  Message:                           │
│  [ Don't forget your meeting! ]     │
│                                     │
│  [ Save Task ]                      │
│                                     │
└─────────────────────────────────────┘
```

### Task Detail/Edit Screen
```
┌─────────────────────────────────────┐
│ Edit Task                   ←  Save │
├─────────────────────────────────────┤
│                                     │
│  [ Time-Based ] [ Location-Based ]  │
│                                     │
│  ┌───────────────────────────────┐  │
│  │  App: [ Notepad.exe ▼ ]       │  │
│  │                               │  │
│  │  Launch Time: [ 09:00 ▼ ]     │  │
│  │  Close Time:  [ 10:00 ▼ ]     │  │
│  │                               │
│  │  Recurrence: [ Daily ▼ ]      │  │
│  │                               │
│  │  [ Delete Task ]              │  │
│  └───────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

## 🚀 Phase 4: Database Schema

### Time Tasks Table
```sql
CREATE TABLE IF NOT EXISTS time_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_path TEXT NOT NULL,
  launch_time TEXT NOT NULL,
  close_time TEXT,
  recurrence TEXT DEFAULT 'once',
  active BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Location Tasks Table
```sql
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
```

## 🚀 Phase 5: Deployment & Packaging

### Desktop App Packaging:
- **Windows:** Use Electron Builder to generate .exe installer
- **macOS:** Use Electron Builder to generate .dmg or .app package

### Mobile App Packaging:
- **Android:** Generate signed APK using Android Studio
- **iOS:** Archive and upload to App Store via Xcode

### Battery Optimization Tips:
1. Use efficient polling intervals (not too frequent)
2. Batch location updates when possible
3. Use region monitoring instead of continuous location tracking
4. Implement adaptive polling based on user activity
5. Use platform-specific battery optimization APIs
6. Minimize background processing when the device is idle