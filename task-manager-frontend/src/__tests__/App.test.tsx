import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import App from '../App';
import * as taskApi from '../api/taskApi';
import { Task } from '../types/Task';

vi.mock('../api/taskApi', () => ({
  getTasks: vi.fn(),
  getTaskById: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

const mockTasks: Task[] = [
  { id: 1, title: 'Todo Task', status: 'TODO', description: 'todo description' },
  { id: 2, title: 'Progress Task', status: 'IN_PROGRESS', dueDate: '2025-01-01' },
  { id: 3, title: 'Done Task', status: 'DONE', dueDate: '2027-12-31' },
];

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(taskApi.getTasks).mockResolvedValue({ data: mockTasks } as any);
  });

  test('shows loading spinner before tasks load', () => {
    render(<App />);
    expect(document.querySelector('.animate-spin')).toBeInTheDocument();
  });

  test('renders all tasks after successful fetch', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Todo Task')).toBeInTheDocument();
    });
    expect(screen.getByText('Progress Task')).toBeInTheDocument();
    expect(screen.getByText('Done Task')).toBeInTheDocument();
  });

  test('renders "Task Manager" heading', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    expect(screen.getByText('Task Manager')).toBeInTheDocument();
  });

  test('shows API error banner when fetch fails', async () => {
    vi.mocked(taskApi.getTasks).mockRejectedValue(new Error('Network Error'));
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/Failed to load tasks/)).toBeInTheDocument();
    });
  });

  test('shows Retry button in error banner', async () => {
    vi.mocked(taskApi.getTasks).mockRejectedValue(new Error('Network Error'));
    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    });
  });

  test('retry button re-fetches tasks', async () => {
    vi.mocked(taskApi.getTasks).mockRejectedValueOnce(new Error('Error'));
    vi.mocked(taskApi.getTasks).mockResolvedValue({ data: mockTasks } as any);
    render(<App />);
    await waitFor(() => screen.getByRole('button', { name: 'Retry' }));
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => {
      expect(screen.getByText('Todo Task')).toBeInTheDocument();
    });
  });

  test('displays correct total count in stats row', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const statButtons = screen.getAllByRole('button').filter(btn =>
      within(btn).queryByText('Total')
    );
    expect(within(statButtons[0]).getByText('3')).toBeInTheDocument();
  });

  test('displays correct per-status counts in stats row', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const allButtons = screen.getAllByRole('button');
    const todoStatBtn = allButtons.find(btn => within(btn).queryByText('To Do'));
    expect(within(todoStatBtn!).getByText('1')).toBeInTheDocument();
  });

  test('filters tasks to TODO when clicking the To Do stat button', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const allButtons = screen.getAllByRole('button');
    const todoStatBtn = allButtons.find(btn => within(btn).queryByText('To Do'));
    fireEvent.click(todoStatBtn!);
    expect(screen.getByText('Todo Task')).toBeInTheDocument();
    expect(screen.queryByText('Progress Task')).not.toBeInTheDocument();
    expect(screen.queryByText('Done Task')).not.toBeInTheDocument();
  });

  test('filters tasks to IN_PROGRESS when clicking In Progress stat button', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const allButtons = screen.getAllByRole('button');
    const inProgressBtn = allButtons.find(btn => within(btn).queryByText('In Progress'));
    fireEvent.click(inProgressBtn!);
    expect(screen.getByText('Progress Task')).toBeInTheDocument();
    expect(screen.queryByText('Todo Task')).not.toBeInTheDocument();
  });

  test('filters tasks to DONE when clicking Done stat button', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const allButtons = screen.getAllByRole('button');
    const doneBtn = allButtons.find(btn => within(btn).queryByText('Done'));
    fireEvent.click(doneBtn!);
    expect(screen.getByText('Done Task')).toBeInTheDocument();
    expect(screen.queryByText('Todo Task')).not.toBeInTheDocument();
  });

  test('searches tasks by title', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'Progress' },
    });
    expect(screen.getByText('Progress Task')).toBeInTheDocument();
    expect(screen.queryByText('Todo Task')).not.toBeInTheDocument();
  });

  test('searches tasks by description', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'todo description' },
    });
    expect(screen.getByText('Todo Task')).toBeInTheDocument();
    expect(screen.queryByText('Progress Task')).not.toBeInTheDocument();
  });

  test('search is case-insensitive', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'PROGRESS TASK' },
    });
    expect(screen.getByText('Progress Task')).toBeInTheDocument();
  });

  test('shows all tasks when search is cleared', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'Progress' },
    });
    expect(screen.queryByText('Todo Task')).not.toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: '' },
    });
    expect(screen.getByText('Todo Task')).toBeInTheDocument();
  });

  test('sort by status option is available', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const sortSelect = screen.getByDisplayValue('Sort: Default');
    fireEvent.change(sortSelect, { target: { value: 'status' } });
    expect(screen.getByText('Todo Task')).toBeInTheDocument();
  });

  test('sort by dueDate option is available', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const sortSelect = screen.getByDisplayValue('Sort: Default');
    fireEvent.change(sortSelect, { target: { value: 'dueDate' } });
    expect(screen.getByText('Todo Task')).toBeInTheDocument();
  });

  test('opens create modal when New Task button is clicked', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.click(screen.getByRole('button', { name: /New Task/ }));
    expect(screen.getByRole('heading', { name: 'New Task' })).toBeInTheDocument();
  });

  test('closes modal when cancel is clicked', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.click(screen.getByRole('button', { name: /New Task/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('heading', { name: 'New Task' })).not.toBeInTheDocument();
  });

  test('opens edit modal with pre-populated task when edit is clicked', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const editButtons = screen.getAllByTitle('Edit task');
    fireEvent.click(editButtons[0]);
    expect(screen.getByRole('heading', { name: 'Edit Task' })).toBeInTheDocument();
  });

  test('shows delete confirmation modal when delete is clicked', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    const deleteButtons = screen.getAllByTitle('Delete task');
    fireEvent.click(deleteButtons[0]);
    expect(screen.getByText('Delete Task?')).toBeInTheDocument();
  });

  test('closes delete confirmation when Cancel is clicked', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.click(screen.getAllByTitle('Delete task')[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText('Delete Task?')).not.toBeInTheDocument();
  });

  test('calls deleteTask API and re-fetches on confirm delete', async () => {
    vi.mocked(taskApi.deleteTask).mockResolvedValue({} as any);
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.click(screen.getAllByTitle('Delete task')[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => {
      expect(taskApi.deleteTask).toHaveBeenCalledWith(1);
    });
  });

  test('calls createTask API on form submit and re-fetches', async () => {
    vi.mocked(taskApi.createTask).mockResolvedValue({ data: { id: 4, title: 'New', status: 'TODO' } } as any);
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.click(screen.getByRole('button', { name: /New Task/ }));
    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'New Task Title' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => {
      expect(taskApi.createTask).toHaveBeenCalled();
    });
  });

  test('shows empty state when search matches nothing', async () => {
    render(<App />);
    await waitFor(() => screen.getByText('Todo Task'));
    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'xyznonexistent' },
    });
    expect(screen.getByText('No tasks found')).toBeInTheDocument();
  });
});
