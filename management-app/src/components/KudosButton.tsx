import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface KudosButtonProps {
  text?: string;
  borderRadius?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  primaryColor?: string;
  secondaryColor?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const KudosButton = ({
  text = 'Send Kudos',
  borderRadius = 'full',
  primaryColor = 'purple',
  secondaryColor = 'pink',
  size = 'md',
}: KudosButtonProps) => {
  const [isExploding, setIsExploding] = useState(false);

  const particles = Array.from({ length: 24 });
  const sparkles = Array.from({ length: 12 });

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const radiusClasses = {
    sm: 'rounded',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  };

  const colorClasses = {
    purple: 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500',
    blue: 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500',
    green: 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500',
    red: 'bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500',
    pink: 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500',
  };

  const handleClick = () => {
    setIsExploding(true);
    setTimeout(() => setIsExploding(false), 1000);
  };

  const getRandomColor = () => {
    const colors = ['#FF1493', '#FFD700', '#FF4500', '#00FF00', '#FF1493', '#4169E1'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <motion.button
      onClick={handleClick}
      className={`relative ${sizeClasses[size]} font-bold text-white ${radiusClasses[borderRadius]} ${colorClasses[primaryColor as keyof typeof colorClasses]} shadow-lg transform transition-all duration-200 hover:scale-105 focus:outline-none overflow-hidden`}
      whileTap={{ scale: 0.95 }}
    >
      {/* Button Content */}
      <span className="relative z-10 flex items-center gap-2">
        {text} 
        <span className="text-xl">✨</span>
      </span>

      {/* Fireworks Effects */}
      <AnimatePresence>
        {isExploding && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            {/* Main Firework Particles */}
            {particles.map((_, index) => {
              const angle = (index * 360) / particles.length;
              const radius = 120;
              
              return (
                <motion.div
                  key={`particle-${index}`}
                  initial={{
                    scale: 0,
                    x: 0,
                    y: 0,
                    opacity: 1,
                  }}
                  animate={{
                    scale: [1, 0],
                    x: [0, Math.cos(angle * (Math.PI / 180)) * radius],
                    y: [0, Math.sin(angle * (Math.PI / 180)) * radius],
                    opacity: [1, 0],
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{
                    duration: 0.8 + Math.random() * 0.2,
                    ease: "easeOut",
                  }}
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${getRandomColor()} 0%, transparent 80%)`,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              );
            })}

            {/* Sparkle Effects */}
            {sparkles.map((_, index) => {
              const angle = (index * 360) / sparkles.length;
              const radius = 80;
              
              return (
                <motion.div
                  key={`sparkle-${index}`}
                  initial={{
                    scale: 0,
                    x: 0,
                    y: 0,
                    opacity: 1,
                  }}
                  animate={{
                    scale: [0, 1, 0],
                    x: [0, Math.cos(angle * (Math.PI / 180)) * radius],
                    y: [0, Math.sin(angle * (Math.PI / 180)) * radius],
                    opacity: [1, 0],
                  }}
                  transition={{
                    duration: 0.6,
                    ease: "easeOut",
                  }}
                  className="absolute text-xl"
                  style={{
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  ✨
                </motion.div>
              );
            })}

            {/* Central Burst Effect */}
            <motion.div
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 1.5, opacity: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute w-12 h-12 -translate-x-1/2 -translate-y-1/2"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)',
              }}
            />
          </div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};
