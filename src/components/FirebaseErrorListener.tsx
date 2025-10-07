// src/components/FirebaseErrorListener.tsx
'use client';

import { useEffect, useState } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';

export function FirebaseErrorListener() {
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const handleError = (e: Error) => {
      // Throw the error so Next.js can catch it and display the overlay
      setError(e);
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  if (error) {
    // This will be caught by the Next.js error boundary
    throw error;
  }

  // This component does not render anything itself
  return null;
}
