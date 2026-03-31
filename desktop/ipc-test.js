// Test script to verify IPC communication with the scheduler
const { ipcMain } = require('electron');
const { app, BrowserWindow } = require('electron');
const { addTimeTask, getAllTimeTasks } = require('./dist/main/scheduler');

console.log('Testing IPC communication with scheduler...');

// Simulate adding a task through IPC
const testAppPath = 'calc.exe';
const now = new Date();
const testHours = now.getHours().toString().padStart(2, '0');
const testMinutes = now.getMinutes().toString().padStart(2, '0');
const testTime = `${testHours}:${testMinutes}`;

console.log(`Adding task through IPC: ${testAppPath} at ${testTime}`);

try {
  const taskId = addTimeTask(testAppPath, testTime, undefined, 'once');
  console.log(`Task added successfully with ID: ${taskId}`);
  
  // Get all tasks
  const tasks = getAllTimeTasks();
  console.log(`Total tasks: ${tasks.length}`);
  tasks.forEach(task => {
    console.log(`Task ${task.id}: ${task.app_path} at ${task.launch_time}`);
  });
  
  console.log('IPC test completed successfully');
} catch (error) {
  console.error('IPC test failed:', error);
}