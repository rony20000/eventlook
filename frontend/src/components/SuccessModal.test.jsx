import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SuccessModal from './SuccessModal';

describe('SuccessModal', () => {
  const mockTickets = [
    { id: 'ticket-1', ticketNumber: 'TKT-1760536015999-63643' },
    { id: 'ticket-2', ticketNumber: 'TKT-1760536015999-96030' },
    { id: 'ticket-3', ticketNumber: 'TKT-1760536015999-12345' },
  ];

  const mockOnClose = vi.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  it('should render success message', () => {
    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={mockTickets} />
    );

    expect(screen.getByText('Purchase Successful!')).toBeInTheDocument();
    expect(
      screen.getByText('Your tickets have been purchased successfully.')
    ).toBeInTheDocument();
  });

  it('should display all ticket numbers', () => {
    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={mockTickets} />
    );

    expect(screen.getByText('TKT-1760536015999-63643')).toBeInTheDocument();
    expect(screen.getByText('TKT-1760536015999-96030')).toBeInTheDocument();
    expect(screen.getByText('TKT-1760536015999-12345')).toBeInTheDocument();
  });

  it('should display ticket labels', () => {
    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={mockTickets} />
    );

    expect(screen.getByText('Ticket 1')).toBeInTheDocument();
    expect(screen.getByText('Ticket 2')).toBeInTheDocument();
    expect(screen.getByText('Ticket 3')).toBeInTheDocument();
  });

  it('should display success icon', () => {
    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={mockTickets} />
    );

    const successIcon = screen.getByTestId('CheckCircleIcon');
    expect(successIcon).toBeInTheDocument();
  });

  it('should call onClose when Close button is clicked', async () => {
    const user = userEvent.setup();

    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={mockTickets} />
    );

    const closeButton = screen.getByRole('button', { name: 'Close' });
    await user.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should display guidance message', () => {
    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={mockTickets} />
    );

    expect(
      screen.getByText('Please save your ticket numbers for reference.')
    ).toBeInTheDocument();
  });

  it('should render single ticket correctly', () => {
    const singleTicket = [
      { id: 'ticket-1', ticketNumber: 'TKT-1760536015999-63643' },
    ];

    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={singleTicket} />
    );

    expect(screen.getByText('Ticket 1')).toBeInTheDocument();
    expect(screen.getByText('TKT-1760536015999-63643')).toBeInTheDocument();
    expect(screen.queryByText('Ticket 2')).not.toBeInTheDocument();
  });

  it('should not render when open is false', () => {
    const { container } = render(
      <SuccessModal open={false} onClose={mockOnClose} tickets={mockTickets} />
    );

    expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument();
  });

  it('should display "Your Tickets:" heading', () => {
    render(
      <SuccessModal open={true} onClose={mockOnClose} tickets={mockTickets} />
    );

    expect(screen.getByText('Your Tickets:')).toBeInTheDocument();
  });
});

