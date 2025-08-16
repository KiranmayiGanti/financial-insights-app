import { createTheme, Theme } from '@mui/material/styles';
import { responsiveFontSizes } from '@mui/material/styles';

// Custom breakpoints for mobile-first design
const customBreakpoints = {
  values: {
    xs: 0,      // Mobile phones (portrait)
    sm: 600,    // Mobile phones (landscape) / Small tablets
    md: 900,    // Tablets
    lg: 1200,   // Desktop
    xl: 1536,   // Large desktop
    mobile: 0,  // Custom mobile breakpoint
    tablet: 768, // Custom tablet breakpoint
    desktop: 1024, // Custom desktop breakpoint
  },
};

// Mobile-optimized typography scale
const mobileTypography = {
  h1: { fontSize: '1.75rem', lineHeight: 1.2, fontWeight: 700 },
  h2: { fontSize: '1.5rem', lineHeight: 1.3, fontWeight: 600 },
  h3: { fontSize: '1.25rem', lineHeight: 1.4, fontWeight: 600 },
  h4: { fontSize: '1.125rem', lineHeight: 1.4, fontWeight: 500 },
  h5: { fontSize: '1rem', lineHeight: 1.5, fontWeight: 500 },
  h6: { fontSize: '0.875rem', lineHeight: 1.5, fontWeight: 500 },
  body1: { fontSize: '0.875rem', lineHeight: 1.6 },
  body2: { fontSize: '0.8125rem', lineHeight: 1.6 },
  caption: { fontSize: '0.75rem', lineHeight: 1.5 },
  button: { fontSize: '0.875rem', fontWeight: 500, textTransform: 'none' as const },
};

// Desktop typography scale
const desktopTypography = {
  h1: { fontSize: '2.5rem', lineHeight: 1.2, fontWeight: 700 },
  h2: { fontSize: '2rem', lineHeight: 1.3, fontWeight: 600 },
  h3: { fontSize: '1.75rem', lineHeight: 1.4, fontWeight: 600 },
  h4: { fontSize: '1.5rem', lineHeight: 1.4, fontWeight: 500 },
  h5: { fontSize: '1.25rem', lineHeight: 1.5, fontWeight: 500 },
  h6: { fontSize: '1rem', lineHeight: 1.5, fontWeight: 500 },
  body1: { fontSize: '1rem', lineHeight: 1.6 },
  body2: { fontSize: '0.875rem', lineHeight: 1.6 },
  caption: { fontSize: '0.75rem', lineHeight: 1.5 },
  button: { fontSize: '0.875rem', fontWeight: 500, textTransform: 'none' as const },
};

// Mobile-optimized spacing
const mobileSpacing = {
  xs: 0.5,  // 4px
  sm: 1,    // 8px
  md: 1.5,  // 12px
  lg: 2,    // 16px
  xl: 3,    // 24px
};

// Desktop spacing
const desktopSpacing = {
  xs: 1,    // 8px
  sm: 2,    // 16px
  md: 3,    // 24px
  lg: 4,    // 32px
  xl: 6,    // 48px
};

// Financial color palette
const financialColors = {
  gain: '#4caf50',
  loss: '#f44336',
  neutral: '#9e9e9e',
  primary: '#1976d2',
  secondary: '#dc004e',
  warning: '#ff9800',
  info: '#2196f3',
  success: '#4caf50',
  error: '#f44336',
};

