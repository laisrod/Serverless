import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ExpenseForm } from '../src/components/ExpenseForm';

describe('ExpenseForm', () => {
  it('submits a valid payload', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);

    render(<ExpenseForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/description/i), 'Lunch with team');
    await userEvent.type(screen.getByLabelText(/amount/i), '25');
    await userEvent.type(screen.getByLabelText(/date/i), '2026-03-06T12:00');
    await userEvent.type(screen.getByLabelText(/category/i), 'Food');

    await userEvent.click(screen.getByRole('button', { name: /save expense/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
