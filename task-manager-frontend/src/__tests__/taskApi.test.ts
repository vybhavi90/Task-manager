import { describe, test, expect, afterEach } from 'vitest';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { getTasks, getTaskById, createTask, updateTask, deleteTask } from '../api/taskApi';
import { Task } from '../types/Task';

const mock = new MockAdapter(axios);

describe('taskApi', () => {
  afterEach(() => {
    mock.reset();
  });

  test('getTasks should GET /api/tasks and return task array', async () => {
    const tasks: Task[] = [
      { id: 1, title: 'Task One', status: 'TODO' },
      { id: 2, title: 'Task Two', status: 'IN_PROGRESS' },
    ];
    mock.onGet('/api/tasks').reply(200, tasks);

    const response = await getTasks();

    expect(response.data).toEqual(tasks);
  });

  test('getTaskById should GET /api/tasks/:id and return single task', async () => {
    const task: Task = { id: 1, title: 'Task One', status: 'TODO' };
    mock.onGet('/api/tasks/1').reply(200, task);

    const response = await getTaskById(1);

    expect(response.data).toEqual(task);
  });

  test('createTask should POST /api/tasks and return created task', async () => {
    const payload: Omit<Task, 'id'> = { title: 'New Task', status: 'TODO' };
    const created: Task = { id: 3, ...payload };
    mock.onPost('/api/tasks').reply(201, created);

    const response = await createTask(payload);

    expect(response.data).toEqual(created);
  });

  test('updateTask should PUT /api/tasks/:id and return updated task', async () => {
    const payload: Omit<Task, 'id'> = { title: 'Updated', status: 'IN_PROGRESS' };
    const updated: Task = { id: 1, ...payload };
    mock.onPut('/api/tasks/1').reply(200, updated);

    const response = await updateTask(1, payload);

    expect(response.data).toEqual(updated);
  });

  test('deleteTask should DELETE /api/tasks/:id', async () => {
    mock.onDelete('/api/tasks/1').reply(204);

    const response = await deleteTask(1);

    expect(response.status).toBe(204);
  });

  test('getTasks should propagate network errors', async () => {
    mock.onGet('/api/tasks').networkError();

    await expect(getTasks()).rejects.toThrow();
  });
});
