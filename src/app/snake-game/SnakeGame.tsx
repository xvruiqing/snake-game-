'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';

type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150; // ms
const MIN_SPEED = 50; // ms (fastest)

const SnakeGame = () => {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const directionRef = useRef(direction);
  const gameOverRef = useRef(gameOver);
  const isPausedRef = useRef(isPaused);

  // Initialize game
  const initGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    gameOverRef.current = false;
    setScore(0);
    setIsPaused(false);
    isPausedRef.current = false;
    setSpeed(INITIAL_SPEED);
    generateFood([{ x: 10, y: 10 }]);
  }, []);

  // Generate food at random position not occupied by snake
  const generateFood = useCallback((currentSnake: Position[]) => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    setFood(newFood);
  }, []);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Spacebar') {
        if (gameOver) {
          initGame();
        } else {
          setIsPaused(prev => !prev);
        }
        return;
      }

      if (isPausedRef.current || gameOverRef.current) return;

      switch (e.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
          if (directionRef.current !== 'DOWN') {
            setDirection('UP');
            directionRef.current = 'UP';
          }
          break;
        case 'arrowdown':
        case 's':
          if (directionRef.current !== 'UP') {
            setDirection('DOWN');
            directionRef.current = 'DOWN';
          }
          break;
        case 'arrowleft':
        case 'a':
          if (directionRef.current !== 'RIGHT') {
            setDirection('LEFT');
            directionRef.current = 'LEFT';
          }
          break;
        case 'arrowright':
        case 'd':
          if (directionRef.current !== 'LEFT') {
            setDirection('RIGHT');
            directionRef.current = 'RIGHT';
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [initGame]);

  // Game loop
  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(currentSnake => {
        const head = { ...currentSnake[0] };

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

        // Check for collisions with walls
        if (
          head.x < 0 || 
          head.x >= GRID_SIZE || 
          head.y < 0 || 
          head.y >= GRID_SIZE
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          return currentSnake;
        }

        // Check for collisions with self
        if (currentSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          return currentSnake;
        }

        const newSnake = [head, ...currentSnake];
        
        // Check if snake ate food
        if (head.x === food.x && head.y === food.y) {
          // Increase score
          setScore(prev => prev + 10);
          
          // Increase speed (up to a limit)
          if (speed > MIN_SPEED) {
            setSpeed(prev => Math.max(MIN_SPEED, prev - 2));
          }
          
          // Generate new food
          generateFood(newSnake);
        } else {
          // Remove tail if no food was eaten
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [isPaused, gameOver, food, generateFood, speed]);

  // Update ref values when state changes
  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Mobile controls
  const handleDirectionChange = (newDirection: Direction) => {
    if (
      (newDirection === 'UP' && direction !== 'DOWN') ||
      (newDirection === 'DOWN' && direction !== 'UP') ||
      (newDirection === 'LEFT' && direction !== 'RIGHT') ||
      (newDirection === 'RIGHT' && direction !== 'LEFT')
    ) {
      setDirection(newDirection);
      directionRef.current = newDirection;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 to-purple-900 text-white p-4">
      <div className="max-w-2xl w-full">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-blue-500">
            Snake Game
          </h1>
          <div className="flex items-center space-x-4">
            <div className="bg-gray-800 px-4 py-2 rounded-lg shadow-lg">
              <span className="text-gray-300">Score: </span>
              <span className="font-bold text-xl text-green-400">{score}</span>
            </div>
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                isPaused 
                  ? 'bg-green-500 hover:bg-green-600' 
                  : 'bg-yellow-500 hover:bg-yellow-600'
              }`}
            >
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              onClick={initGame}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold transition-all"
            >
              Restart
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="relative">
            {/* Game board */}
            <div 
              className="grid bg-gray-800 border-4 border-indigo-700 rounded-lg overflow-hidden shadow-2xl"
              style={{
                gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
                width: GRID_SIZE * CELL_SIZE,
                height: GRID_SIZE * CELL_SIZE,
              }}
            >
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
                const x = index % GRID_SIZE;
                const y = Math.floor(index / GRID_SIZE);
                
                const isSnake = snake.some(segment => segment.x === x && segment.y === y);
                const isHead = snake[0]?.x === x && snake[0]?.y === y;
                const isFood = food.x === x && food.y === y;

                let cellClass = 'flex items-center justify-center';

                if (isHead) {
                  cellClass += ' bg-green-400';
                } else if (isSnake) {
                  cellClass += ' bg-green-600';
                } else if (isFood) {
                  cellClass += ' bg-red-500 animate-pulse';
                } else {
                  // Create a subtle grid pattern
                  cellClass += (x + y) % 2 === 0 ? ' bg-gray-700' : ' bg-gray-800';
                }

                return <div key={index} className={cellClass}></div>;
              })}
            </div>

            {/* Game over overlay */}
            {gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center rounded-lg">
                <h2 className="text-3xl font-bold text-red-500 mb-4">Game Over!</h2>
                <p className="text-xl mb-2">Final Score: <span className="text-green-400">{score}</span></p>
                <button
                  onClick={initGame}
                  className="mt-4 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-full font-bold text-white hover:from-green-600 hover:to-blue-600 transition-all shadow-lg"
                >
                  Play Again
                </button>
              </div>
            )}

            {/* Pause overlay */}
            {!gameOver && isPaused && (
              <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center rounded-lg">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-yellow-400 mb-4">Paused</h2>
                  <p className="text-lg">Press Resume or Space to continue</p>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="md:hidden flex flex-col items-center">
            <div className="mb-4">
              <button
                onClick={() => handleDirectionChange('UP')}
                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-2xl mb-2 shadow-lg"
                aria-label="Move Up"
              >
                ↑
              </button>
            </div>
            <div className="flex">
              <button
                onClick={() => handleDirectionChange('LEFT')}
                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-2xl mr-2 shadow-lg"
                aria-label="Move Left"
              >
                ←
              </button>
              <button
                onClick={() => handleDirectionChange('RIGHT')}
                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-2xl ml-2 shadow-lg"
                aria-label="Move Right"
              >
                →
              </button>
            </div>
            <div className="mt-4">
              <button
                onClick={() => handleDirectionChange('DOWN')}
                className="w-16 h-16 bg-gray-700 hover:bg-gray-600 rounded-full flex items-center justify-center text-2xl mt-2 shadow-lg"
                aria-label="Move Down"
              >
                ↓
              </button>
            </div>
          </div>

          {/* Game instructions */}
          <div className="bg-gray-800 bg-opacity-70 p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold mb-4 text-blue-300">How to Play</h2>
            <ul className="space-y-2 text-gray-200">
              <li className="flex items-start">
                <span className="text-green-400 mr-2">•</span>
                <span>Use <span className="font-bold">Arrow Keys</span> or <span className="font-bold">WASD</span> to control the snake</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">•</span>
                <span>Eat the <span className="text-red-400 font-bold">red food</span> to grow and earn points</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">•</span>
                <span>Avoid hitting the walls or yourself</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">•</span>
                <span>Game speeds up as your score increases</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-400 mr-2">•</span>
                <span>Press <span className="font-bold">Space</span> to pause/resume</span>
              </li>
            </ul>
            
            <div className="mt-6">
              <h3 className="text-lg font-bold mb-2 text-blue-300">Current Controls:</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-gray-700 p-3 rounded-lg">
                  <span className="text-gray-300">Movement: </span>
                  <span className="font-bold text-green-400">WASD or Arrow Keys</span>
                </div>
                <div className="bg-gray-700 p-3 rounded-lg">
                  <span className="text-gray-300">Pause/Resume: </span>
                  <span className="font-bold text-yellow-400">Space</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Controls */}
        <div className="hidden md:block mt-6 bg-gray-800 bg-opacity-50 p-4 rounded-lg">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-blue-300 mb-2">Controls:</h3>
              <div className="flex space-x-4">
                <div className="flex items-center">
                  <div className="bg-gray-700 px-3 py-1 rounded mr-2">W</div>
                  <span>or</span>
                  <div className="bg-gray-700 px-3 py-1 rounded ml-2 mr-2">↑</div>
                  <span>Up</span>
                </div>
                <div className="flex items-center">
                  <div className="bg-gray-700 px-3 py-1 rounded mr-2">A</div>
                  <span>or</span>
                  <div className="bg-gray-700 px-3 py-1 rounded ml-2 mr-2">←</div>
                  <span>Left</span>
                </div>
                <div className="flex items-center">
                  <div className="bg-gray-700 px-3 py-1 rounded mr-2">S</div>
                  <span>or</span>
                  <div className="bg-gray-700 px-3 py-1 rounded ml-2 mr-2">↓</div>
                  <span>Down</span>
                </div>
                <div className="flex items-center">
                  <div className="bg-gray-700 px-3 py-1 rounded mr-2">D</div>
                  <span>or</span>
                  <div className="bg-gray-700 px-3 py-1 rounded ml-2 mr-2">→</div>
                  <span>Right</span>
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-center">
                <div className="bg-gray-700 px-3 py-1 rounded mr-2">Space</div>
                <span>Pause/Resume</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;