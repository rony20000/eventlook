import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PurchaseModal from './PurchaseModal';

global.fetch = vi.fn();

describe('PurchaseModal', () => {
  const mockEvent = {
    id: 'event-1',
    name: 'Summer Music Festival',
    startDate: '2025-07-15T18:00:00.000Z',
    place: 'Central Park, New York',
    ticketCount: 100,
    ticketPrice: 75,
  };

  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    fetch.mockClear();
    mockOnClose.mockClear();
    mockOnSuccess.mockClear();
  });

  it('should render event details', () => {
    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByText('Summer Music Festival')).toBeInTheDocument();
    expect(screen.getByText('Central Park, New York')).toBeInTheDocument();
    expect(screen.getByText('Available: 100 tickets')).toBeInTheDocument();
  });

  it('should display total price calculation', () => {
    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    expect(screen.getByText('Price per ticket: $75')).toBeInTheDocument();
    expect(screen.getByText('Total: $75.00')).toBeInTheDocument();
  });

  it('should update total price when quantity changes', async () => {
    const user = userEvent.setup();

    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    const input = screen.getByLabelText('Number of Tickets');
    await user.clear(input);
    await user.type(input, '3');

    await waitFor(() => {
      expect(screen.getByText('Total: $225.00')).toBeInTheDocument();
    });
  });

  it('should call onClose when Cancel is clicked', async () => {
    const user = userEvent.setup();

    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    const cancelButton = screen.getByRole('button', { name: 'Cancel' });
    await user.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should make API call when Purchase is clicked', async () => {
    const user = userEvent.setup();
    const mockTickets = [
      { id: 'ticket-1', ticketNumber: 'TKT-123' },
      { id: 'ticket-2', ticketNumber: 'TKT-456' },
    ];

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTickets,
    });

    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    const input = screen.getByLabelText('Number of Tickets');
    await user.clear(input);
    await user.type(input, '2');

    const purchaseButton = screen.getByRole('button', { name: 'Purchase' });
    await user.click(purchaseButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/orders'),
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            eventId: 'event-1',
            ticketCount: 2,
          }),
        })
      );
    });
  });

  it('should call onSuccess with tickets after successful purchase', async () => {
    const user = userEvent.setup();
    const mockTickets = [
      { id: 'ticket-1', ticketNumber: 'TKT-123' },
      { id: 'ticket-2', ticketNumber: 'TKT-456' },
    ];

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTickets,
    });

    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    const purchaseButton = screen.getByRole('button', { name: 'Purchase' });
    await user.click(purchaseButton);

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalledWith(mockTickets);
    });
  });

  it('should display error message when purchase fails', async () => {
    const user = userEvent.setup();

    fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Only 50 tickets available' }),
    });

    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    const input = screen.getByLabelText('Number of Tickets');
    await user.clear(input);
    await user.type(input, '150');

    const purchaseButton = screen.getByRole('button', { name: 'Purchase' });
    await user.click(purchaseButton);

    await waitFor(() => {
      expect(screen.getByText('Only 50 tickets available')).toBeInTheDocument();
    });
  });

  it('should show validation error for invalid quantity', async () => {
    const user = userEvent.setup();

    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    const input = screen.getByLabelText('Number of Tickets');
    await user.clear(input);
    await user.type(input, '0');

    const purchaseButton = screen.getByRole('button', { name: 'Purchase' });
    await user.click(purchaseButton);

    await waitFor(() => {
      expect(
        screen.getByText(/Please enter a number between 1 and 100/)
      ).toBeInTheDocument();
    });
  });

  it('should disable buttons during purchase', async () => {
    const user = userEvent.setup();

    fetch.mockImplementation(() => new Promise(() => {}));

    render(
      <PurchaseModal
        open={true}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    const purchaseButton = screen.getByRole('button', { name: 'Purchase' });
    await user.click(purchaseButton);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Processing/ })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    });
  });

  it('should not render when open is false', () => {
    const { container } = render(
      <PurchaseModal
        open={false}
        onClose={mockOnClose}
        event={mockEvent}
        onSuccess={mockOnSuccess}
      />
    );

    expect(container.querySelector('[role="dialog"]')).not.toBeInTheDocument();
  });
});

