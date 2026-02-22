import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, RotateCcw, Pause, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 }; // Moving up
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // Check if food is on snake
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (!isOnSnake) break;
  }
  return newFood;
};

export default function App() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(true);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  
  const directionRef = useRef(direction);
  
  // Update ref when direction changes to prevent rapid double-turns killing the snake
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setIsPaused(false);
    setScore(0);
  };

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (gameOver) return;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (directionRef.current.y !== 1) setDirection({ x: 0, y: -1 });
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (directionRef.current.y !== -1) setDirection({ x: 0, y: 1 });
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (directionRef.current.x !== 1) setDirection({ x: -1, y: 0 });
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (directionRef.current.x !== -1) setDirection({ x: 1, y: 0 });
        break;
      case ' ':
        setIsPaused(p => !p);
        break;
    }
  }, [gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, INITIAL_SPEED);
    return () => clearInterval(intervalId);
  }, [isPaused, gameOver, food, highScore]);

  // Handle initial food generation
  useEffect(() => {
    setFood(generateFood(INITIAL_SNAKE));
  }, []);

  const handleDirectionClick = (newDir: Point) => {
    if (gameOver || isPaused) return;
    // Prevent 180 degree turns
    if (newDir.x !== 0 && directionRef.current.x === -newDir.x) return;
    if (newDir.y !== 0 && directionRef.current.y === -newDir.y) return;
    setDirection(newDir);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-4 font-mono">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="flex justify-between items-end border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-emerald-400 tracking-tight">SNAKE</h1>
            <p className="text-zinc-500 text-sm">Classic Arcade</p>
          </div>
          <div className="text-right">
            <div className="text-zinc-400 text-sm">SCORE <span className="text-white text-xl ml-2">{score}</span></div>
            <div className="text-zinc-500 text-xs">BEST <span className="text-zinc-300 ml-2">{highScore}</span></div>
          </div>
        </div>

        {/* Game Board */}
        <div className="relative aspect-square bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden shadow-2xl">
          {/* Grid lines (optional, subtle) */}
          <div 
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(to right, #3f3f46 1px, transparent 1px), linear-gradient(to bottom, #3f3f46 1px, transparent 1px)',
              backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
            }}
          />

          {/* Food */}
          <div
            className="absolute bg-rose-500 rounded-full shadow-[0_0_10px_rgba(244,63,94,0.6)]"
            style={{
              width: `${100 / GRID_SIZE}%`,
              height: `${100 / GRID_SIZE}%`,
              left: `${(food.x / GRID_SIZE) * 100}%`,
              top: `${(food.y / GRID_SIZE) * 100}%`,
              transform: 'scale(0.8)'
            }}
          />

          {/* Snake */}
          {snake.map((segment, index) => {
            const isHead = index === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${index}`}
                className={`absolute rounded-sm ${isHead ? 'bg-emerald-400 z-10' : 'bg-emerald-600/80'}`}
                style={{
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  left: `${(segment.x / GRID_SIZE) * 100}%`,
                  top: `${(segment.y / GRID_SIZE) * 100}%`,
                  transform: isHead ? 'scale(0.95)' : 'scale(0.85)',
                  transition: 'all 0.1s linear'
                }}
              >
                {isHead && (
                  <div className="relative w-full h-full">
                    {/* Eyes */}
                    <div className={`absolute w-1.5 h-1.5 bg-zinc-900 rounded-full ${direction.x === 1 ? 'right-1 top-1' : direction.x === -1 ? 'left-1 top-1' : direction.y === 1 ? 'bottom-1 right-1' : 'top-1 right-1'}`} />
                    <div className={`absolute w-1.5 h-1.5 bg-zinc-900 rounded-full ${direction.x === 1 ? 'right-1 bottom-1' : direction.x === -1 ? 'left-1 bottom-1' : direction.y === 1 ? 'bottom-1 left-1' : 'top-1 left-1'}`} />
                  </div>
                )}
              </div>
            );
          })}

          {/* Overlays */}
          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm z-20">
              <h2 className="text-4xl font-bold text-rose-500 mb-2">GAME OVER</h2>
              <p className="text-zinc-300 mb-6">Final Score: {score}</p>
              <button
                onClick={resetGame}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-6 py-3 rounded-full font-bold transition-colors"
              >
                <RotateCcw size={20} />
                PLAY AGAIN
              </button>
            </div>
          )}

          {!gameOver && isPaused && snake.length === 1 && score === 0 && (
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-sm z-20">
              <button
                onClick={() => setIsPaused(false)}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-8 py-4 rounded-full font-bold transition-colors text-lg shadow-[0_0_20px_rgba(16,185,129,0.4)]"
              >
                <Play size={24} fill="currentColor" />
                START GAME
              </button>
              <p className="text-zinc-400 mt-6 text-sm flex items-center gap-2">
                Use <span className="bg-zinc-800 px-2 py-1 rounded text-zinc-200">WASD</span> or <span className="bg-zinc-800 px-2 py-1 rounded text-zinc-200">Arrows</span> to move
              </p>
            </div>
          )}
          
          {!gameOver && isPaused && (snake.length > 1 || score > 0) && (
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-sm z-20">
              <h2 className="text-2xl font-bold text-white mb-6 tracking-widest">PAUSED</h2>
              <button
                onClick={() => setIsPaused(false)}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 px-6 py-3 rounded-full font-bold transition-colors"
              >
                <Play size={20} fill="currentColor" />
                RESUME
              </button>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setIsPaused(p => !p)}
            disabled={gameOver || (isPaused && snake.length === 1 && score === 0)}
            className="p-3 rounded-full bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPaused ? <Play size={24} /> : <Pause size={24} />}
          </button>

          {/* Mobile D-Pad */}
          <div className="grid grid-cols-3 gap-2 sm:hidden">
            <div />
            <button 
              onClick={() => handleDirectionClick({ x: 0, y: -1 })}
              className="p-4 bg-zinc-800 rounded-xl active:bg-zinc-700 flex items-center justify-center"
            >
              <ChevronUp size={24} />
            </button>
            <div />
            <button 
              onClick={() => handleDirectionClick({ x: -1, y: 0 })}
              className="p-4 bg-zinc-800 rounded-xl active:bg-zinc-700 flex items-center justify-center"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={() => handleDirectionClick({ x: 0, y: 1 })}
              className="p-4 bg-zinc-800 rounded-xl active:bg-zinc-700 flex items-center justify-center"
            >
              <ChevronDown size={24} />
            </button>
            <button 
              onClick={() => handleDirectionClick({ x: 1, y: 0 })}
              className="p-4 bg-zinc-800 rounded-xl active:bg-zinc-700 flex items-center justify-center"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
