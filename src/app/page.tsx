import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 to-purple-900 text-white p-4">
      <div className="max-w-2xl w-full text-center">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-blue-500">
          Classic Snake Game
        </h1>
        <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-lg mx-auto">
          A modern, responsive implementation of the classic Snake game built with Next.js and React.
        </p>
        
        <div className="mb-10">
          <Link 
            href="/snake-game"
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-full font-bold text-xl hover:from-green-600 hover:to-blue-600 transition-all shadow-lg transform hover:scale-105"
          >
            Play Now
          </Link>
        </div>
        
        <div className="bg-gray-800 bg-opacity-50 p-6 rounded-xl max-w-md mx-auto">
          <h2 className="text-xl font-bold mb-4 text-blue-300">Features</h2>
          <ul className="space-y-2 text-gray-200 text-left">
            <li className="flex items-start">
              <span className="text-green-400 mr-2">✓</span>
              <span>Responsive design - works on mobile and desktop</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">✓</span>
              <span>WASD and Arrow key controls</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">✓</span>
              <span>Increasing difficulty as you progress</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-400 mr-2">✓</span>
              <span>Modern UI with Tailwind CSS styling</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
