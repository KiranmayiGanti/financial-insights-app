import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Chip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  AppBar,
  Toolbar,
  IconButton,
  Drawer,
  Divider,
  Alert,
  LinearProgress,
  Switch,
  FormControlLabel,
  Slider,
  Tooltip,
  Badge
} from '@mui/material';
import {
  Menu,
  Close,
  Dashboard,
  TrendingUp,
  AccountBalance,
  Settings,
  Phone,
  Tablet,
  Laptop,
  Computer,
  TouchApp,
  Rotate90DegreesCcw,
  ZoomIn,
  ZoomOut,
  Gesture,
  Swipe,
  Pinch,
  RotateLeft,
  RotateRight
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useResponsiveTheme } from '../hooks/useResponsiveTheme';

export function MobileResponsiveDemo() {
  const [activeTab, setActiveTab] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedChip, setSelectedChip] = useState('all');
  
  // Enhanced mobile testing state
  const [deviceSimulation, setDeviceSimulation] = useState(false);
  const [simulatedWidth, setSimulatedWidth] = useState(375);
  const [simulatedHeight, setSimulatedHeight] = useState(667);
  const [orientation, setOrientation] = useState('portrait');
  const [touchGestures, setTouchGestures] = useState([]);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  
  const responsive = useResponsiveTheme();
  
  // Device simulation effect
  useEffect(() => {
    if (deviceSimulation) {
      const root = document.documentElement;
      root.style.setProperty('--simulated-width', `${simulatedWidth}px`);
      root.style.setProperty('--simulated-height', `${simulatedHeight}px`);
    } else {
      const root = document.documentElement;
      root.style.removeProperty('--simulated-width');
      root.style.removeProperty('--simulated-height');
    }
  }, [deviceSimulation, simulatedWidth, simulatedHeight]);

  // Performance monitoring
  useEffect(() => {
    if ('performance' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const metrics = {
          renderTime: entries.find(e => e.name === 'render')?.duration || 0,
          layoutTime: entries.find(e => e.name === 'layout')?.duration || 0,
          paintTime: entries.find(e => e.name === 'paint')?.duration || 0,
          timestamp: Date.now()
        };
        setPerformanceMetrics(metrics);
      });
      
      observer.observe({ entryTypes: ['measure', 'paint'] });
      return () => observer.disconnect();
    }
  }, []);

  // Touch gesture tracking
  const trackTouchGesture = (gesture) => {
    setTouchGestures(prev => [...prev.slice(-9), {
      type: gesture,
      timestamp: Date.now(),
      device: getDeviceLabel()
    }]);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleChipClick = (chip) => {
    setSelectedChip(chip);
    trackTouchGesture('tap');
  };

  const getDeviceIcon = () => {
    if (responsive.isMobile) return <Phone />;
    if (responsive.isTablet) return <Tablet />;
    if (responsive.isDesktop) return <Laptop />;
    return <Computer />;
  };

  const getDeviceLabel = () => {
    if (responsive.isMobile) return 'Mobile';
    if (responsive.isTablet) return 'Tablet';
    if (responsive.isDesktop) return 'Desktop';
    return 'Large Desktop';
  };

  const getBreakpointInfo = () => {
    if (responsive.isMobilePortrait) return 'Portrait Mobile';
    if (responsive.isMobileLandscape) return 'Landscape Mobile';
    if (responsive.isTabletPortrait) return 'Portrait Tablet';
    if (responsive.isTabletLandscape) return 'Landscape Tablet';
    return 'Desktop';
  };

  // Device presets
  const devicePresets = [
    { name: 'iPhone SE', width: 375, height: 667, icon: <Phone /> },
    { name: 'iPhone 12', width: 390, height: 844, icon: <Phone /> },
    { name: 'iPad', width: 768, height: 1024, icon: <Tablet /> },
    { name: 'iPad Pro', width: 1024, height: 1366, icon: <Tablet /> },
    { name: 'Desktop', width: 1200, height: 800, icon: <Laptop /> }
  ];

  // Sample data
  const sampleData = [
    { id: 1, name: 'Portfolio Value', value: '$125,000', change: '+2.5%' },
    { id: 2, name: 'Daily Return', value: '$3,125', change: '+1.8%' },
    { id: 3, name: 'Total Assets', value: '24', change: '+2' },
    { id: 4, name: 'Risk Score', value: '7.2/10', change: '-0.3' },
  ];

  const chipOptions = ['all', 'stocks', 'bonds', 'etfs', 'crypto'];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Device Simulation Controls */}
      <Card sx={{ m: 2, mb: 0 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            📱 Device Simulation & Testing
          </Typography>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={deviceSimulation}
                    onChange={(e) => setDeviceSimulation(e.target.checked)}
                  />
                }
                label="Enable Device Simulation"
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Typography variant="body2" gutterBottom>
                Width: {simulatedWidth}px
              </Typography>
              <Slider
                value={simulatedWidth}
                onChange={(e, value) => setSimulatedWidth(value)}
                min={320}
                max={1920}
                step={1}
                disabled={!deviceSimulation}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Typography variant="body2" gutterBottom>
                Height: {simulatedHeight}px
              </Typography>
              <Slider
                value={simulatedHeight}
                onChange={(e, value) => setSimulatedHeight(value)}
                min={568}
                max={1080}
                step={1}
                disabled={!deviceSimulation}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Typography variant="body2" gutterBottom>
                Zoom: {zoomLevel}%
              </Typography>
              <Slider
                value={zoomLevel}
                onChange={(e, value) => setZoomLevel(value)}
                min={50}
                max={200}
                step={10}
              />
            </Grid>
          </Grid>
          
          {/* Device Presets */}
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Quick Device Presets
            </Typography>
            <Grid container spacing={1}>
              {devicePresets.map((preset) => (
                <Grid item key={preset.name}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={preset.icon}
                    onClick={() => {
                      setSimulatedWidth(preset.width);
                      setSimulatedHeight(preset.height);
                      setDeviceSimulation(true);
                    }}
                    sx={{ minWidth: 120 }}
                  >
                    {preset.name}
                  </Button>
                </Grid>
              ))}
            </Grid>
          </Box>
        </CardContent>
      </Card>

      {/* Responsive App Bar */}
      <AppBar 
        position="static" 
        elevation={responsive.shadows.appBar}
        sx={{ 
          minHeight: responsive.touch.appBar.minHeight,
          bgcolor: 'primary.main'
        }}
      >
        <Toolbar sx={{ minHeight: responsive.touch.appBar.minHeight }}>
          <IconButton
            edge="start"
            color="inherit"
            onClick={() => setDrawerOpen(true)}
            sx={{ 
              display: { xs: 'block', md: 'none' },
              mr: responsive.spacing.sm
            }}
          >
            <Menu />
          </IconButton>
          
          <Typography 
            variant={responsive.getTypographyVariant('h6', 'h5')} 
            sx={{ flexGrow: 1 }}
          >
            Financial Dashboard
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              icon={getDeviceIcon()}
              label={getDeviceLabel()}
              size="small"
              color="secondary"
              variant="outlined"
            />
            <Typography variant="caption" sx={{ display: { xs: 'none', sm: 'block' } }}>
              {responsive.width}px
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Responsive Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        variant={responsive.navigation.drawer.variant}
        sx={{
          '& .MuiDrawer-paper': {
            width: responsive.navigation.drawer.width,
            boxSizing: 'border-box',
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">Menu</Typography>
            <IconButton onClick={() => setDrawerOpen(false)}>
              <Close />
            </IconButton>
          </Box>
          
          <List>
            <ListItem button>
              <ListItemText primary="Dashboard" />
            </ListItem>
            <ListItem button>
              <ListItemText primary="Portfolio" />
            </ListItem>
            <ListItem button>
              <ListItemText primary="Analytics" />
            </ListItem>
            <ListItem button>
              <ListItemText primary="Settings" />
            </ListItem>
          </List>
        </Box>
      </Drawer>

      <Container 
        maxWidth={responsive.layout.container.maxWidth}
        sx={{ 
          py: responsive.layout.container.padding,
          px: responsive.layout.container.padding
        }}
      >
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: responsive.animation.duration }}
        >
          <Typography 
            variant={responsive.getTypographyVariant('h4', 'h3')} 
            gutterBottom 
            align="center"
            sx={{ mb: responsive.spacing.lg }}
          >
            📱 Mobile Responsiveness Demo
          </Typography>
          
          <Typography 
            variant={responsive.getTypographyVariant('body1', 'h6')} 
            color="text.secondary" 
            align="center"
            sx={{ mb: responsive.spacing.xl }}
          >
            Demonstrating responsive design patterns and mobile-first approach
          </Typography>
        </motion.div>

        {/* Device Information */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: responsive.animation.duration, delay: 0.1 }}
        >
          <Card sx={{ 
            mb: responsive.spacing.lg,
            borderRadius: responsive.borderRadius.medium,
            boxShadow: responsive.shadows.card
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Device & Breakpoint Information
              </Typography>
              
              <Grid container spacing={responsive.spacing.md}>
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="primary">
                      {responsive.width}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Screen Width
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="secondary">
                      {getDeviceLabel()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Device Type
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="info.main">
                      {getBreakpointInfo()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Orientation
                    </Typography>
                  </Box>
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <Typography variant="h4" color="success.main">
                      {responsive.isMobile ? 'Mobile' : 'Desktop'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Layout Mode
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </motion.div>

        {/* Responsive Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: responsive.animation.duration, delay: 0.2 }}
        >
          <Card sx={{ 
            mb: responsive.spacing.lg,
            borderRadius: responsive.borderRadius.medium,
            boxShadow: responsive.shadows.card
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📑 Responsive Tabs & Navigation
              </Typography>
              
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                variant={responsive.navigation.tabs.variant}
                scrollButtons={responsive.navigation.tabs.scrollButtons}
                sx={{ 
                  mb: responsive.spacing.md,
                  minHeight: responsive.touch.tabs.minHeight
                }}
              >
                <Tab 
                  label="Overview" 
                  sx={{ 
                    minHeight: responsive.touch.tab.minHeight,
                    padding: responsive.touch.tab.padding
                  }}
                />
                <Tab 
                  label="Portfolio" 
                  sx={{ 
                    minHeight: responsive.touch.tab.minHeight,
                    padding: responsive.touch.tab.padding
                  }}
                />
                <Tab 
                  label="Analytics" 
                  sx={{ 
                    minHeight: responsive.touch.tab.minHeight,
                    padding: responsive.touch.tab.padding
                  }}
                />
                <Tab 
                  label="Settings" 
                  sx={{ 
                    minHeight: responsive.touch.tab.minHeight,
                    padding: responsive.touch.tab.padding
                  }}
                />
              </Tabs>
              
              <Box sx={{ minHeight: 200 }}>
                {activeTab === 0 && (
                  <Typography variant="body1">
                    Overview content with responsive typography and spacing.
                  </Typography>
                )}
                {activeTab === 1 && (
                  <Typography variant="body1">
                    Portfolio content optimized for {getDeviceLabel().toLowerCase()} devices.
                  </Typography>
                )}
                {activeTab === 2 && (
                  <Typography variant="body1">
                    Analytics dashboard with responsive charts and data visualization.
                  </Typography>
                )}
                {activeTab === 3 && (
                  <Typography variant="body1">
                    Settings panel with touch-friendly controls and responsive layout.
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </motion.div>

        {/* Responsive Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: responsive.animation.duration, delay: 0.3 }}
        >
          <Card sx={{ 
            mb: responsive.spacing.lg,
            borderRadius: responsive.borderRadius.medium,
            boxShadow: responsive.shadows.card
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🎯 Responsive Grid Layout
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: responsive.spacing.md }}>
                Current grid: {responsive.layout.grid.columns} column(s) with {responsive.layout.grid.spacing} spacing
              </Typography>
              
              <Grid container spacing={responsive.layout.grid.spacing}>
                {sampleData.map((item, index) => (
                  <Grid 
                    item 
                    xs={12} 
                    sm={6} 
                    md={3} 
                    key={item.id}
                    sx={{ 
                      animationDelay: `${index * responsive.animation.stagger}s`
                    }}
                  >
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ 
                        duration: responsive.animation.duration,
                        delay: index * responsive.animation.stagger
                      }}
                    >
                      <Card 
                        sx={{ 
                          height: '100%',
                          borderRadius: responsive.borderRadius.medium,
                          boxShadow: responsive.shadows.card
                        }}
                      >
                        <CardContent sx={{ 
                          p: responsive.layout.card.padding,
                          textAlign: 'center'
                        }}>
                          <Typography 
                            variant={responsive.getTypographyVariant('body2', 'body1')} 
                            color="text.secondary"
                            sx={{ mb: responsive.spacing.sm }}
                          >
                            {item.name}
                          </Typography>
                          <Typography 
                            variant={responsive.getTypographyVariant('h6', 'h5')} 
                            sx={{ mb: responsive.spacing.sm }}
                          >
                            {item.value}
                          </Typography>
                          <Chip
                            label={item.change}
                            size="small"
                            color={item.change.includes('+') ? 'success' : 'error'}
                            sx={{ 
                              height: responsive.touch.chip.height,
                              padding: responsive.touch.chip.padding
                            }}
                          />
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </motion.div>

        {/* Responsive Forms */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: responsive.animation.duration, delay: 0.4 }}
        >
          <Card sx={{ 
            mb: responsive.spacing.lg,
            borderRadius: responsive.borderRadius.medium,
            boxShadow: responsive.shadows.card
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📝 Responsive Forms & Inputs
              </Typography>
              
              <Grid container spacing={responsive.spacing.md}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth={responsive.form.textField.fullWidth}
                    label="Full Name"
                    size={responsive.form.textField.size}
                    margin={responsive.form.textField.margin}
                    sx={{ 
                      '& .MuiInputBase-root': {
                        minHeight: responsive.touch.input.minHeight,
                        padding: responsive.touch.input.padding
                      }
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth={responsive.form.textField.fullWidth}
                    label="Email"
                    type="email"
                    size={responsive.form.textField.size}
                    margin={responsive.form.textField.margin}
                    sx={{ 
                      '& .MuiInputBase-root': {
                        minHeight: responsive.touch.input.minHeight,
                        padding: responsive.touch.input.padding
                      }
                    }}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: responsive.spacing.sm, flexWrap: 'wrap' }}>
                    <Button
                      variant={responsive.form.button.variant}
                      size={responsive.form.button.size}
                      fullWidth={responsive.form.button.fullWidth}
                      sx={{ 
                        minHeight: responsive.touch.button.minHeight,
                        padding: responsive.touch.button.padding
                      }}
                    >
                      Submit
                    </Button>
                    
                    <Button
                      variant="outlined"
                      size={responsive.form.button.size}
                      fullWidth={responsive.form.button.fullWidth}
                      onClick={() => setDialogOpen(true)}
                      sx={{ 
                        minHeight: responsive.touch.button.minHeight,
                        padding: responsive.touch.button.padding
                      }}
                    >
                      Open Dialog
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </motion.div>

        {/* Responsive Chips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: responsive.animation.duration, delay: 0.5 }}
        >
          <Card sx={{ 
            mb: responsive.spacing.lg,
            borderRadius: responsive.borderRadius.medium,
            boxShadow: responsive.shadows.card
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🏷️ Responsive Chips & Filters
              </Typography>
              
              <Box sx={{ display: 'flex', gap: responsive.spacing.sm, flexWrap: 'wrap' }}>
                {chipOptions.map((chip) => (
                  <Chip
                    key={chip}
                    label={chip.toUpperCase()}
                    onClick={() => handleChipClick(chip)}
                    color={selectedChip === chip ? 'primary' : 'default'}
                    variant={selectedChip === chip ? 'filled' : 'outlined'}
                    size="small"
                    sx={{ 
                      height: responsive.touch.chip.height,
                      padding: responsive.touch.chip.padding
                    }}
                  />
                ))}
              </Box>
              
              <Typography variant="body2" color="text.secondary" sx={{ mt: responsive.spacing.md }}>
                Selected: {selectedChip.toUpperCase()}
              </Typography>
            </CardContent>
          </Card>
        </motion.div>

        {/* Responsive Dialog */}
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          fullScreen={responsive.dialog.fullScreen}
          maxWidth={responsive.dialog.maxWidth}
          fullWidth={responsive.dialog.fullWidth}
          sx={{
            '& .MuiDialog-paper': {
              margin: responsive.dialog.margin,
              width: responsive.dialog.fullWidth ? 'calc(100% - 32px)' : 'auto',
            },
          }}
        >
          <DialogTitle>
            Responsive Dialog
            <IconButton
              onClick={() => setDialogOpen(false)}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Typography variant="body1">
              This dialog adapts to different screen sizes:
              {responsive.isMobile ? ' Full screen on mobile' : ' Standard size on desktop'}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Touch Gesture Testing */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: responsive.animation.duration, delay: 0.5 }}
        >
          <Card sx={{ 
            borderRadius: responsive.borderRadius.medium,
            boxShadow: responsive.shadows.card,
            mb: 2
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                👆 Touch Gesture Testing
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Test Touch Interactions
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<TouchApp />}
                      onClick={() => trackTouchGesture('tap')}
                    >
                      Tap
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Swipe />}
                      onClick={() => trackTouchGesture('swipe')}
                    >
                      Swipe
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Pinch />}
                      onClick={() => trackTouchGesture('pinch')}
                    >
                      Pinch
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<RotateLeft />}
                      onClick={() => trackTouchGesture('rotate')}
                    >
                      Rotate
                    </Button>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary">
                    Click the buttons above to simulate touch gestures and track them below.
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" gutterBottom>
                    Recent Gestures ({touchGestures.length})
                  </Typography>
                  
                  <Box sx={{ maxHeight: 120, overflow: 'auto' }}>
                    {touchGestures.length > 0 ? (
                      touchGestures.map((gesture, index) => (
                        <Paper key={index} variant="outlined" sx={{ p: 1, mb: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2">
                              {gesture.type}
                            </Typography>
                            <Chip
                              label={gesture.device}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(gesture.timestamp).toLocaleTimeString()}
                          </Typography>
                        </Paper>
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No gestures recorded yet. Try the buttons on the left!
                      </Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: responsive.animation.duration, delay: 0.6 }}
        >
          <Card sx={{ 
            borderRadius: responsive.borderRadius.medium,
            boxShadow: responsive.shadows.card
          }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                ⚡ Performance & Responsiveness
              </Typography>
              
              <Grid container spacing={responsive.spacing.md}>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" gutterBottom>
                    Animation Duration: {responsive.animation.duration}s
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={responsive.animation.duration * 100} 
                    sx={{ mb: responsive.spacing.sm }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" gutterBottom>
                    Touch-Friendly Height: {responsive.touch.button.minHeight}px
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={(responsive.touch.button.minHeight / 48) * 100} 
                    sx={{ mb: responsive.spacing.sm }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" gutterBottom>
                    Render Time: {performanceMetrics.renderTime?.toFixed(2) || '0'}ms
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={Math.min((performanceMetrics.renderTime || 0) / 16, 100)} 
                    sx={{ mb: responsive.spacing.sm }}
                    color={performanceMetrics.renderTime > 16 ? 'warning' : 'success'}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="body2" gutterBottom>
                    Paint Time: {performanceMetrics.paintTime?.toFixed(2) || '0'}ms
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={Math.min((performanceMetrics.paintTime || 0) / 16, 100)} 
                    sx={{ mb: responsive.spacing.sm }}
                    color={performanceMetrics.paintTime > 16 ? 'warning' : 'success'}
                  />
                </Grid>
              </Grid>
              
              <Alert severity="info" sx={{ mt: responsive.spacing.md }}>
                <Typography variant="body2">
                  <strong>Tip:</strong> This component automatically adapts to your device size. 
                  Try resizing your browser window to see the responsive behavior in action!
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </motion.div>
      </Container>
    </Box>
  );
}

export default MobileResponsiveDemo;
