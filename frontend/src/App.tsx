// React import removed as it's not needed in React 17+
import { useState, useEffect } from 'react';
import { Dashboard, MCPProvider, MCPErrorProvider } from './components/index';
import { CircularProgress, Box } from '@mui/material';

function App() {
  const [stylesLoaded, setStylesLoaded] = useState(false);

  useEffect(() => {
    const checkStylesReady = () => {
      // Check if all stylesheets are loaded
      const styleSheets = Array.from(document.styleSheets);
      const allStylesLoaded = styleSheets.every(sheet => {
        try {
          // Check if stylesheet is accessible and has rules
          return sheet.href || sheet.cssRules.length > 0;
        } catch (e) {
          // Cross-origin stylesheets might throw errors
          return true;
        }
      });

      if (allStylesLoaded) {
        setStylesLoaded(true);
      } else {
        // Fallback: set ready after a delay
        setTimeout(() => setStylesLoaded(true), 500);
      }
    };

    // Check immediately
    checkStylesReady();

    // Also listen for load event
    window.addEventListener('load', checkStylesReady);
    
    return () => window.removeEventListener('load', checkStylesReady);
  }, []);

  if (!stylesLoaded) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          bgcolor: 'background.default'
        }}
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <MCPErrorProvider>
      <MCPProvider>
        <Dashboard />
      </MCPProvider>
    </MCPErrorProvider>
  );
}

export default App;
