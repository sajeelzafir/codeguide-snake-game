'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREASE = 5;

type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface SnakeGameProps {
  onScoreSubmit?: (score: number) => void;
}

export default function SnakeGame({ onScoreSubmit }: SnakeGameProps) {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [showGameOverDialog, setShowGameOverDialog] = useState(false);
  const [highScore, setHighScore] = useState(0);
  
  const gameLoopRef = useRef<NodeJS.Timeout>();
  const directionRef = useRef(direction);
  const lastUpdateRef = useRef<number>(0);

  // Load high score from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('snake-high-score');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, []);

  // Generate random food position
  const generateFood = useCallback((): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, [snake]);

  // Reset game
  const resetGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    setScore(0);
    setIsPlaying(false);
    setSpeed(INITIAL_SPEED);
    lastUpdateRef.current = 0;
    setShowGameOverDialog(false);
  }, []);

  // Handle game over
  const handleGameOver = useCallback(() => {
    setGameOver(true);
    setIsPlaying(false);
    setShowGameOverDialog(true);
    
    // Update high score
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake-high-score', score.toString());
    }
  }, [score, highScore]);

  // Handle keyboard input
  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!isPlaying && !gameOver && e.key === ' ') {
      setIsPlaying(true);
      return;
    }

    if (gameOver && e.key === ' ') {
      resetGame();
      return;
    }

    const newDirection = (() => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          return directionRef.current !== 'DOWN' ? 'UP' : directionRef.current;
        case 'ArrowDown':
        case 's':
        case 'S':
          return directionRef.current !== 'UP' ? 'DOWN' : directionRef.current;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          return directionRef.current !== 'RIGHT' ? 'LEFT' : directionRef.current;
        case 'ArrowRight':
        case 'd':
        case 'D':
          return directionRef.current !== 'LEFT' ? 'RIGHT' : directionRef.current;
        default:
          return directionRef.current;
      }
    })();

    if (newDirection !== directionRef.current) {
      setDirection(newDirection);
      directionRef.current = newDirection;
    }
  }, [isPlaying, gameOver, resetGame]);

  // Game loop
  const gameLoop = useCallback((timestamp: number) => {
    if (!isPlaying || gameOver) return;

    if (timestamp - lastUpdateRef.current < speed) {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    lastUpdateRef.current = timestamp;

    setSnake(currentSnake => {
      const newSnake = [...currentSnake];
      const head = { ...newSnake[0] };

      // Move head based on direction
      switch (directionRef.current) {
        case 'UP':
          head.y -= 1;
          break;
        case 'DOWN':
          head.y += 1;
          break;
        case 'LEFT':
          head.x -= 1;
          break;
        case 'RIGHT':
          head.x += 1;
          break;
      }

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        handleGameOver();
        return currentSnake;
      }

      // Check self collision
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        handleGameOver();
        return currentSnake;
      }

      newSnake.unshift(head);

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(prev => prev + 10);
        setFood(generateFood());
        setSpeed(prev => Math.max(50, prev - SPEED_INCREASE));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [isPlaying, gameOver, speed, food, generateFood, handleGameOver]);

  // Start game loop
  useEffect(() => {
    if (isPlaying && !gameOver) {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [isPlaying, gameOver, gameLoop]);

  // Keyboard event listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const handleScoreSubmit = () => {
    if (onScoreSubmit) {
      onScoreSubmit(score);
    }
    setShowGameOverDialog(false);
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="mb-4 text-center">
        <h1 className="text-3xl font-bold mb-2">Snake Game</h1>
        <div className="flex gap-4 justify-center mb-2">
          <div className="text-lg font-semibold">Score: {score}</div>
          <div className="text-lg font-semibold">High Score: {highScore}</div>
          <Badge variant="secondary">Speed: {Math.round((1000 / speed) * 10) / 10}x</Badge>
        </div>
      </div>

      <Card className="p-4">
        <div 
          className="relative border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800"
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE,
          }}
        >
          {/* Grid lines */}
          {Array.from({ length: GRID_SIZE + 1 }).map((_, i) => (
            <React.Fragment key={`grid-${i}`}>
              <div
                className="absolute border-gray-200 dark:border-gray-700"
                style={{
                  left: i * CELL_SIZE,
                  top: 0,
                  width: 1,
                  height: GRID_SIZE * CELL_SIZE,
                  borderLeftWidth: 1,
                }}
              />
              <div
                className="absolute border-gray-200 dark:border-gray-700"
                style={{
                  left: 0,
                  top: i * CELL_SIZE,
                  width: GRID_SIZE * CELL_SIZE,
                  height: 1,
                  borderTopWidth: 1,
                }}
              />
            </React.Fragment>
          ))}

          {/* Snake */}
          {snake.map((segment, index) => (
            <div
              key={index}
              className={`absolute ${index === 0 ? 'bg-green-600 dark:bg-green-400' : 'bg-green-500 dark:bg-green-600'} rounded-sm transition-all duration-100`}
              style={{
                left: segment.x * CELL_SIZE + 2,
                top: segment.y * CELL_SIZE + 2,
                width: CELL_SIZE - 4,
                height: CELL_SIZE - 4,
              }}
            />
          ))}

          {/* Food */}
          <div
            className="absolute bg-red-500 dark:bg-red-400 rounded-full animate-pulse"
            style={{
              left: food.x * CELL_SIZE + 2,
              top: food.y * CELL_SIZE + 2,
              width: CELL_SIZE - 4,
              height: CELL_SIZE - 4,
            }}
          />

          {/* Start Screen */}
          {!isPlaying && !gameOver && (
            <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center">
              <div className="text-center text-white p-6">
                <h2 className="text-2xl font-bold mb-4">Snake Game</h2>
                <div className="text-sm mb-4 space-y-1">
                  <p>Use arrow keys or WASD to control</p>
                  <p>Eat red food to grow and score</p>
                  <p>Avoid walls and yourself!</p>
                </div>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  Press SPACE to start
                </Badge>
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="mt-4 text-center">
        <div className="flex gap-2 mb-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsPlaying(!isPlaying)}
            disabled={gameOver}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={resetGame}
          >
            Reset
          </Button>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Use arrow keys or WASD to move • SPACE to start
        </p>
      </div>

      {/* Game Over Dialog */}
      <AlertDialog open={showGameOverDialog} onOpenChange={setShowGameOverDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Game Over!</AlertDialogTitle>
            <AlertDialogDescription>
              <div className="text-center space-y-2">
                <p className="text-lg">Final Score: <span className="font-bold text-primary">{score}</span></p>
                {score === highScore && score > 0 && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-semibold">
                    🎉 New High Score!
                  </p>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={resetGame}>Play Again</AlertDialogCancel>
            {onScoreSubmit && score > 0 && (
              <AlertDialogAction onClick={handleScoreSubmit}>
                Submit Score
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}