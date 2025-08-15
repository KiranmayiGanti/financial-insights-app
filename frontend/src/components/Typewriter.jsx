import React, { useState, useEffect, useRef } from 'react';
import { Typography, Box } from '@mui/material';
import { motion } from 'framer-motion';

export function Typewriter({ 
  text, 
  speed = 30, 
  delay = 0, 
  onComplete,
  showCursor = true,
  cursorBlink = true,
  className = '',
  variant = 'body2'
}) {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!text) {
      setDisplayText('');
      setCurrentIndex(0);
      setIsTyping(false);
      setIsComplete(false);
      return;
    }

    // Reset state when text changes
    setDisplayText('');
    setCurrentIndex(0);
    setIsTyping(false);
    setIsComplete(false);

    // Start typing after delay
    const startDelay = setTimeout(() => {
      setIsTyping(true);
    }, delay);

    return () => {
      clearTimeout(startDelay);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [text, delay]);

  useEffect(() => {
    if (!isTyping || !text) return;

    if (currentIndex < text.length) {
      timeoutRef.current = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);
    } else {
      setIsTyping(false);
      setIsComplete(true);
      if (onComplete) {
        onComplete();
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [currentIndex, isTyping, text, speed, onComplete]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Cursor animation variants
  const cursorVariants = {
    blink: {
      opacity: [1, 0, 1],
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
      <Typography 
        variant={variant} 
        className={className}
        sx={{ 
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: 1.5
        }}
      >
        {displayText}
      </Typography>
      
      {/* Animated cursor */}
      {showCursor && isTyping && (
        <motion.span
          variants={cursorVariants}
          animate={cursorBlink ? "blink" : "visible"}
          style={{
            display: 'inline-block',
            width: '2px',
            height: '1.2em',
            backgroundColor: 'currentColor',
            marginLeft: '2px',
            verticalAlign: 'text-top'
          }}
        />
      )}
    </Box>
  );
}

// Enhanced Typewriter with more features
export function EnhancedTypewriter({ 
  text, 
  speed = 30, 
  delay = 0, 
  onComplete,
  showCursor = true,
  cursorBlink = true,
  className = '',
  variant = 'body2',
  pauseOnPunctuation = true,
  emphasisWords = [],
  onWordComplete
}) {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const timeoutRef = useRef(null);

  // Calculate dynamic speed based on punctuation and emphasis
  const getDynamicSpeed = (char, index) => {
    let baseSpeed = speed;
    
    // Pause on punctuation
    if (pauseOnPunctuation) {
      if (char === '.' || char === '!' || char === '?') {
        baseSpeed *= 3; // Longer pause for sentence endings
      } else if (char === ',' || char === ';' || char === ':') {
        baseSpeed *= 1.5; // Slight pause for commas
      }
    }
    
    // Check if current word is emphasized
    const currentWord = text.slice(0, index + 1).split(' ').pop();
    if (emphasisWords.some(word => currentWord?.toLowerCase().includes(word.toLowerCase()))) {
      baseSpeed *= 0.7; // Type emphasized words slightly faster
    }
    
    return baseSpeed;
  };

  useEffect(() => {
    if (!text) {
      setDisplayText('');
      setCurrentIndex(0);
      setIsTyping(false);
      setIsComplete(false);
      return;
    }

    // Reset state when text changes
    setDisplayText('');
    setCurrentIndex(0);
    setIsTyping(false);
    setIsComplete(false);

    // Start typing after delay
    const startDelay = setTimeout(() => {
      setIsTyping(true);
    }, delay);

    return () => {
      clearTimeout(startDelay);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [text, delay]);

  useEffect(() => {
    if (!isTyping || !text) return;

    if (currentIndex < text.length) {
      const currentChar = text[currentIndex];
      const dynamicSpeed = getDynamicSpeed(currentChar, currentIndex);
      
      timeoutRef.current = setTimeout(() => {
        setDisplayText(prev => prev + currentChar);
        setCurrentIndex(prev => prev + 1);
        
        // Check if word is complete
        if (currentChar === ' ' || currentIndex === text.length - 1) {
          const currentWord = text.slice(0, currentIndex + 1).split(' ').pop();
          if (onWordComplete && currentWord) {
            onWordComplete(currentWord.trim());
          }
        }
      }, dynamicSpeed);
    } else {
      setIsTyping(false);
      setIsComplete(true);
      if (onComplete) {
        onComplete();
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [currentIndex, isTyping, text, speed, onComplete, onWordComplete, emphasisWords, pauseOnPunctuation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Cursor animation variants
  const cursorVariants = {
    blink: {
      opacity: [1, 0, 1],
      transition: {
        duration: 1,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
      <Typography 
        variant={variant} 
        className={className}
        sx={{ 
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: 1.5
        }}
      >
        {displayText.split(' ').map((word, wordIndex) => {
          const isEmphasized = emphasisWords.some(emphasis => 
            word.toLowerCase().includes(emphasis.toLowerCase())
          );
          
          return (
            <span
              key={wordIndex}
              style={{
                fontWeight: isEmphasized ? 'bold' : 'normal',
                color: isEmphasized ? 'primary.main' : 'inherit'
              }}
            >
              {word}{wordIndex < displayText.split(' ').length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </Typography>
      
      {/* Animated cursor */}
      {showCursor && isTyping && (
        <motion.span
          variants={cursorVariants}
          animate={cursorBlink ? "blink" : "visible"}
          style={{
            display: 'inline-block',
            width: '2px',
            height: '1.2em',
            backgroundColor: 'currentColor',
            marginLeft: '2px',
            verticalAlign: 'text-top'
          }}
        />
      )}
    </Box>
  );
}

export default Typewriter;
