import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import Navigation from './navigation/Navigation'
import './App.css'

const theme = createTheme({
  palette: {
    primary: {
      main: '#0f766e',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#f59e0b',
    },
    background: {
      default: '#f7f7f8',
    },
    text: {
      primary: '#0f1115',
      secondary: '#4b4f58',
    },
  },
  typography: {
    fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Navigation />
    </ThemeProvider>
  )
}

export default App
