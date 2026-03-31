import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import TaskCard from '../components/TaskCard';
import DatabaseService from '../services/DatabaseService';

interface TimeTask {
  id: number;
  appPath: string;
  launchTime: string;
  closeTime?: string;
  recurrence: string;
  active: boolean;
  createdAt: Date;
}

interface LocationTask {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  message: string;
  active: boolean;
  createdAt: Date;
}

const DashboardScreen = () => {
  const [timeTasks, setTimeTasks] = useState<TimeTask[]>([]);
  const [locationTasks, setLocationTasks] = useState<LocationTask[]>([]);
  
  useEffect(() => {
    loadTasks();
  }, []);
  
  const loadTasks = async () => {
    try {
      const timeTasksData = await DatabaseService.getAllTimeTasks();
      const locationTasksData = await DatabaseService.getAllLocationTasks();
      
      setTimeTasks(timeTasksData);
      setLocationTasks(locationTasksData);
    } catch (error) {
      console.error('Failed to load tasks:', error);
      Alert.alert('Error', 'Failed to load tasks');
    }
  };
  
  const toggleTimeTask = async (id: number) => {
    try {
      const task = timeTasks.find(t => t.id === id);
      if (task) {
        await DatabaseService.updateTimeTaskActiveStatus(id, !task.active);
        loadTasks(); // Refresh the list
      }
    } catch (error) {
      console.error('Failed to toggle time task:', error);
      Alert.alert('Error', 'Failed to update task');
    }
  };
  
  const toggleLocationTask = async (id: number) => {
    try {
      const task = locationTasks.find(t => t.id === id);
      if (task) {
        await DatabaseService.updateLocationTaskActiveStatus(id, !task.active);
        loadTasks(); // Refresh the list
      }
    } catch (error) {
      console.error('Failed to toggle location task:', error);
      Alert.alert('Error', 'Failed to update task');
    }
  };
  
  const addSampleTasks = async () => {
    try {
      // Add sample time task
      await DatabaseService.addTimeTask(
        'com.android.chrome',
        '09:00',
        '17:00',
        'daily'
      );
      
      // Add sample location task
      await DatabaseService.addLocationTask(
        'Office',
        37.7749,
        -122.4194,
        100,
        'You have arrived at the office. Don\'t forget your meeting at 10 AM!'
      );
      
      // Refresh the list
      loadTasks();
      
      Alert.alert('Success', 'Sample tasks added');
    } catch (error) {
      console.error('Failed to add sample tasks:', error);
      Alert.alert('Error', 'Failed to add sample tasks');
    }
  };
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>SchedulerX</Text>
        <TouchableOpacity style={styles.addButton} onPress={addSampleTasks}>
          <Text style={styles.addButtonText}>+ Add Sample</Text>
        </TouchableOpacity>
      </View>
      
      {timeTasks.map(task => (
        <TaskCard
          key={`time-${task.id}`}
          title={task.appPath.split(/[\\/]/).pop() || task.appPath}
          details={`Launch: ${task.launchTime}${task.closeTime ? ` | Close: ${task.closeTime}` : ''} | ${task.recurrence.charAt(0).toUpperCase() + task.recurrence.slice(1)}`}
          enabled={task.active}
          onToggle={() => toggleTimeTask(task.id)}
        />
      ))}
      
      {locationTasks.map(task => (
        <TaskCard
          key={`location-${task.id}`}
          title={task.name}
          details={`Radius: ${task.radius}m | Location-based`}
          enabled={task.active}
          onToggle={() => toggleLocationTask(task.id)}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#007bff',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 4,
  },
  addButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default DashboardScreen;