"use client"

import { memo } from "react"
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
