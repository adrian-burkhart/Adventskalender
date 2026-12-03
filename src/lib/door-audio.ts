"use client"

import { useCallback, useEffect, useRef, useState } from "react"

/**
 * One audio element for a whole door: the intro, the question music, the
 * jingle and the outro all play on it. Safari only plays sound that a tap
 * started, but an element that once played from a tap may play again later
 * on its own. So "Bereit" starts the question music right in its tap, and
 * the jingle and outro after the answer follow without another one.
 */
export function useDoorAudio(): () => HTMLAudioElement {
  const ref = useRef<HTMLAudioElement | null>(null)
  const getAudio = useCallback(() => {
    if (!ref.current) ref.current = new Audio()
    return ref.current
  }, [])
  // Leaving the door ends its sound.
  useEffect(() => () => ref.current?.pause(), [])
  return getAudio
}

function isOn(audio: HTMLAudioElement, url: string) {
  return audio.src === new URL(url, window.location.href).href
}

/**
 * One recording on the door's audio element, for a play/pause button. With
 * autoPlay it starts when it comes up (where the browser allows it; else the
 * button offers "play"). It stops when its step goes away.
 */
export function useTrack(
  getAudio: () => HTMLAudioElement,
  url: string | null,
  {
    autoPlay = false,
    onPlaying,
    onEnded,
    onError,
  }: {
    autoPlay?: boolean
    onPlaying?: () => void
    onEnded?: () => void
    /** The recording can't load. */
    onError?: () => void
  } = {},
) {
  const [isPlaying, setIsPlaying] = useState(false)
  const callbacks = useRef({ onPlaying, onEnded, onError })
  useEffect(() => {
    callbacks.current = { onPlaying, onEnded, onError }
  })

  useEffect(() => {
    if (!url) return
    const audio = getAudio()
    const sync = () => setIsPlaying(isOn(audio, url) && !audio.paused)
    const playing = () => {
      sync()
      if (isOn(audio, url)) callbacks.current.onPlaying?.()
    }
    const ended = () => {
      if (!isOn(audio, url)) return
      setIsPlaying(false)
      callbacks.current.onEnded?.()
    }
    const failed = () => {
      if (!isOn(audio, url)) return
      setIsPlaying(false)
      callbacks.current.onError?.()
    }
    audio.addEventListener("playing", playing)
    audio.addEventListener("pause", sync)
    audio.addEventListener("ended", ended)
    audio.addEventListener("error", failed)

    if (!isOn(audio, url)) {
      audio.src = url
      if (autoPlay) audio.play().catch(() => setIsPlaying(false))
    } else if (!audio.paused) {
      // Already started, e.g. by the "Bereit" tap.
      playing()
    } else if (autoPlay) {
      audio.play().catch(() => setIsPlaying(false))
    }

    return () => {
      audio.removeEventListener("playing", playing)
      audio.removeEventListener("pause", sync)
      audio.removeEventListener("ended", ended)
      audio.removeEventListener("error", failed)
      if (isOn(audio, url)) audio.pause()
    }
  }, [getAudio, url, autoPlay])

  const play = useCallback(() => {
    if (!url) return
    const audio = getAudio()
    if (!isOn(audio, url)) audio.src = url
    audio.play().catch(() => setIsPlaying(false))
  }, [getAudio, url])

  const pause = useCallback(() => getAudio().pause(), [getAudio])

  return { isPlaying, play, pause }
}
