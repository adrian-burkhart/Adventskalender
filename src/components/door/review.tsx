"use client"

import clsx from "clsx"
import { memo, useRef, useState } from "react"
import { PlayPauseButton } from "@/components/audio-player"
import Button, { ButtonLink } from "@/components/button"
import type { DoorReview } from "@/lib/door-api"
import { normalizeOption } from "@/lib/doors"
import { SolutionPicture } from "./result"

/**
 * A door opened again, only to look at and listen to: an answered door
 * with the right answer and the player's own marked, or a door of a past
 * season, whose answer waits behind a button so everyone can guess along.
 */
const Review = memo(
  ({
    review,
    year,
    doorNumber,
  }: {
    review: DoorReview
    year: string
    doorNumber: number
  }) => {
    const [revealed, setRevealed] = useState(review.played)
    const right = normalizeOption(review.correctAnswer)
    const mine = review.selected ? normalizeOption(review.selected) : null
    const oldDoor = review.played && review.isCorrect === null

    return (
      <div className="flex w-full max-w-xl flex-col items-center gap-5 text-center">
        <p className="text-base text-candle/80">
          {review.played
            ? `Türchen ${doorNumber} · schon beantwortet`
            : `Türchen ${doorNumber} aus dem Jahr ${year}`}
        </p>
        <Listen
          audio={[
            ["Ansage", review.audio.intro],
            ...(revealed
              ? [["Auflösung", review.audio.outro] as [string, string | null]]
              : []),
          ]}
        />
        <h1 className="w-full card px-5 py-4 font-body text-xl font-semibold not-italic">
          {review.question}
        </h1>
        <ul className="flex w-full flex-col gap-2.5 text-left">
          {review.options.map((option) => {
            const key = normalizeOption(option)
            const isRight = revealed && key === right
            const isMine = key === mine
            return (
              <li
                key={option}
                className={clsx(
                  "flex min-h-[3rem] flex-col justify-center gap-0.5 rounded-2xl border-2 px-4 py-2 text-base",
                  isRight
                    ? "border-gold bg-gold/90 font-semibold text-pine-950"
                    : isMine
                      ? "border-berry-light/70 bg-berry/25"
                      : revealed
                        ? "border-gold/20 bg-black/25 text-candle/70"
                        : "border-gold/40 bg-black/30",
                )}
              >
                {/* Above the answer, so a long answer keeps the full width.
                    A right pick needs no label: the gold says it. */}
                {isRight !== isMine && (
                  <span className="text-sm">
                    {isRight ? "Richtige Antwort" : "Deine Antwort"}
                  </span>
                )}
                <span>{option}</span>
              </li>
            )
          })}
        </ul>
        {!revealed && (
          <Button onClick={() => setRevealed(true)}>Auflösung zeigen</Button>
        )}
        {review.played && (
          <p className="text-base">
            {oldDoor
              ? "Deine Antwort von damals ist nicht gespeichert."
              : mine === null
                ? "Du hattest keine Antwort gewählt."
                : review.points
                  ? `Dafür hast du ${review.points} Punkte bekommen.`
                  : "Dafür gab es leider keine Punkte."}
          </p>
        )}
        {revealed && <SolutionPicture image={review.image} />}
        <ButtonLink href="/" quiet={!revealed}>
          Zurück zum Kalender
        </ButtonLink>
      </div>
    )
  },
)

/**
 * The recordings of the door, each a play button with its label. They play
 * one after the other, starting on their own when the page opens (where the
 * browser allows it); a tap plays or pauses one. The question music is left
 * out: without the question running it is just background.
 */
function Listen({ audio }: { audio: [string, string | null][] }) {
  const tracks = audio.filter(
    (entry): entry is [string, string] => entry[1] !== null,
  )
  const audioRef = useRef<HTMLAudioElement>(null)
  const [current, setCurrent] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  if (tracks.length === 0) return null
  const index = Math.min(current, tracks.length - 1)

  const play = (i: number) => {
    const element = audioRef.current
    if (!element) return
    if (i !== index) {
      setCurrent(i)
      // Right here, in the tap, so phones allow it.
      element.src = tracks[i][1]
    }
    element.play().catch(() => setIsPlaying(false))
  }

  return (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
      <audio
        ref={audioRef}
        autoPlay
        src={tracks[index][1]}
        onPlaying={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          if (index + 1 < tracks.length) play(index + 1)
        }}
      />
      {tracks.map(([label], i) => (
        <PlayPauseButton
          key={label}
          smallButton
          label={label}
          isPlaying={isPlaying && i === index}
          playAudio={() => play(i)}
          pauseAudio={() => audioRef.current?.pause()}
        />
      ))}
    </div>
  )
}

export default Review