// Create base theme
let theme = createTheme({
  breakpoints: customBreakpoints,
  palette: {
    mode: 'light',
    primary: {
      main: financialColors.primary,
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#ffffff',
    },
    secondary: {
      main: financialColors.secondary,
      light: '#ff5983',
      dark: '#9a0036',
      contrastText: '#ffffff',
    },
    financial: {
      gain: financialColors.gain,
      loss: financialColors.loss,
      neutral: financialColors.neutral,
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff',
    },
    text: {
      primary: '#212121',
      secondary: '#757575',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    ...mobileTypography, // Start with mobile typography
  },
  spacing: (factor: number) => `${factor * 4}px`, // Base spacing unit
  shape: {
    borderRadius: 8,
  },
  components: {
    // Mobile-optimized Grid component
    MuiGrid: {
      styleOverrides: {
        root: {
          '&.MuiGrid-container': {
            flexDirection: 'column', // Default to column on mobile
            '@media (min-width: 900px)': {
              flexDirection: 'row', // Switch to row on desktop
            },
          },
        },
      },
    },
    // Mobile-optimized Card component
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          '@media (min-width: 900px)': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          },
        },
      },
    },
    // Mobile-optimized Button component
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
          minHeight: 44, // Touch-friendly height
          '@media (min-width: 900px)': {
            padding: '10px 20px',
            minHeight: 40,
          },
        },
        sizeSmall: {
          padding: '6px 12px',
          minHeight: 36,
          '@media (min-width: 900px)': {
            padding: '8px 16px',
            minHeight: 32,
          },
        },
        sizeLarge: {
          padding: '12px 24px',
          minHeight: 48,
          '@media (min-width: 900px)': {
            padding: '14px 28px',
            minHeight: 44,
          },
        },
      },
    },
    // Mobile-optimized TextField component
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiInputBase-root': {
            minHeight: 44, // Touch-friendly height
            '@media (min-width: 900px)': {
              minHeight: 40,
            },
          },
        },
      },
    },
    // Mobile-optimized Chip component
    MuiChip: {
      styleOverrides: {
        root: {
          height: 32,
          '@media (min-width: 900px)': {
            height: 28,
          },
        },
      },
    },
    // Mobile-optimized Paper component
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '@media (min-width: 900px)': {
            borderRadius: 8,
          },
        },
      },
    },
    // Mobile-optimized AppBar component
    MuiAppBar: {
      styleOverrides: {
        root: {
          minHeight: 56, // Mobile app bar height
          '@media (min-width: 900px)': {
            minHeight: 64, // Desktop app bar height
          },
        },
      },
    },
    // Mobile-optimized Drawer component
    MuiDrawer: {
      styleOverrides: {
        paper: {
          width: '100%', // Full width on mobile
          '@media (min-width: 900px)': {
            width: 240, // Fixed width on desktop
          },
        },
      },
    },
    // Mobile-optimized Dialog component
    MuiDialog: {
      styleOverrides: {
        paper: {
          margin: 16, // Mobile margin
          width: 'calc(100% - 32px)', // Mobile width
          maxWidth: 'none', // Remove max-width constraint on mobile
          '@media (min-width: 900px)': {
            margin: 32,
            width: 'auto',
            maxWidth: 600, // Desktop max-width
          },
        },
      },
    },
    // Mobile-optimized List component
    MuiList: {
      styleOverrides: {
        root: {
          padding: '8px 0',
          '@media (min-width: 900px)': {
            padding: '16px 0',
          },
        },
      },
    },
    // Mobile-optimized ListItem component
    MuiListItem: {
      styleOverrides: {
        root: {
          padding: '12px 16px',
          minHeight: 48, // Touch-friendly height
          '@media (min-width: 900px)': {
            padding: '16px 24px',
            minHeight: 40,
          },
        },
      },
    },
    // Mobile-optimized Tabs component
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: 48, // Touch-friendly height
          '@media (min-width: 900px)': {
            minHeight: 40,
          },
        },
        indicator: {
          height: 3, // Thicker indicator for mobile
          '@media (min-width: 900px)': {
            height: 2,
          },
        },
      },
    },
    // Mobile-optimized Tab component
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 48, // Touch-friendly height
          padding: '12px 16px',
          '@media (min-width: 900px)': {
            minHeight: 40,
            padding: '16px 24px',
          },
        },
      },
    },
  },
});

// Apply responsive typography
theme = responsiveFontSizes(theme, {
  breakpoints: ['xs', 'sm', 'md', 'lg', 'xl'],
  factor: 2,
});

// Dark theme variant
export const darkTheme = createTheme({
  ...theme,
  palette: {
    mode: 'dark',
    primary: {
      main: financialColors.primary,
      light: '#42a5f5',
      dark: '#1565c0',
      contrastText: '#ffffff',
    },
    secondary: {
      main: financialColors.secondary,
      light: '#ff5983',
      dark: '#9a0036',
      contrastText: '#ffffff',
    },
    financial: {
      gain: financialColors.gain,
      loss: financialColors.loss,
      neutral: financialColors.neutral,
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b3b3b3',
    },
  },
  components: {
    ...theme.components,
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#1e1e1e',
          border: '1px solid #333',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#1e1e1e',
          border: '1px solid #333',
        },
      },
    },
  },
});

// Export the main theme
export default theme;

// Export theme utilities
export const getResponsiveValue = (
  mobileValue: any,
  desktopValue: any,
  breakpoint: 'sm' | 'md' | 'lg' | 'xl' = 'md'
) => ({
  [breakpoint]: desktopValue,
  xs: mobileValue,
});

// Export spacing utilities
export const getResponsiveSpacing = (factor: number) => ({
  xs: factor * 4, // Mobile spacing
  md: factor * 6, // Desktop spacing
});

// Export typography utilities
export const getResponsiveTypography = (variant: keyof typeof mobileTypography) => ({
  xs: mobileTypography[variant],
  md: desktopTypography[variant],
});

// Export breakpoint utilities
export const isMobile = (width: number) => width < 900;
export const isTablet = (width: number) => width >= 900 && width < 1200;
export const isDesktop = (width: number) => width >= 1200;

// Export theme types
export type AppTheme = Theme & {
  palette: {
    financial: {
      gain: string;
      loss: string;
      neutral: string;
    };
  };
};
