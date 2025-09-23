# CiviConnect Worker App - Code Implementation Examples

## 🔥 Firebase Configuration

### Firebase Config (firebase.ts)
```typescript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

// Use the SAME Firebase config as the admin dashboard
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
```

## 📱 React Native Implementation Examples

### 1. Worker Authentication Service

```typescript
// services/AuthService.ts
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WorkerProfile {
  employeeId: string;
  name: string;
  department: string;
  position: string;
  phone: string;
  districtId: string;
  stateId: string;
  isVerified: boolean;
  currentStatus: 'available' | 'busy' | 'offline';
  activeTasksCount: number;
  completedTasksCount: number;
  averageCompletionTime: number;
  lastActivity: Date;
  createdAt: Date;
}

export class WorkerAuthService {
  static async login(employeeId: string, password: string): Promise<WorkerProfile> {
    try {
      // Get worker profile from Firestore
      const workerDoc = await getDoc(doc(db, 'workers', employeeId));
      
      if (!workerDoc.exists()) {
        throw new Error('Worker not found. Please check your Employee ID.');
      }
      
      const workerData = workerDoc.data() as WorkerProfile;
      
      if (!workerData.isVerified) {
        throw new Error('Your account is not verified. Contact your supervisor.');
      }
      
      // Simple password validation (in production, use proper auth)
      // For now, we'll use a default password or integrate with Firebase Auth
      const validPassword = this.validatePassword(password, employeeId);
      if (!validPassword) {
        throw new Error('Invalid password.');
      }
      
      // Update worker status to available and last activity
      await updateDoc(doc(db, 'workers', employeeId), {
        currentStatus: 'available',
        lastActivity: new Date()
      });
      
      // Store worker data locally
      await AsyncStorage.setItem('worker_profile', JSON.stringify(workerData));
      await AsyncStorage.setItem('worker_logged_in', 'true');
      
      return workerData;
      
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }
  
  static async logout(employeeId: string): Promise<void> {
    try {
      // Update status to offline
      await updateDoc(doc(db, 'workers', employeeId), {
        currentStatus: 'offline',
        lastActivity: new Date()
      });
      
      // Clear local storage
      await AsyncStorage.removeItem('worker_profile');
      await AsyncStorage.removeItem('worker_logged_in');
      
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }
  
  static async getCurrentWorker(): Promise<WorkerProfile | null> {
    try {
      const workerData = await AsyncStorage.getItem('worker_profile');
      return workerData ? JSON.parse(workerData) : null;
    } catch (error) {
      return null;
    }
  }
  
  private static validatePassword(password: string, employeeId: string): boolean {
    // Simple validation - in production, use proper authentication
    // You could use Firebase Auth or your own backend authentication
    return password === 'worker123' || password === `${employeeId}@2024`;
  }
}
```

### 2. Task Management Service

