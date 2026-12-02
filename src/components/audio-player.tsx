"use client"

import { memo, useRef, useState } from "react"
import pauseButton from "../../public/images/pause-button.webp"
import playButton from "../../public/images/play-button.webp"
import Image from "next/image"

/**
 * The painted play and pause buttons share one canvas with the ball in the
 * same place, so switching between them doesn't make the button jump.
 */
export const PlayPauseButton = memo(
  ({
    isPlaying,
    smallButton,
    pauseAudio,
    playAudio,
    label,
  }: {
    smallButton: boolean
    isPlaying: boolean
    pauseAudio: () => void
    playAudio: () => void
    /** Shown next to the button and clickable like it. */
    label?: string
  }) => {
    return (
      <button
        type="button"
        onClick={isPlaying ? pauseAudio : playAudio}
        className="flex items-center gap-2 rounded-full text-base focus-visible:ring-4 focus-visible:ring-gold/60 focus-visible:outline-hidden"
      >
        <Image
          src={isPlaying ? pauseButton : playButton}
          alt={isPlaying ? "Pause button" : "Play button"}
          width={smallButton ? 40 : 280}
          priority={!smallButton}
        />
        {label && <span className="pr-2">{label}</span>}
      </button>
    )
  },
)

const AudioPlayer = memo(
  ({
    onEnded,
    onPlaying,
    smallButton = false,
    label,
    autoPlay = false,
    hideButton = false,
    url,
  }: {
    autoPlay?: boolean
    onEnded?: () => void
    /** When the sound actually starts (autoplay can be held back). */
    onPlaying?: () => void
    label?: string
    smallButton?: boolean
    url: string
    hideButton?: boolean
  }) => {
    const audioRef = useRef<HTMLAudioElement>(null)
    // Set once the sound really plays: browsers may hold autoplay back, and
    // then the button has to offer "play".
    const [isPlaying, setIsPlaying] = useState(false)

    const playAudio = () => {
      audioRef.current?.play().catch(() => setIsPlaying(false))
    }

    const pauseAudio = () => {
      if (audioRef.current) {
        audioRef.current.pause()
        setIsPlaying(false)
      }
    }

    const handleEnded = () => {
      setIsPlaying(false)
      if (onEnded) {
        onEnded()
      }
    }

    return (
      <div className="flex items-center justify-center">
        <audio
          autoPlay={autoPlay}
          onEnded={handleEnded}
          onPlaying={() => {
            setIsPlaying(true)
            onPlaying?.()
          }}
          onPause={() => setIsPlaying(false)}
          src={url}
          ref={audioRef}
        />
        {!hideButton && (
          <PlayPauseButton
            smallButton={smallButton}
            isPlaying={isPlaying}
            pauseAudio={pauseAudio}
            playAudio={playAudio}
            label={label}
          />
        )}
      </div>
    )
  },
)

export default AudioPlayer
