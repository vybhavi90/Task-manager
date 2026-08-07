import axios from 'axios';
import { Task } from '../types/Task';

const BASE = '/api/tasks';

export const getTasks = () => axios.get<Task[]>(BASE);
export const getTaskById = (id: number) => axios.get<Task>(`${BASE}/${id}`);
export const createTask = (task: Omit<Task, 'id'>) => axios.post<Task>(BASE, task);
export const updateTask = (id: number, task: Omit<Task, 'id'>) => axios.put<Task>(`${BASE}/${id}`, task);
export const deleteTask = (id: number) => axios.delete(`${BASE}/${id}`);
