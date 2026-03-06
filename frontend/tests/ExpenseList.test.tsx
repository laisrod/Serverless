import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';

import { ExpenseList } from '../src/components/ExpenseList';

describe('ExpenseList', () => {
  it('renders expenses and triggers delete', async () => {
    const onDelete = jest.fn().mockResolvedValue(undefined);

    render(
      <BrowserRouter>
        <ExpenseList
          expenses={[
            {
              userId: 'user-1',
              id: 'exp-1',
              description: 'Internet bill',
              amount: 100,
              date: '2026-03-06T12:00:00.000Z',
              category: 'Utilities',
              createdAt: '2026-03-06T12:00:00.000Z',
              updatedAt: '2026-03-06T12:00:00.000Z'
            }
          ]}
          isLoading={false}
          isError={false}
          onDelete={onDelete}
        />
      </BrowserRouter>
    );

    expect(screen.getByText(/internet bill/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith('exp-1');
  });
});
