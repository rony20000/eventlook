import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import EventList from './components/EventList';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <EventList />
    </ThemeProvider>
  );
}

export default App;

