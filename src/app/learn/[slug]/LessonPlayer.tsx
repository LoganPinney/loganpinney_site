'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { videoUrl } from '@/config/lessons'

type PlayerProps = { youtubeId: string; title: string; poster: string }

export default function LessonPlayer({ youtubeId, title, poster }: PlayerProps) {
  const [loaded, setLoaded] = useState(false)
  const player = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    if (loaded) player.current?.focus({ preventScroll: true })
  }, [loaded])

  // A plain link still opens the lesson with scripting disabled or a modified click.
  return (
    <div className="relative aspect-video min-h-[200px] w-full bg-black">
      {loaded ? (
        <iframe
          ref={player}
          className="absolute inset-0 h-full w-full"
          title={title}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <a
          href={videoUrl(youtubeId)}
          className="group absolute inset-0 flex items-end justify-center overflow-hidden rounded border border-[var(--border-hover)] pb-5 hover:border-[var(--accent)]"
          onClick={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
            event.preventDefault()
            setLoaded(true)
          }}
        >
          <Image src={poster} alt="" fill sizes="(min-width: 1024px) 502px, 90vw" className="object-cover" />
          <span className="relative inline-flex items-center gap-2 rounded border border-[var(--accent)] bg-[var(--bg)] px-4 py-2.5 font-mono text-sm text-[var(--accent)] group-hover:shadow-[0_0_12px_var(--accent-glow)]">
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M2 1l10 6-10 6z" /></svg>
            Load YouTube player
          </span>
        </a>
      )}
    </div>
  )
}
