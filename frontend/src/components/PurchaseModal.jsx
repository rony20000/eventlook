import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function PurchaseModal({ open, onClose, event, onSuccess }) {
  const [ticketCount, setTicketCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePurchase = async () => {
    if (ticketCount < 1 || ticketCount > event.ticketCount) {
      setError(`Please enter a number between 1 and ${event.ticketCount}`);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId: event.id,
          ticketCount: parseInt(ticketCount),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Purchase failed');
      }

      const tickets = await response.json();
      onSuccess(tickets);
      handleClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTicketCount(1);
    setError(null);
    onClose();
  };

  const totalPrice = (event.ticketPrice * ticketCount).toFixed(2);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Purchase Tickets</DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            {event.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {event.place}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Available: {event.ticketCount} tickets
          </Typography>
        </Box>

        <TextField
          label="Number of Tickets"
          type="number"
          fullWidth
          value={ticketCount}
          onChange={(e) => setTicketCount(e.target.value)}
          inputProps={{
            min: 1,
            max: event.ticketCount,
          }}
          sx={{ mb: 2 }}
        />

        <Box
          sx={{
            p: 2,
            bgcolor: 'grey.100',
            borderRadius: 1,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Price per ticket: ${event.ticketPrice}
          </Typography>
          <Typography variant="h6" sx={{ mt: 1 }}>
            Total: ${totalPrice}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handlePurchase}
          variant="contained"
          disabled={loading}
          startIcon={loading && <CircularProgress size={20} />}
        >
          {loading ? 'Processing...' : 'Purchase'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

