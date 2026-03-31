// Test script to verify calculator launching
const { addTimeTask, checkScheduledTasks } = require('./dist/main/scheduler');

console.log('Testing calculator launch...');

// Add a task to launch immediately
const now = new Date();
const currentHours = now.getHours().toString().padStart(2, '0');
const currentMinutes = now.getMinutes().toString().padStart(2, '0');
const currentTime = `${currentHours}:${currentMinutes}`;

console.log(`Adding test task to launch calc.exe at ${currentTime}`);

// Add a task that should launch immediately
addTimeTask('calc.exe', currentTime, undefined, 'once');

// Check scheduled tasks immediately
console.log('Checking scheduled tasks...');
checkScheduledTasks().then(() => {
  console.log('Calculator launch test completed');
});