```typescript
// services/TaskService.ts
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  doc, 
  updateDoc, 
  getDoc,
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  location: {
    address: string;
    lat: number;
    lng: number;
    districtId: string;
  };
  images: string[];
  assignedTo?: string;
  assignedAt?: Date;
  completionImages?: string[];
  completionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class TaskService {
  // Get all tasks assigned to worker
  static async getAssignedTasks(workerId: string): Promise<Issue[]> {
    try {
      const q = query(
        collection(db, 'issues'),
        where('assignedTo', '==', workerId),
        where('status', 'in', ['Assigned', 'In Progress']),
        orderBy('priority', 'desc'),
        orderBy('assignedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Convert Firestore timestamps to Date objects
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        assignedAt: doc.data().assignedAt?.toDate()
      } as Issue));
      
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  }
  
  // Start working on a task
  static async startTask(issueId: string, workerId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'issues', issueId), {
        status: 'In Progress',
        updatedAt: new Date()
      });
      
      // Update worker status to busy
      await updateDoc(doc(db, 'workers', workerId), {
        currentStatus: 'busy',
        lastActivity: new Date()
      });
      
    } catch (error) {
      console.error('Error starting task:', error);
      throw error;
    }
  }
  
  // Complete a task
  static async completeTask(
    issueId: string, 
    workerId: string, 
    completionData: {
      completionImages: string[];
      completionNotes: string;
    }
  ): Promise<void> {
    try {
      // Update issue
      await updateDoc(doc(db, 'issues', issueId), {
        status: 'Completed',
        completedBy: workerId,
        completedAt: new Date(),
        completionImages: completionData.completionImages,
        completionNotes: completionData.completionNotes,
        updatedAt: new Date()
      });
      
      // Update worker statistics
      const workerRef = doc(db, 'workers', workerId);
      const workerDoc = await getDoc(workerRef);
      
      if (workerDoc.exists()) {
        const workerData = workerDoc.data();
        const newActiveCount = Math.max(0, workerData.activeTasksCount - 1);
        
        await updateDoc(workerRef, {
          activeTasksCount: newActiveCount,
          completedTasksCount: workerData.completedTasksCount + 1,
          lastActivity: new Date(),
          currentStatus: newActiveCount > 0 ? 'busy' : 'available'
        });
      }
      
    } catch (error) {
      console.error('Error completing task:', error);
      throw error;
    }
  }
  
  // Subscribe to real-time task updates
  static subscribeToTasks(
    workerId: string,
    callback: (tasks: Issue[]) => void
  ): () => void {
    const q = query(
      collection(db, 'issues'),
      where('assignedTo', '==', workerId),
      where('status', 'in', ['Assigned', 'In Progress'])
    );
    
    return onSnapshot(q, (snapshot) => {
      const tasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        assignedAt: doc.data().assignedAt?.toDate()
      } as Issue));
      
      callback(tasks);
    });
  }
}
```

### 3. Notification Service

```typescript
// services/NotificationService.ts
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  getDocs, 
  doc, 
  updateDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../config/firebase';

interface WorkerNotification {
  id: string;
  workerId: string;
  issueId: string;
  type: 'task_assigned' | 'task_approved' | 'task_rejected' | 'rework_requested' | 'new_message';
  title: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: Date;
  feedback?: string;
  rejectionReason?: string;
}

export class NotificationService {
  // Get worker notifications
  static async getNotifications(workerId: string): Promise<WorkerNotification[]> {
    try {
      const q = query(
        collection(db, 'worker_notifications'),
        where('workerId', '==', workerId),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      } as WorkerNotification));
      
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }
  
  // Mark notification as read
  static async markAsRead(notificationId: string): Promise<void> {
    try {
      await updateDoc(doc(db, 'worker_notifications', notificationId), {
        status: 'read'
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }
  
  // Get unread count
  static async getUnreadCount(workerId: string): Promise<number> {
    try {
      const q = query(
        collection(db, 'worker_notifications'),
        where('workerId', '==', workerId),
        where('status', '==', 'unread')
      );
      
      const querySnapshot = await getDocs(q);
      return querySnapshot.size;
      
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }
  
  // Subscribe to real-time notifications
  static subscribeToNotifications(
    workerId: string,
    callback: (notifications: WorkerNotification[]) => void
  ): () => void {
    const q = query(
      collection(db, 'worker_notifications'),
      where('workerId', '==', workerId),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    
    return onSnapshot(q, (snapshot) => {
      const notifications = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      } as WorkerNotification));
      
      callback(notifications);
    });
  }
}
```

### 4. Image Upload Service

