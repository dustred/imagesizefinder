'use client';

import React, { useState, useEffect } from 'react';
import { FaArrowUp } from 'react-icons/fa';
import handleScrollToTop from '@/src/utils/handleScrollToTop';  

const BackToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);

    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      onClick={handleScrollToTop}
      className="fixed right-4 bottom-4 z-30 text-white bg-blue-600 hover:bg-blue-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 hover:scale-105 p-2.5 rounded-full shadow-lg transition-all duration-300 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center opacity-90 hover:opacity-100"
      aria-label="Back to top"
    >
      <FaArrowUp size={14} className="sm:text-base" />
    </button>
  );
};

export default BackToTop; 