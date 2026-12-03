import React from 'react';
import { motion } from 'motion/react';

export const WrongSmileyAnimation: React.FC = () => {
  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center select-none">
      {/* Floating dizzy stars */}
      <motion.svg
        viewBox="0 0 24 24"
        className="w-5 h-5 text-yellow-300 absolute -top-1 left-1"
        animate={{ rotate: [0, 360], y: [0, -4, 0] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M12 2l2.4 5.6L20 9.2l-4.4 4.1 1.1 5.9L12 16.4l-4.7 2.8 1.1-5.9L4 9.2l5.6-1.6z"
        />
      </motion.svg>

      {/* Goofy wobbling smiley face */}
      <motion.svg
        viewBox="0 0 96 96"
        className="w-22 h-22"
        initial={{ scale: 0.4, rotate: -20 }}
        animate={{
          scale: [0.4, 1.15, 0.95, 1.04, 1],
          rotate: [-14, 12, -9, 7, -4, 0],
          y: [0, -6, 0, -3, 0],
        }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
        aria-hidden="true"
      >
        {/* Face circle */}
        <circle cx="48" cy="48" r="40" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
        <ellipse cx="48" cy="36" rx="28" ry="18" fill="#FEF08A" fillOpacity="0.45" />

        {/* Rosy cheeks */}
        <circle cx="24" cy="54" r="6" fill="#FB7185" fillOpacity="0.65" />
        <circle cx="72" cy="54" r="6" fill="#FB7185" fillOpacity="0.65" />

        {/* Goofy mismatched eyes */}
        <circle cx="33" cy="39" r="8.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="35" cy="41" r="3.5" fill="#0F172A" />
        <circle cx="63" cy="39" r="7" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="61" cy="37" r="3" fill="#0F172A" />

        {/* Silly wavy eyebrows */}
        <path d="M24 27 Q33 22 40 28" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M56 29 Q63 23 72 28" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* Wobbly mouth + silly tongue */}
        <path
          d="M31 60 Q40 54 48 61 Q56 68 66 59"
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <motion.path
          d="M47 61 C47 74 60 74 59 61 Z"
          fill="#FB7185"
          stroke="#0F172A"
          strokeWidth="2.5"
          animate={{ scaleY: [0.85, 1.18, 0.9, 1.1, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '53px 61px' }}
        />

        {/* Sweat drop */}
        <motion.path
          d="M78 21 C78 21 84 29 84 33 C84 36.5 81.3 39 78 39 C74.7 39 72 36.5 72 33 C72 29 78 21 78 21Z"
          fill="#38BDF8"
          stroke="#FFFFFF"
          strokeWidth="2"
          animate={{ y: [0, 5, 0], opacity: [0.9, 1, 0.85] }}
          transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.svg>
    </div>
  );
};

export const FunnySplashAnimation: React.FC = () => {
  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center select-none overflow-visible">
      {/* Flying water droplets */}
      <motion.div
        className="absolute top-1 left-2 w-3.5 h-3.5 rounded-full bg-cyan-200 border border-white"
        initial={{ y: 20, x: 10, scale: 0 }}
        animate={{ y: [-2, -12, 4], x: [-2, -10, -14], scale: [0.6, 1.2, 0.8], opacity: [1, 1, 0.4] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeOut' }}
      />
      <motion.div
        className="absolute top-1 right-2 w-3.5 h-3.5 rounded-full bg-sky-200 border border-white"
        initial={{ y: 20, x: -10, scale: 0 }}
        animate={{ y: [-2, -14, 4], x: [2, 10, 14], scale: [0.6, 1.2, 0.8], opacity: [1, 1, 0.4] }}
        transition={{ duration: 1.1, delay: 0.12, repeat: Infinity, ease: 'easeOut' }}
      />

      {/* Surprised cartoon ducky popping out of splash waves */}
      <svg viewBox="0 0 96 96" className="w-22 h-22" aria-hidden="true">
        {/* Back splash ring */}
        <motion.ellipse
          cx="48"
          cy="74"
          rx="36"
          ry="10"
          fill="#0EA5E9"
          stroke="#BAE6FD"
          strokeWidth="3"
          animate={{ rx: [32, 38, 34] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Jumping surprised duck / fish character */}
        <motion.g
          initial={{ y: 24, scale: 0.5 }}
          animate={{ y: [18, -8, 2, -4, 0], rotate: [-10, 8, -5, 4, 0], scale: [0.6, 1.12, 1] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transformOrigin: '48px 52px' }}
        >
          {/* Duck head */}
          <circle cx="48" cy="46" r="21" fill="#FACC15" stroke="#FFFFFF" strokeWidth="3" />
          {/* Little tuft on top */}
          <path d="M44 25 Q48 16 53 24" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Surprised wide eyes */}
          <circle cx="40" cy="42" r="5.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <circle cx="40" cy="42" r="2.2" fill="#0F172A" />
          <circle cx="56" cy="42" r="5.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <circle cx="56" cy="42" r="2.2" fill="#0F172A" />
          {/* Orange duck beak */}
          <ellipse cx="48" cy="53" rx="9" ry="5" fill="#FB923C" stroke="#FFFFFF" strokeWidth="2" />
        </motion.g>

        {/* Front splash waves */}
        <motion.path
          d="M12 72 Q26 58 38 70 Q48 60 58 70 Q70 58 84 72 Q68 84 48 84 Q28 84 12 72 Z"
          fill="#67E8F9"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
};

export const PartialHitAnimation: React.FC = () => {
  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center select-none">
      {/* Rotating radiant burst behind */}
      <motion.div
        className="absolute inset-1 rounded-full bg-gradient-to-tr from-orange-500/40 via-yellow-300/40 to-rose-500/40"
        animate={{ rotate: 360, scale: [0.9, 1.12, 0.9] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
      />

      <motion.svg
        viewBox="0 0 96 96"
        className="w-22 h-22 relative z-10"
        initial={{ scale: 0.3, rotate: -15 }}
        animate={{ scale: [0.3, 1.22, 0.96, 1.06, 1], rotate: [-12, 8, -4, 0] }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        aria-hidden="true"
      >
        {/* Outer comic boom starburst */}
        <path
          d="M48 6L57 25L78 16L69 37L90 46L70 56L79 78L57 69L48 90L38 69L17 78L26 56L6 46L26 37L17 16L38 25L48 6Z"
          fill="#FB7185"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Inner glowing flame star */}
        <motion.path
          d="M48 19L54 34L70 28L62 43L76 50L60 56L66 71L52 63L48 77L42 63L28 71L34 56L19 50L33 43L26 28L41 34L48 19Z"
          fill="#FACC15"
          animate={{ scale: [0.95, 1.1, 0.95] }}
          transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '48px 48px' }}
        />
        {/* Energetic lightning spark center */}
        <path
          d="M52 30L37 50H48L43 66L59 46H48L52 30Z"
          fill="#FFFFFF"
          stroke="#EA580C"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </motion.svg>
    </div>
  );
};

export const ShipSunkAnimation: React.FC = () => {
  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center select-none">
      {/* Celebratory rising stars */}
      <motion.svg
        viewBox="0 0 24 24"
        className="w-6 h-6 text-yellow-300 absolute -top-1 left-0"
        initial={{ scale: 0, y: 12 }}
        animate={{ scale: [0.7, 1.25, 0.85], y: [4, -6, 2], rotate: [0, 20, -10] }}
        transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M12 2l2.4 5.6L20 9.2l-4.4 4.1 1.1 5.9L12 16.4l-4.7 2.8 1.1-5.9L4 9.2l5.6-1.6z"
        />
      </motion.svg>

      <motion.svg
        viewBox="0 0 24 24"
        className="w-5 h-5 text-emerald-300 absolute -top-1 right-0"
        initial={{ scale: 0, y: 12 }}
        animate={{ scale: [0.8, 1.3, 0.8], y: [2, -8, 2], rotate: [0, -25, 15] }}
        transition={{ duration: 0.9, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M12 2l2.4 5.6L20 9.2l-4.4 4.1 1.1 5.9L12 16.4l-4.7 2.8 1.1-5.9L4 9.2l5.6-1.6z"
        />
      </motion.svg>

      {/* Tilted sinking ship with crown / firework glow */}
      <svg viewBox="0 0 96 96" className="w-22 h-22" aria-hidden="true">
        {/* Glow circle */}
        <circle cx="48" cy="48" r="38" fill="#F43F5E" fillOpacity="0.28" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="6 5" />

        {/* Sinking tilted cartoon ship */}
        <motion.g
          initial={{ rotate: 0, y: -6 }}
          animate={{ rotate: [0, -28, -22, -26], y: [-4, 10, 7, 10] }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          style={{ transformOrigin: '48px 56px' }}
        >
          {/* Smoke / celebration puff */}
          <rect x="43" y="20" width="10" height="16" rx="3" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M20 38H76L66 58H28L20 38Z" fill="#FB7185" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="38" cy="47" r="3" fill="#FEF08A" />
          <circle cx="49" cy="47" r="3" fill="#FEF08A" />
          <circle cx="60" cy="47" r="3" fill="#FEF08A" />
        </motion.g>

        {/* Big foaming ocean waves */}
        <motion.path
          d="M10 64 Q24 54 38 64 Q48 56 58 64 Q72 54 86 64 L82 78 Q48 86 14 78 Z"
          fill="#22D3EE"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          animate={{ x: [-2, 2, -2] }}
          transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  );
};
