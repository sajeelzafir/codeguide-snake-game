'use client';

import SnakeGame from './SnakeGame';
import { useSession } from '@/lib/auth-client';
import { useState } from 'react';
import { toast } from 'sonner';

export default function SnakeGameClient() {
  const { data: session } = useSession();
  const [isSubmittingScore, setIsSubmittingScore] = useState(false);

  const handleScoreSubmit = async (score: number) => {
    if (!session) {
      toast.error('You must be signed in to submit scores');
      return;
    }

    setIsSubmittingScore(true);
    
    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ score }),
      });

      if (response.ok) {
        toast.success('Score submitted successfully!');
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to submit score');
      }
    } catch (error) {
      toast.error('Error submitting score');
    } finally {
      setIsSubmittingScore(false);
    }
  };

  return (
    <SnakeGame 
      onScoreSubmit={session ? handleScoreSubmit : undefined}
    />
  );
}