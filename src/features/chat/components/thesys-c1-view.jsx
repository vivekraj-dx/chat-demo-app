import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';

// Get Thesys API URL from environment variable
// If not set, defaults to empty string (for basic rendering without API features)
const getThesysApiUrl = () => {
  return import.meta.env.VITE_THESYS_API_URL || "";
};

// Lazy load Thesys components to reduce initial bundle size
const ThesysComponents = lazy(async () => {
  const { C1Component, ThemeProvider } = await import('@thesysai/genui-sdk');
  const React = await import('react');
  
  const ThesysWrapper = ({ response, apiUrl, disableStreaming, onError, onLoad }) => {
    // Call onLoad when component mounts
    React.useEffect(() => {
      if (onLoad) {
        const timer = setTimeout(() => {
          onLoad();
        }, 100);
        return () => clearTimeout(timer);
      }
    }, [onLoad]);
    
    return (
      <ThemeProvider>
        <C1Component 
          c1Response={response}
          apiUrl={apiUrl}
          disableStreaming={disableStreaming}
          onError={onError}
        />
      </ThemeProvider>
    );
  };
  
  return { default: ThesysWrapper };
});

const ThesysC1View = ({ 
  response, 
  disableStreaming = false, 
  scrollToBottom = () => {}, 
  onError,
  projectId,
  hideChartOptions = false,
  artifactAutoOpen = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const previousResponseRef = useRef(response);
  const errorRef = useRef(false);
  const apiUrl = getThesysApiUrl();

  // Reset error state and animation only when response actually changes
  useEffect(() => {
    if (previousResponseRef.current !== response) {
      previousResponseRef.current = response;
      setHasError(false);
      setIsLoaded(false); // Reset animation state for new message
      errorRef.current = false;
    }
  }, [response]);

  // Memoize error handler
  const handleError = useCallback((error) => {
    if (errorRef.current) {
      return;
    }
    
    errorRef.current = true;
    setHasError(true);
    
    if (onError) {
      onError();
    }
  }, [onError]);

  if (hasError || errorRef.current) {
    return null;
  }

  // Handle scroll when Thesys component loads
  const handleThesysLoad = useCallback(() => {
    // Delay to ensure content is rendered
    setTimeout(() => {
      scrollToBottom();
    }, 200);
  }, [scrollToBottom]);

  const handleLoadComplete = useCallback(() => {
    setIsLoaded(true);
    handleThesysLoad();
  }, [handleThesysLoad]);

  return (
    <div className={`thesys-message-container ${isLoaded ? 'thesys-loaded' : ''}`}>
      <Suspense fallback={<div className="flex items-center justify-center p-4">Loading...</div>}>
        <ThesysComponents 
          response={response}
          apiUrl={apiUrl}
          disableStreaming={disableStreaming}
          onError={handleError}
          onLoad={handleLoadComplete}
        />
      </Suspense>
    </div>
  );
};

export default ThesysC1View;
