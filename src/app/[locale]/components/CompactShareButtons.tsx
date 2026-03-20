'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  LinkedinShareButton,
  RedditShareButton,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
  LinkedinIcon,
  RedditIcon,
  PinterestShareButton,
  PinterestIcon,
  EmailShareButton,
  EmailIcon
} from 'next-share';
import { FaTimes, FaShareAlt } from 'react-icons/fa';

interface CompactShareButtonsProps {
  url: string;
  title: string;
}

const CompactShareButtons: React.FC<CompactShareButtonsProps> = ({ url: propUrl, title }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [url, setUrl] = useState(propUrl);
  const modalRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Get current page URL on client side
    if (typeof window !== 'undefined') {
      setUrl(window.location.href);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current && 
        !modalRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const toggleShare = () => {
    setIsOpen(!isOpen);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <>
      {/* Share button */}
      <button
        ref={buttonRef}
        onClick={toggleShare}
        className="fixed right-4 bottom-16 z-30 bg-blue-600 text-white hover:bg-blue-700 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700 hover:scale-105 p-2.5 rounded-full shadow-lg transition-all duration-300 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center opacity-90 hover:opacity-100"
        aria-label="Share"
      >
        <FaShareAlt size={12} className="sm:text-sm" />
      </button>

      {/* Compact modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3">
          <div 
            ref={modalRef}
            className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl w-full max-w-xs transform transition-all"
          >
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-blue-600 dark:text-primary-foreground">Share</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors p-1"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              {/* Social media share buttons */}
              <div className="flex justify-center gap-2 mb-4">
                <FacebookShareButton url={url} quote={title}>
                  <FacebookIcon size={32} round />
                </FacebookShareButton>
                <TwitterShareButton url={url} title={title}>
                  <TwitterIcon size={32} round />
                </TwitterShareButton>
                <WhatsappShareButton url={url} title={title}>
                  <WhatsappIcon size={32} round />
                </WhatsappShareButton>
                <LinkedinShareButton url={url}>
                  <LinkedinIcon size={32} round />
                </LinkedinShareButton>
                <RedditShareButton url={url} title={title}>
                  <RedditIcon size={32} round />
                </RedditShareButton>
                <PinterestShareButton url={url} media={url} description={title}>
                  <PinterestIcon size={32} round />
                </PinterestShareButton>
                <EmailShareButton url={url} title={title}>
                  <EmailIcon size={32} round />
                </EmailShareButton>
              </div>

              {/* Copy link area */}
              <div className="relative">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={url}
                    readOnly
                    className="flex-1 p-2 text-xs text-black dark:text-white border border-gray-200 dark:border-gray-600 rounded bg-gray-50 dark:bg-gray-700 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                  />
                  <button
                    onClick={handleCopy}
                    className={`px-3 py-2 text-xs font-medium text-white rounded transition-all duration-300 ${
                      copySuccess 
                        ? 'bg-blue-600 hover:bg-blue-700' 
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {copySuccess ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CompactShareButtons; 