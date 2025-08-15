import { useTheme, useMediaQuery } from '@mui/material';
import { useWindowSize } from './useWindowSize';

export function useResponsiveTheme() {
  const theme = useTheme();
  const { width } = useWindowSize();
  
  // Media query hooks for different breakpoints
  const isMobile = useMediaQuery(theme.breakpoints.down('md')); // < 900px
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg')); // 900px - 1200px
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg')); // >= 1200px
  const isLargeDesktop = useMediaQuery(theme.breakpoints.up('xl')); // >= 1536px
  
  // Custom breakpoint detection
  const isMobilePortrait = width < 600;
  const isMobileLandscape = width >= 600 && width < 900;
  const isTabletPortrait = width >= 900 && width < 1200;
  const isTabletLandscape = width >= 1200 && width < 1536;
  
  // Responsive spacing values
  const getSpacing = (mobileValue, tabletValue, desktopValue) => {
    if (isMobile) return mobileValue;
    if (isTablet) return tabletValue;
    return desktopValue;
  };
  
  // Responsive typography variants
  const getTypographyVariant = (mobileVariant, desktopVariant) => {
    return isMobile ? mobileVariant : desktopVariant;
  };
  
  // Responsive grid configurations
  const getGridConfig = (config) => {
    const { mobile, tablet, desktop } = config;
    if (isMobile) return mobile;
    if (isTablet) return tablet;
    return desktop;
  };
  
  // Responsive layout configurations
  const getLayoutConfig = () => ({
    container: {
      maxWidth: isMobile ? '100%' : isTablet ? '90%' : '1200px',
      padding: isMobile ? 2 : isTablet ? 3 : 4,
    },
    section: {
      margin: isMobile ? 2 : isTablet ? 3 : 4,
      padding: isMobile ? 2 : isTablet ? 3 : 4,
    },
    card: {
      margin: isMobile ? 1 : 2,
      padding: isMobile ? 2 : 3,
    },
    grid: {
      columns: isMobile ? 1 : isTablet ? 2 : 4,
      spacing: isMobile ? 2 : isTablet ? 3 : 4,
    },
  });
  
  // Touch-friendly dimensions
  const getTouchDimensions = () => ({
    button: {
      minHeight: isMobile ? 44 : 40,
      padding: isMobile ? '8px 16px' : '10px 20px',
    },
    input: {
      minHeight: isMobile ? 44 : 40,
      padding: isMobile ? '12px 16px' : '10px 16px',
    },
    listItem: {
      minHeight: isMobile ? 48 : 40,
      padding: isMobile ? '12px 16px' : '16px 24px',
    },
    chip: {
      height: isMobile ? 32 : 28,
      padding: isMobile ? '8px 12px' : '6px 12px',
    },
  });
  
  // Responsive animation configurations
  const getAnimationConfig = () => ({
    duration: isMobile ? 0.2 : 0.3, // Faster animations on mobile
    easing: isMobile ? 'ease-out' : 'ease-in-out',
    stagger: isMobile ? 0.05 : 0.1, // Stagger delay for mobile
  });
  
  // Responsive shadow configurations
  const getShadowConfig = () => ({
    card: isMobile ? '0 2px 8px rgba(0,0,0,0.1)' : '0 4px 12px rgba(0,0,0,0.1)',
    button: isMobile ? '0 2px 4px rgba(0,0,0,0.2)' : '0 4px 8px rgba(0,0,0,0.2)',
    dialog: isMobile ? '0 8px 32px rgba(0,0,0,0.3)' : '0 16px 48px rgba(0,0,0,0.3)',
  });
  
  // Responsive border radius
  const getBorderRadius = () => ({
    small: isMobile ? 8 : 6,
    medium: isMobile ? 12 : 8,
    large: isMobile ? 16 : 12,
    round: isMobile ? 24 : 20,
  });
  
  // Responsive margins and padding
  const getResponsiveSpacing = (baseValue) => ({
    xs: baseValue * 0.5,    // Mobile: smaller spacing
    sm: baseValue * 0.75,   // Small tablets
    md: baseValue,          // Tablets: base spacing
    lg: baseValue * 1.25,   // Desktop: larger spacing
    xl: baseValue * 1.5,    // Large desktop: largest spacing
  });
  
  // Responsive font sizes
  const getResponsiveFontSize = (baseSize) => ({
    xs: `${baseSize * 0.75}rem`,    // Mobile: smaller text
    sm: `${baseSize * 0.875}rem`,   // Small tablets
    md: `${baseSize}rem`,           // Tablets: base size
    lg: `${baseSize * 1.125}rem`,  // Desktop: larger text
    xl: `${baseSize * 1.25}rem`,   // Large desktop: largest text
  });
  
  // Responsive grid breakpoints
  const getGridBreakpoints = () => ({
    xs: 12,     // Mobile: full width
    sm: 6,      // Small tablets: half width
    md: 4,      // Tablets: one-third width
    lg: 3,      // Desktop: one-quarter width
    xl: 2,      // Large desktop: one-sixth width
  });
  
  // Responsive navigation configurations
  const getNavigationConfig = () => ({
    drawer: {
      width: isMobile ? '100%' : isTablet ? 280 : 240,
      variant: isMobile ? 'temporary' : 'persistent',
    },
    appBar: {
      height: isMobile ? 56 : 64,
      elevation: isMobile ? 4 : 2,
    },
    tabs: {
      variant: isMobile ? 'scrollable' : 'standard',
      scrollButtons: isMobile ? 'auto' : false,
    },
  });
  
  // Responsive form configurations
  const getFormConfig = () => ({
    textField: {
      size: isMobile ? 'medium' : 'small',
      fullWidth: isMobile,
      margin: isMobile ? 'dense' : 'normal',
    },
    button: {
      size: isMobile ? 'large' : 'medium',
      fullWidth: isMobile,
      variant: isMobile ? 'contained' : 'outlined',
    },
    checkbox: {
      size: isMobile ? 'medium' : 'small',
    },
  });
  
  // Responsive table configurations
  const getTableConfig = () => ({
    dense: isMobile,
    stickyHeader: !isMobile,
    size: isMobile ? 'small' : 'medium',
    pagination: {
      rowsPerPageOptions: isMobile ? [10, 25] : [10, 25, 50, 100],
      labelRowsPerPage: isMobile ? 'Rows:' : 'Rows per page:',
    },
  });
  
  // Responsive chart configurations
  const getChartConfig = () => ({
    height: isMobile ? 300 : isTablet ? 400 : 500,
    margin: isMobile ? { top: 20, right: 20, bottom: 40, left: 40 } : 
            isTablet ? { top: 30, right: 30, bottom: 50, left: 50 } :
            { top: 40, right: 40, bottom: 60, left: 60 },
    fontSize: isMobile ? 12 : isTablet ? 14 : 16,
    legend: {
      position: isMobile ? 'bottom' : 'right',
      orientation: isMobile ? 'horizontal' : 'vertical',
    },
  });
  
  // Responsive dialog configurations
  const getDialogConfig = () => ({
    fullScreen: isMobile,
    maxWidth: isMobile ? false : 'md',
    fullWidth: isMobile,
    margin: isMobile ? 16 : 32,
  });
  
  // Responsive list configurations
  const getListConfig = () => ({
    dense: isMobile,
    padding: isMobile ? 'dense' : 'normal',
    subheader: {
      disableSticky: isMobile,
    },
  });
  
  return {
    // Breakpoint detection
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    isMobilePortrait,
    isMobileLandscape,
    isTabletPortrait,
    isTabletLandscape,
    
    // Responsive utilities
    getSpacing,
    getTypographyVariant,
    getGridConfig,
    getLayoutConfig,
    getTouchDimensions,
    getAnimationConfig,
    getShadowConfig,
    getBorderRadius,
    getResponsiveSpacing,
    getResponsiveFontSize,
    getGridBreakpoints,
    getNavigationConfig,
    getFormConfig,
    getTableConfig,
    getChartConfig,
    getDialogConfig,
    getListConfig,
    
    // Theme access
    theme,
    width,
    
    // Quick access properties
    spacing: getResponsiveSpacing(8),
    fontSize: getResponsiveFontSize(16),
    borderRadius: getBorderRadius(),
    shadows: getShadowConfig(),
    touch: getTouchDimensions(),
    layout: getLayoutConfig(),
    grid: getGridBreakpoints(),
    navigation: getNavigationConfig(),
    form: getFormConfig(),
    table: getTableConfig(),
    chart: getChartConfig(),
    dialog: getDialogConfig(),
    list: getListConfig(),
  };
}

// Export individual utilities for direct use
export const useResponsiveSpacing = (baseValue = 8) => {
  const { getResponsiveSpacing } = useResponsiveTheme();
  return getResponsiveSpacing(baseValue);
};

export const useResponsiveTypography = (baseSize = 16) => {
  const { getResponsiveFontSize } = useResponsiveTheme();
  return getResponsiveFontSize(baseSize);
};

export const useResponsiveGrid = () => {
  const { getGridBreakpoints } = useResponsiveTheme();
  return getGridBreakpoints();
};

export const useTouchDimensions = () => {
  const { getTouchDimensions } = useResponsiveTheme();
  return getTouchDimensions();
};

export default useResponsiveTheme;