```typescript
// services/ImageService.ts
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';

export class ImageService {
  static async uploadCompletionImage(
    workerId: string, 
    issueId: string, 
    imageUri: string, 
    imageIndex: number
  ): Promise<string> {
    try {
      // Convert image URI to blob
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      // Create storage reference
      const timestamp = Date.now();
      const filename = `completion-images/${workerId}/${issueId}/image_${imageIndex}_${timestamp}.jpg`;
      const storageRef = ref(storage, filename);
      
      // Upload image
      await uploadBytes(storageRef, blob);
      
      // Get download URL
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
      
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }
  
  static async uploadMultipleImages(
    workerId: string,
    issueId: string,
    imageUris: string[]
  ): Promise<string[]> {
    const uploadPromises = imageUris.map((uri, index) => 
      this.uploadCompletionImage(workerId, issueId, uri, index)
    );
    
    return Promise.all(uploadPromises);
  }
}
```

## 📱 React Native Screen Examples

### 1. Login Screen

```tsx
// screens/LoginScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { WorkerAuthService } from '../services/AuthService';

export const LoginScreen = ({ navigation }) => {
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!employeeId || !password) {
      Alert.alert('Error', 'Please enter both Employee ID and Password');
      return;
    }

    setLoading(true);
    try {
      const worker = await WorkerAuthService.login(employeeId, password);
      Alert.alert('Success', `Welcome ${worker.name}!`);
      navigation.replace('Dashboard');
    } catch (error) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CiviConnect Worker</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Employee ID (e.g., WB_KOL_PW_001)"
        value={employeeId}
        onChangeText={setEmployeeId}
        autoCapitalize="characters"
      />
      
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Logging in...' : 'Login'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
```

### 2. Dashboard Screen

```tsx
// screens/DashboardScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { TaskService } from '../services/TaskService';
import { NotificationService } from '../services/NotificationService';
import { WorkerAuthService } from '../services/AuthService';

export const DashboardScreen = ({ navigation }) => {
  const [worker, setWorker] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    loadWorkerData();
    loadTasks();
    loadUnreadCount();
  }, []);

  const loadWorkerData = async () => {
    const workerData = await WorkerAuthService.getCurrentWorker();
    setWorker(workerData);
  };

  const loadTasks = async () => {
    if (worker) {
      const assignedTasks = await TaskService.getAssignedTasks(worker.employeeId);
      setTasks(assignedTasks);
    }
  };

  const loadUnreadCount = async () => {
    if (worker) {
      const count = await NotificationService.getUnreadCount(worker.employeeId);
      setUnreadCount(count);
    }
  };

  const renderTaskItem = ({ item }) => (
    <TouchableOpacity
      style={styles.taskItem}
      onPress={() => navigation.navigate('TaskDetail', { task: item })}
    >
      <Text style={styles.taskTitle}>{item.title}</Text>
      <Text style={styles.taskPriority}>Priority: {item.priority}</Text>
      <Text style={styles.taskStatus}>Status: {item.status}</Text>
    </TouchableOpacity>
  );

  if (!worker) return <Text>Loading...</Text>;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome, {worker.name}</Text>
        <Text style={styles.statusText}>Status: {worker.currentStatus}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{tasks.length}</Text>
          <Text style={styles.statLabel}>Active Tasks</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{worker.completedTasksCount}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{unreadCount}</Text>
          <Text style={styles.statLabel}>Notifications</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Active Tasks</Text>
      <FlatList
        data={tasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        style={styles.taskList}
      />

      <TouchableOpacity
        style={styles.notificationButton}
        onPress={() => navigation.navigate('Notifications')}
      >
        <Text style={styles.buttonText}>
          View Notifications {unreadCount > 0 && `(${unreadCount})`}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
```

## 🔧 Key Integration Points

### 1. Real-time Sync
- Use `onSnapshot` for real-time updates
- Sync worker status changes immediately
- Update task progress in real-time

### 2. Offline Support
- Cache critical data locally
- Queue actions when offline
- Sync when connection is restored

### 3. Push Notifications
- Integrate with Firebase Cloud Messaging
- Send notifications for new task assignments
- Alert for task approvals/rejections

### 4. Location Services
- GPS tracking for task locations
- Route optimization
- Location-based task filtering

This implementation ensures perfect compatibility with your admin dashboard and maintains real-time synchronization between district officers and field workers.