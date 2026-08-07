import { describe, test, expect, vi, beforeAll, afterAll, beforeEach } from 'vitest';
import { render, fireEvent, within } from '@testing-library/react';
import TaskCard from '../components/TaskCard';
import { Task } from '../types/Task';

const baseTask: Task = {
  id: 1,
  title: 'Test Task',
  description: 'Test Description',
  status: 'TODO',
  dueDate: '2026-01-15',
};

const makeHandlers = () => ({
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onStatusChange: vi.fn(),
});

describe('TaskCard', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-30'));
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders task title', () => {
    const { getByRole } = render(<TaskCard task={baseTask} {...makeHandlers()} />);
    expect(getByRole('heading', { level: 3 })).toHaveTextContent('Test Task');
  });

  test('renders task description when present', () => {
    const { getByText } = render(<TaskCard task={baseTask} {...makeHandlers()} />);
    expect(getByText('Test Description')).toBeInTheDocument();
  });

  test('does not render description section when absent', () => {
    const task = { ...baseTask, description: undefined };
    const { queryByText } = render(<TaskCard task={task} {...makeHandlers()} />);
    expect(queryByText('Test Description')).not.toBeInTheDocument();
  });

  test('renders status badge with correct label', () => {
    const { container } = render(<TaskCard task={baseTask} {...makeHandlers()} />);
    const badge = container.querySelector('span');
    expect(badge).toHaveTextContent('To Do');
  });

  test('renders IN_PROGRESS badge label', () => {
    const { container } = render(<TaskCard task={{ ...baseTask, status: 'IN_PROGRESS' }} {...makeHandlers()} />);
    const badge = container.querySelector('span');
    expect(badge).toHaveTextContent('In Progress');
  });

  test('renders DONE badge label', () => {
    const { container } = render(<TaskCard task={{ ...baseTask, status: 'DONE' }} {...makeHandlers()} />);
    const badge = container.querySelector('span');
    expect(badge).toHaveTextContent('Done');
  });

  test('renders formatted due date', () => {
    const { getByText } = render(<TaskCard task={baseTask} {...makeHandlers()} />);
    expect(getByText(/Jan 15, 2026/)).toBeInTheDocument();
  });

  test('does not render due date section when absent', () => {
    const task = { ...baseTask, dueDate: undefined };
    const { queryByText } = render(<TaskCard task={task} {...makeHandlers()} />);
    expect(queryByText(/Jan/)).not.toBeInTheDocument();
  });

  test('shows overdue indicator when task is past due and not DONE', () => {
    const { getByText } = render(<TaskCard task={baseTask} {...makeHandlers()} />);
    expect(getByText(/Overdue/)).toBeInTheDocument();
  });

  test('does not show overdue when status is DONE', () => {
    const task = { ...baseTask, status: 'DONE' as const };
    const { queryByText } = render(<TaskCard task={task} {...makeHandlers()} />);
    expect(queryByText(/Overdue/)).not.toBeInTheDocument();
  });

  test('does not show overdue when due date is in the future', () => {
    const task = { ...baseTask, dueDate: '2030-12-31' };
    const { queryByText } = render(<TaskCard task={task} {...makeHandlers()} />);
    expect(queryByText(/Overdue/)).not.toBeInTheDocument();
  });

  test('does not show overdue when no due date', () => {
    const task = { ...baseTask, dueDate: undefined };
    const { queryByText } = render(<TaskCard task={task} {...makeHandlers()} />);
    expect(queryByText(/Overdue/)).not.toBeInTheDocument();
  });

  test('calls onEdit with the task when edit button is clicked', () => {
    const handlers = makeHandlers();
    const { getByTitle } = render(<TaskCard task={baseTask} {...handlers} />);
    fireEvent.click(getByTitle('Edit task'));
    expect(handlers.onEdit).toHaveBeenCalledOnce();
    expect(handlers.onEdit).toHaveBeenCalledWith(baseTask);
  });

  test('calls onDelete with task id when delete button is clicked', () => {
    const handlers = makeHandlers();
    const { getByTitle } = render(<TaskCard task={baseTask} {...handlers} />);
    fireEvent.click(getByTitle('Delete task'));
    expect(handlers.onDelete).toHaveBeenCalledOnce();
    expect(handlers.onDelete).toHaveBeenCalledWith(1);
  });

  test('calls onStatusChange when status select is changed', () => {
    const handlers = makeHandlers();
    const { getByRole } = render(<TaskCard task={baseTask} {...handlers} />);
    fireEvent.change(getByRole('combobox'), { target: { value: 'IN_PROGRESS' } });
    expect(handlers.onStatusChange).toHaveBeenCalledOnce();
    expect(handlers.onStatusChange).toHaveBeenCalledWith(1, 'IN_PROGRESS');
  });

  test('status select shows all three options', () => {
    const { getByRole } = render(<TaskCard task={baseTask} {...makeHandlers()} />);
    const select = getByRole('combobox');
    const labels = within(select).getAllByRole('option').map(o => o.textContent);
    expect(labels).toContain('To Do');
    expect(labels).toContain('In Progress');
    expect(labels).toContain('Done');
  });
});
