import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { startScheduler, addTimeTask, getAllTimeTasks, toggleTaskActive, deleteTask } from './scheduler';

// Keep a global reference of the window object, if you don't, the window will
// be closed automatically when the JavaScript object is garbage collected.
let mainWindow: BrowserWindow | null = null;

function createWindow() {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    width: 1000,
  });

  // and load the index.html of the app.
  mainWindow.loadFile(path.join(__dirname, '../../src/renderer/index.html'));

  // Open the DevTools.
  // mainWindow.webContents.openDevTools();

  // Emitted when the window is closed.
  mainWindow.on('closed', () => {
    // Dereference the window object, usually you would store windows
    // in an array if your app supports multi windows, this is the time
    // when you should delete the corresponding element.
    mainWindow = null;
  });
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', () => {
  createWindow();
  
  // Start the background scheduler
  startScheduler();
});

// Quit when all windows are closed.
app.on('window-all-closed', () => {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (mainWindow === null) {
    createWindow();
  }
});

// IPC handlers for task management
ipcMain.handle('add-time-task', async (event, appPath, launchTime, closeTime, recurrence) => {
  try {
    const taskId = addTimeTask(appPath, launchTime, closeTime, recurrence);
    return { success: true, taskId };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-all-tasks', async () => {
  try {
    const tasks = getAllTimeTasks();
    return { success: true, tasks };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('toggle-task', async (event, taskId, active) => {
  try {
    toggleTaskActive(taskId, active);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-task', async (event, taskId) => {
  try {
    const result = deleteTask(taskId);
    return { success: true, result };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.