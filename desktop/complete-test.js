// Complete test to verify the entire scheduler workflow
const { addTimeTask, checkScheduledTasks, getAllTimeTasks } = require('./dist/main/scheduler');

console.log('=== Complete Scheduler Test ===');

// 1. Add a task
console.log('\n1. Adding test task...');
const taskId = addTimeTask('calc.exe', '11:15', undefined, 'once');
console.log(`Task added with ID: ${taskId}`);

// 2. Verify task was added
console.log('\n2. Verifying task was added...');
const tasks = getAllTimeTasks();
const addedTask = tasks.find(t => t.id === taskId);
console.log(`Task found: ${!!addedTask}`);
if (addedTask) {
  console.log(`  App: ${addedTask.app_path}`);
  console.log(`  Time: ${addedTask.launch_time}`);
  console.log(`  Active: ${addedTask.active}`);
}

// 3. Test immediate launch (using current time)
console.log('\n3. Testing immediate launch...');
const now = new Date();
const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
console.log(`Current time: ${currentTime}`);

// Add a task for right now
const immediateTaskId = addTimeTask('notepad.exe', currentTime, undefined, 'once');
console.log(`Immediate task added with ID: ${immediateTaskId}`);

// Check scheduled tasks (this should launch notepad)
console.log('\n4. Checking scheduled tasks...');
checkScheduledTasks().then(() => {
  console.log('Scheduled tasks check completed');
  console.log('\n=== Test completed ===');
});