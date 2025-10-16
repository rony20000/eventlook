import { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Box,
} from '@mui/material';
import { format } from 'date-fns';
import PurchaseModal from './PurchaseModal';
import SuccessModal from './SuccessModal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [purchasedTickets, setPurchasedTickets] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/events`);
      if (!response.ok) {
        throw new Error('Failed to fetch events');
      }
      const data = await response.json();
      setEvents(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'PPP p');
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleBuyClick = (event) => {
    setSelectedEvent(event);
    setPurchaseModalOpen(true);
  };

  const handlePurchaseSuccess = (tickets) => {
    setPurchasedTickets(tickets);
    setSuccessModalOpen(true);
    fetchEvents();
  };

  const handleSuccessClose = () => {
    setSuccessModalOpen(false);
    setPurchasedTickets([]);
  };

  if (loading) {
    return (
      <Container sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom>
        Upcoming Events
      </Typography>
      <Grid container spacing={3}>
        {events.map((event) => (
          <Grid item xs={12} sm={6} md={4} key={event.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h5" component="h2" gutterBottom>
                  {event.name}
                </Typography>
                <Typography color="text.secondary" gutterBottom>
                  {formatDate(event.startDate)}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {event.place}
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="h6" color="primary">
                    {formatPrice(event.ticketPrice)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {event.ticketCount > 0
                      ? `${event.ticketCount} tickets available`
                      : 'Sold Out'}
                  </Typography>
                </Box>
              </CardContent>
              <Box sx={{ p: 2, pt: 0 }}>
                <Button
                  variant="contained"
                  fullWidth
                  disabled={event.ticketCount === 0}
                  onClick={() => handleBuyClick(event)}
                >
                  {event.ticketCount > 0 ? 'Buy Tickets' : 'Sold Out'}
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      {selectedEvent && (
        <PurchaseModal
          open={purchaseModalOpen}
          onClose={() => setPurchaseModalOpen(false)}
          event={selectedEvent}
          onSuccess={handlePurchaseSuccess}
        />
      )}

      <SuccessModal
        open={successModalOpen}
        onClose={handleSuccessClose}
        tickets={purchasedTickets}
      />
    </Container>
  );
}

