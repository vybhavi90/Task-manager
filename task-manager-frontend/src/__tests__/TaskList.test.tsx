import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import TaskList from '../components/TaskList';
import { Task } from '../types/Task';

const makeHandlers = () => ({
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onStatusChange: vi.fn(),
});

describe('TaskList', () => {
  test('renders empty state message when tasks array is empty', () => {
    render(<TaskList tasks={[]} {...makeHandlers()} />);
    expect(screen.getByText('No tasks found')).toBeInTheDocument();
    expect(screen.getByText('Create your first task to get started')).toBeInTheDocument();
  });

  test('renders a card for each task', () => {
    const tasks: Task[] = [
      { id: 1, title: 'Task One', status: 'TODO' },
      { id: 2, title: 'Task Two', status: 'IN_PROGRESS' },
      { id: 3, title: 'Task Three', status: 'DONE' },
    ];
    render(<TaskList tasks={tasks} {...makeHandlers()} />);
    expect(screen.getByText('Task One')).toBeInTheDocument();
    expect(screen.getByText('Task Two')).toBeInTheDocument();
    expect(screen.getByText('Task Three')).toBeInTheDocument();
  });

  test('does not show empty state when tasks are present', () => {
    const tasks: Task[] = [{ id: 1, title: 'Task', status: 'TODO' }];
    render(<TaskList tasks={tasks} {...makeHandlers()} />);
    expect(screen.queryByText('No tasks found')).not.toBeInTheDocument();
  });

  test('renders a single task correctly', () => {
    const tasks: Task[] = [{ id: 1, title: 'Solo Task', status: 'DONE', description: 'Desc' }];
    render(<TaskList tasks={tasks} {...makeHandlers()} />);
    expect(screen.getByText('Solo Task')).toBeInTheDocument();
    expect(screen.getByText('Desc')).toBeInTheDocument();
  });
});
