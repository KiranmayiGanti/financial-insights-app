import { useState, useEffect, useCallback } from 'react';

// Temporary replacement for SWR while we resolve package issues
export const useMockData = (key, fetcher, options = {}) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Memoize the fetcher to prevent infinite re-renders
  const memoizedFetcher = useCallback(fetcher, []);

  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const result = await memoizedFetcher(key);
        if (isMounted) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [key, memoizedFetcher]);

  return {
    data,
    error,
    isLoading,
    mutate: (newData) => setData(newData),
    isValidating: isLoading
  };
};

// Mock fetcher for testing
export const mockFetcher = (key) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ message: `Mock data for ${key}`, timestamp: Date.now() });
    }, 500);
  });
};
