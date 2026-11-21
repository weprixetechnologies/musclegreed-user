"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";

export default function CultureCard({
  type = "image", // "image" | "video"
  src,
  poster,
  title,
  hasSlash = false,
  cardX,
  cardOpacity,
  cardScale,
}) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef(null);

  const togglePlay = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <motion.div
      style={{
        x: cardX || 0,
        opacity: cardOpacity !== undefined ? cardOpacity : 1,
        scale: cardScale || 1,
      }}
      whileHover={{ scale: 1.03 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="relative flex-shrink-0 w-[56vw] min-w-[190px] max-w-[218px] sm:w-[246px] md:w-[268px] h-[255px] sm:h-[330px] md:h-[360px] rounded-[14px] overflow-hidden shadow-2xl border border-white/20 bg-black/60 group select-none"
    >
      {type === "video" ? (
        <div className="relative w-full h-full">
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />

          {/* Video Control Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

          {/* Interactive Play/Pause & Mute buttons */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-20">
            <button
              onClick={togglePlay}
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-black flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer"
              aria-label={isPlaying ? "Pause video" : "Play video"}
            >
              {isPlaying ? (
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 fill-current ml-0.5" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              onClick={toggleMute}
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer"
              aria-label={isMuted ? "Unmute video" : "Mute video"}
            >
              {isMuted ? (
                <svg className="w-4 h-4 stroke-current" fill="none" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                </svg>
              ) : (
                <svg className="w-4 h-4 stroke-current" fill="none" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full">
          <img
            src={src}
            alt={title || "Muscle Greed Culture"}
            draggable={false}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

          {/* Reference Diagonal White Slash Badge */}
          {hasSlash && (
            <div className="absolute top-4 right-4 z-20 pointer-events-none">
              <span className="text-white text-3xl font-black drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] select-none">
                /
              </span>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
