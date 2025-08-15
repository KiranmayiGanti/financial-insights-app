import React, { useState } from 'react';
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
  LinearProgress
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
  Desktop
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useResponsiveTheme } from '../hooks/useResponsiveTheme';

export function MobileResponsiveDemo() {
  const [activeTab, setActiveTab] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedChip, setSelectedChip] = useState('all');
  
  const responsive = useResponsiveTheme();
  
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleChipClick = (chip) => {
    setSelectedChip(chip);
  };

  const getDeviceIcon = () => {
    if (responsive.isMobile) return <Phone />;
    if (responsive.isTablet) return <Tablet />;
    if (responsive.isDesktop) return <Laptop />;
    return <Desktop />;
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
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" gutterBottom>
                    Animation Duration: {responsive.animation.duration}s
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={responsive.animation.duration * 100} 
                    sx={{ mb: responsive.spacing.sm }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" gutterBottom>
                    Touch-Friendly Height: {responsive.touch.button.minHeight}px
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={(responsive.touch.button.minHeight / 48) * 100} 
                    sx={{ mb: responsive.spacing.sm }}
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
