import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task, TaskFormData } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly STORAGE_KEY = 'angular-task-manager-tasks';
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  
  constructor() {
    this.loadTasksFromStorage();
  }

  get tasks$(): Observable<Task[]> {
    return this.tasksSubject.asObservable();
  }

  get tasks(): Task[] {
    return this.tasksSubject.value;
  }

  private loadTasksFromStorage(): void {
    try {
      const storedTasks = localStorage.getItem(this.STORAGE_KEY);
      if (storedTasks) {
        const tasks = JSON.parse(storedTasks).map((task: any) => ({
          ...task,
          dueDate: new Date(task.dueDate),
          createdAt: new Date(task.createdAt),
          updatedAt: new Date(task.updatedAt)
        }));
        this.tasksSubject.next(tasks);
      }
    } catch (error) {
      console.error('Error loading tasks from storage:', error);
    }
  }

  private saveTasksToStorage(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks));
    } catch (error) {
      console.error('Error saving tasks to storage:', error);
    }
  }

  addTask(taskData: TaskFormData): void {
    const newTask: Task = {
      id: this.generateId(),
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority,
      status: taskData.status,
      dueDate: new Date(taskData.dueDate),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentTasks = this.tasks;
    this.tasksSubject.next([...currentTasks, newTask]);
    this.saveTasksToStorage();
  }

  updateTask(id: string, taskData: TaskFormData): void {
    const currentTasks = this.tasks;
    const taskIndex = currentTasks.findIndex(task => task.id === id);
    
    if (taskIndex !== -1) {
      const updatedTask: Task = {
        ...currentTasks[taskIndex],
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        status: taskData.status,
        dueDate: new Date(taskData.dueDate),
        updatedAt: new Date()
      };

      currentTasks[taskIndex] = updatedTask;
      this.tasksSubject.next([...currentTasks]);
      this.saveTasksToStorage();
    }
  }

  deleteTask(id: string): void {
    const currentTasks = this.tasks.filter(task => task.id !== id);
    this.tasksSubject.next(currentTasks);
    this.saveTasksToStorage();
  }

  getTaskById(id: string): Task | undefined {
    return this.tasks.find(task => task.id === id);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}