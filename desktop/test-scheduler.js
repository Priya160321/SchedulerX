// Test script to verify scheduler functionality
const { addTimeTask, checkScheduledTasks } = require('./dist/main/scheduler');

console.log('Testing scheduler functionality...');

// Add a task to launch immediately
const now = new Date();
const currentHours = now.getHours().toString().padStart(2, '0');
const currentMinutes = now.getMinutes().toString().padStart(2, '0');
const currentTime = `${currentHours}:${currentMinutes}`;

console.log(`Adding test task to launch notepad.exe at ${currentTime}`);

// Add a task that should launch immediately
addTimeTask('notepad.exe', currentTime, undefined, 'once');

// Check scheduled tasks immediately
console.log('Checking scheduled tasks...');
checkScheduledTasks().then(() => {
  console.log('Scheduler test completed');
});