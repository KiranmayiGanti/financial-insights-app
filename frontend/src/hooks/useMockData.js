import { useState, useEffect } from 'react';

// Temporary replacement for SWR while we resolve package issues
export const useMockData = (key, fetcher, options = {}) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const result = await fetcher(key);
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
  }, [key, fetcher]);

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
