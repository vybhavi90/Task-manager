import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import TaskForm from '../components/TaskForm';
import { Task } from '../types/Task';

describe('TaskForm', () => {
  const mockSubmit = vi.fn();
  const mockCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockSubmit.mockResolvedValue(undefined);
  });

  test('renders an empty form with Create Task button by default', () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    expect(screen.getByPlaceholderText('Enter task title')).toHaveValue('');
    expect(screen.getByPlaceholderText('Enter task description (optional)')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Create Task' })).toBeInTheDocument();
  });

  test('shows Update Task button when initial task is provided', () => {
    const initial: Task = { id: 1, title: 'Existing', status: 'TODO' };
    render(<TaskForm initial={initial} onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    expect(screen.getByRole('button', { name: 'Update Task' })).toBeInTheDocument();
  });

  test('pre-populates fields from initial task', () => {
    const initial: Task = {
      id: 1,
      title: 'My Task',
      description: 'My Desc',
      status: 'IN_PROGRESS',
      dueDate: '2025-06-30',
    };
    render(<TaskForm initial={initial} onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    expect(screen.getByPlaceholderText('Enter task title')).toHaveValue('My Task');
    expect(screen.getByPlaceholderText('Enter task description (optional)')).toHaveValue('My Desc');
  });

  test('shows "Saving..." and disables submit button when submitting', () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={true} />);
    const btn = screen.getByRole('button', { name: 'Saving...' });
    expect(btn).toBeDisabled();
  });

  test('shows title required error when submitted with blank title', async () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });
    expect(mockSubmit).not.toHaveBeenCalled();
  });

  test('shows title length error when title exceeds 100 chars', async () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'A'.repeat(101) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => {
      expect(screen.getByText('Title must not exceed 100 characters')).toBeInTheDocument();
    });
    expect(mockSubmit).not.toHaveBeenCalled();
  });

  test('shows description length error when description exceeds 500 chars', async () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'Valid Title' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter task description (optional)'), {
      target: { value: 'D'.repeat(501) },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => {
      expect(screen.getByText('Description must not exceed 500 characters')).toBeInTheDocument();
    });
    expect(mockSubmit).not.toHaveBeenCalled();
  });

  test('calls onSubmit with trimmed data when form is valid', async () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: '  My Task  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith({
        title: 'My Task',
        description: undefined,
        status: 'TODO',
        dueDate: undefined,
      });
    });
  });

  test('passes description as undefined when left empty', async () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'Task' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ description: undefined })
      );
    });
  });

  test('passes dueDate as undefined when not set', async () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    fireEvent.change(screen.getByPlaceholderText('Enter task title'), {
      target: { value: 'Task' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));
    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ dueDate: undefined })
      );
    });
  });

  test('calls onCancel when Cancel button is clicked', () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mockCancel).toHaveBeenCalledOnce();
  });

  test('re-populates fields when initial prop changes', async () => {
    const { rerender } = render(
      <TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />
    );
    const newInitial: Task = { id: 2, title: 'Updated Task', status: 'DONE' };
    rerender(
      <TaskForm initial={newInitial} onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />
    );
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter task title')).toHaveValue('Updated Task');
    });
  });

  test('shows character counter for title', () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    expect(screen.getByText('0/100')).toBeInTheDocument();
  });

  test('shows character counter for description', () => {
    render(<TaskForm onSubmit={mockSubmit} onCancel={mockCancel} submitting={false} />);
    expect(screen.getByText('0/500')).toBeInTheDocument();
  });
});
