// Mobile Database Service for SchedulerX

interface TimeTask {
  id: number;
  appPath: string;
  launchTime: string; // HH:MM format
  closeTime?: string; // HH:MM format
  recurrence: 'daily' | 'weekly' | 'monthly' | 'once';
  active: boolean;
  createdAt: Date;
}

interface LocationTask {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  message: string;
  active: boolean;
  createdAt: Date;
}

class DatabaseService {
  // In a real implementation, this would use SQLite or another mobile database
  private timeTasks: TimeTask[] = [];
  private locationTasks: LocationTask[] = [];
  
  // Time task methods
  async addTimeTask(
    appPath: string,
    launchTime: string,
    closeTime?: string,
    recurrence: 'daily' | 'weekly' | 'monthly' | 'once' = 'once'
  ): Promise<number> {
    const newTask: TimeTask = {
      id: this.timeTasks.length > 0 ? Math.max(...this.timeTasks.map(t => t.id)) + 1 : 1,
      appPath,
      launchTime,
      closeTime,
      recurrence,
      active: true,
      createdAt: new Date()
    };
    
    this.timeTasks.push(newTask);
    console.log(`Added time task with ID: ${newTask.id}`);
    return newTask.id;
  }
  
  async getAllTimeTasks(): Promise<TimeTask[]> {
    return [...this.timeTasks]; // Return a copy
  }
  
  async updateTimeTaskActiveStatus(id: number, active: boolean): Promise<boolean> {
    const task = this.timeTasks.find(t => t.id === id);
    if (task) {
      task.active = active;
      console.log(`Updated time task ${id} active status to ${active}`);
      return true;
    }
    return false;
  }
  
  async deleteTimeTask(id: number): Promise<boolean> {
    const index = this.timeTasks.findIndex(t => t.id === id);
    if (index !== -1) {
      this.timeTasks.splice(index, 1);
      console.log(`Deleted time task ${id}`);
      return true;
    }
    return false;
  }
  
  // Location task methods
  async addLocationTask(
    name: string,
    latitude: number,
    longitude: number,
    radius: number,
    message: string
  ): Promise<number> {
    const newTask: LocationTask = {
      id: this.locationTasks.length > 0 ? Math.max(...this.locationTasks.map(t => t.id)) + 1 : 1,
      name,
      latitude,
      longitude,
      radius,
      message,
      active: true,
      createdAt: new Date()
    };
    
    this.locationTasks.push(newTask);
    console.log(`Added location task with ID: ${newTask.id}`);
    return newTask.id;
  }
  
  async getAllLocationTasks(): Promise<LocationTask[]> {
    return [...this.locationTasks]; // Return a copy
  }
  
  async updateLocationTaskActiveStatus(id: number, active: boolean): Promise<boolean> {
    const task = this.locationTasks.find(t => t.id === id);
    if (task) {
      task.active = active;
      console.log(`Updated location task ${id} active status to ${active}`);
      return true;
    }
    return false;
  }
  
  async deleteLocationTask(id: number): Promise<boolean> {
    const index = this.locationTasks.findIndex(t => t.id === id);
    if (index !== -1) {
      this.locationTasks.splice(index, 1);
      console.log(`Deleted location task ${id}`);
      return true;
    }
    return false;
  }
}

// Export a singleton instance
export default new DatabaseService();