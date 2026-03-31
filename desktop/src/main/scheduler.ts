// Desktop time-based scheduler for SchedulerX

interface TimeTask {
  id: number;
  app_path: string;
  launch_time: string; // HH:MM format
  close_time: string | null; // HH:MM format or null
  recurrence: 'daily' | 'weekly' | 'monthly' | 'once';
  active: boolean;
  created_at: string; // ISO timestamp
}

// In-memory storage for tasks (would use SQLite in production)
let tasks: TimeTask[] = [];

// Export the tasks array so it can be accessed from other modules
export { tasks };

// Import required modules for launching applications
import { spawn, exec } from 'child_process';
import { platform } from 'process';
import { existsSync } from 'fs';

// Launch an application
export async function launchApp(appPath: string): Promise<boolean> {
  try {
    console.log(`Launching app: ${appPath}`);
    
    // Platform-specific implementation
    if (platform === 'win32') {
      // Windows: Handle common applications that might not be in PATH
      let fullPath = appPath;
      
      // If it's a simple executable name, try to find it in common locations
      if (!appPath.includes('\\') && !appPath.includes('/')) {
        // Check if it's a built-in Windows app
        if (appPath === 'notepad.exe' || appPath === 'calc.exe' || appPath === 'mspaint.exe') {
          // These are typically in System32
          fullPath = `C:\\Windows\\System32\\${appPath}`;
        }
      }
      
      // Try to launch the application
      const child = spawn(fullPath, [], { 
        detached: true, 
        stdio: 'ignore'
      });
      child.unref();
      console.log(`Successfully launched app: ${fullPath}`);
    } else if (platform === 'darwin') {
      // macOS: Use open command
      exec(`open "${appPath}"`, (error, stdout, stderr) => {
        if (error) {
          console.error(`Error launching app on macOS: ${error.message}`);
        }
      });
    } else {
      // Linux and others: Use xdg-open
      exec(`xdg-open "${appPath}"`, (error, stdout, stderr) => {
        if (error) {
          console.error(`Error launching app on Linux: ${error.message}`);
        }
      });
    }
    
    return true;
  } catch (error: any) {
    console.error(`Failed to launch app ${appPath}:`, error.message);
    return false;
  }
}

// Close an application by name
export async function closeApp(appName: string): Promise<boolean> {
  try {
    console.log(`Closing app: ${appName}`);
    
    // Platform-specific implementation
    if (platform === 'win32') {
      // Windows: Use taskkill to close the application
      exec(`taskkill /F /IM "${appName}"`, (error, stdout, stderr) => {
        if (error) {
          console.log(`App ${appName} may not be running or could not be closed: ${error.message}`);
        } else {
          console.log(`Successfully closed app: ${appName}`);
        }
      });
    } else if (platform === 'darwin') {
      // macOS: Use pkill
      exec(`pkill -f "${appName}"`, (error, stdout, stderr) => {
        if (error) {
          console.log(`App ${appName} may not be running or could not be closed: ${error.message}`);
        } else {
          console.log(`Successfully closed app: ${appName}`);
        }
      });
    } else {
      // Linux and others: Use pkill
      exec(`pkill -f "${appName}"`, (error, stdout, stderr) => {
        if (error) {
          console.log(`App ${appName} may not be running or could not be closed: ${error.message}`);
        } else {
          console.log(`Successfully closed app: ${appName}`);
        }
      });
    }
    
    return true;
  } catch (error: any) {
    console.error(`Failed to close app ${appName}:`, error.message);
    return false;
  }
}

// Check if it's time to launch/close apps
export async function checkScheduledTasks() {
  try {
    // Get all active time tasks
    const activeTasks = tasks.filter(task => task.active);
    
    const currentTime = new Date();
    const currentHours = currentTime.getHours().toString().padStart(2, '0');
    const currentMinutes = currentTime.getMinutes().toString().padStart(2, '0');
    const currentTimeString = `${currentHours}:${currentMinutes}`;
    
    console.log(`Checking scheduled tasks at ${currentTimeString}`);
    
    for (const task of activeTasks) {
      // Check if it's time to launch the app
      if (task.launch_time === currentTimeString) {
        console.log(`Launching scheduled app: ${task.app_path}`);
        await launchApp(task.app_path);
      }
      
      // Check if it's time to close the app
      if (task.close_time && task.close_time === currentTimeString) {
        // Extract app name from path
        const appName = task.app_path.split(/[\\/]/).pop() || task.app_path;
        console.log(`Closing scheduled app: ${appName}`);
        await closeApp(appName);
      }
    }
  } catch (error: any) {
    console.error('Error checking scheduled tasks:', error.message);
  }
}

// Schedule the checker to run every minute
export function startScheduler() {
  console.log('Starting SchedulerX time-based scheduler...');
  
  // Run immediately
  checkScheduledTasks();
  
  // Schedule to run every minute
  setInterval(checkScheduledTasks, 60 * 1000);
}

// Add a new time-based task
export function addTimeTask(
  appPath: string, 
  launchTime: string, 
  closeTime?: string, 
  recurrence: 'daily' | 'weekly' | 'monthly' | 'once' = 'once'
): number {
  const newTask: TimeTask = {
    id: tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1,
    app_path: appPath,
    launch_time: launchTime,
    close_time: closeTime || null,
    recurrence,
    active: true,
    created_at: new Date().toISOString()
  };
  
  tasks.push(newTask);
  console.log(`Added new time task with ID: ${newTask.id}`);
  return newTask.id;
}

// Get all time tasks
export function getAllTimeTasks(): TimeTask[] {
  return [...tasks]; // Return a copy
}

// Toggle task active status
export function toggleTaskActive(id: number, active: boolean): void {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.active = active;
    console.log(`Updated task ${id} active status to ${active}`);
  }
}

// Delete a task
export function deleteTask(id: number): boolean {
  const index = tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    tasks.splice(index, 1);
    console.log(`Deleted task ${id}`);
    return true;
  }
  return false;
}

// Initialize with some sample tasks for demonstration
addTimeTask('notepad.exe', '09:00', '10:00', 'daily');
addTimeTask('calc.exe', '12:00', undefined, 'once');

// Add a test task for immediate testing (1 minute from now)
const now = new Date();
const testMinutes = (now.getMinutes() + 1) % 60;
const testHours = testMinutes === 0 ? (now.getHours() + 1) % 24 : now.getHours();
const testTime = `${testHours.toString().padStart(2, '0')}:${testMinutes.toString().padStart(2, '0')}`;
console.log(`Adding test task to launch notepad.exe at ${testTime}`);
addTimeTask('notepad.exe', testTime, undefined, 'once');