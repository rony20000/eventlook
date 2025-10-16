import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EventList from './EventList';

global.fetch = vi.fn();

describe('EventList', () => {
  const mockEvents = [
    {
      id: '1',
      name: 'Summer Music Festival',
      startDate: '2025-07-15T18:00:00.000Z',
      place: 'Central Park, New York',
      ticketCount: 500,
      ticketPrice: 75,
    },
    {
      id: '2',
      name: 'Tech Conference 2025',
      startDate: '2025-09-20T09:00:00.000Z',
      place: 'Convention Center, San Francisco',
      ticketCount: 0,
      ticketPrice: 150,
    },
  ];

  beforeEach(() => {
    fetch.mockClear();
  });

  it('should render loading state initially', () => {
    fetch.mockImplementation(() => new Promise(() => {}));

    render(<EventList />);

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should render events after loading', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      expect(screen.getByText('Summer Music Festival')).toBeInTheDocument();
      expect(screen.getByText('Tech Conference 2025')).toBeInTheDocument();
    });
  });

  it('should display ticket count for available events', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      expect(screen.getByText('500 tickets available')).toBeInTheDocument();
    });
  });

  it('should display "Sold Out" for events with 0 tickets', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      const soldOutElements = screen.getAllByText('Sold Out');
      expect(soldOutElements.length).toBeGreaterThan(0);
    });
  });

  it('should disable "Buy Tickets" button for sold out events', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      const buttons = screen.getAllByRole('button');
      const soldOutButton = buttons.find((btn) => btn.textContent === 'Sold Out');
      expect(soldOutButton).toBeDisabled();
    });
  });

  it('should enable "Buy Tickets" button for available events', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      const buttons = screen.getAllByRole('button');
      const buyButton = buttons.find((btn) => btn.textContent === 'Buy Tickets');
      expect(buyButton).not.toBeDisabled();
    });
  });

  it('should display error message when fetch fails', async () => {
    fetch.mockRejectedValueOnce(new Error('Failed to fetch events'));

    render(<EventList />);

    await waitFor(() => {
      expect(screen.getByText('Failed to fetch events')).toBeInTheDocument();
    });
  });

  it('should format prices correctly', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      expect(screen.getByText('$75.00')).toBeInTheDocument();
      expect(screen.getByText('$150.00')).toBeInTheDocument();
    });
  });

  it('should format dates correctly', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      expect(screen.getByText(/July 15, 2025/)).toBeInTheDocument();
      expect(screen.getByText(/September 20, 2025/)).toBeInTheDocument();
    });
  });

  it('should open purchase modal when "Buy Tickets" is clicked', async () => {
    const user = userEvent.setup();

    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      expect(screen.getByText('Summer Music Festival')).toBeInTheDocument();
    });

    const buyButtons = screen.getAllByRole('button', { name: 'Buy Tickets' });
    await user.click(buyButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Purchase Tickets')).toBeInTheDocument();
    });
  });

  it('should call API with correct URL', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockEvents,
    });

    render(<EventList />);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/events')
      );
    });
  });
});

