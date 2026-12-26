import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { lessonPath, lessons } from '@/config/lessons'
import { links } from '@/config/site.config'
import LessonFacts from './LessonFacts'

const title = 'Learn Unreal Engine'
const description = 'I break down game mechanics you can test with my notes and project files.'
const [featured, ...more] = lessons
const images = [{ url: featured.thumbnail.src, alt: featured.thumbnail.alt }]

export const metadata: Metadata = {
  title,
  description,
  keywords: ['Logan Pinney', 'Unreal Engine tutorials', 'Blueprints', 'Game development'],
  alternates: { canonical: links.learn },
  openGraph: { title, description, url: links.learn, type: 'website', images },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function LearnPage() {
  return (
    <article className="mx-auto max-w-5xl px-6 pt-16 sm:px-8 lg:pt-24">
      <header className="mb-7 sm:mb-8 lg:mb-12">
        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">{'// tutorials'}</p>
        <h1 className="text-[clamp(1.65rem,8.4vw,3rem)] font-medium leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-[#ccc] sm:text-lg">{description}</p>
      </header>

      <section aria-labelledby="featured-title" className="border-t border-[var(--border-hover)] pt-6 sm:pt-8">
        <h2 id="featured-title" className="mb-5 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Featured tutorial</h2>
        <div className="group relative grid grid-cols-1 items-center gap-5 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
          <Image
            src={featured.thumbnail.src}
            alt={featured.thumbnail.alt}
            width={1600}
            height={880}
            sizes="(min-width: 1024px) 512px, calc(100vw - 48px)"
            className="aspect-video w-full rounded-md border border-[var(--border-hover)] object-cover motion-safe:transition group-hover:border-[var(--accent)] group-hover:shadow-[0_0_12px_var(--accent-glow)]"
            priority
          />
          <div>
            <LessonFacts lesson={featured} />
            <h3 id="featured-heading" className="mt-3 text-balance text-[1.65rem] font-medium leading-[1.16] tracking-tight text-white sm:text-4xl lg:text-[2rem]">{featured.title}</h3>
            <p className="mt-3 leading-6 text-[#bbb] sm:leading-7">{featured.description}</p>
            <ul aria-label="Topics" className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[#bbb]">
              {featured.categories.map(category => <li key={category}>{category}</li>)}
            </ul>
            <Link href={lessonPath(featured)} aria-labelledby="featured-action featured-heading"
              className="btn-glow mt-5 inline-flex items-center gap-3 rounded px-5 py-3 font-mono text-sm after:absolute after:inset-0 motion-reduce:transition-none!">
              <span id="featured-action">View tutorial</span> <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section className="mt-14 border-t border-[var(--border-hover)] pt-8" aria-labelledby="more-title">
          <h2 id="more-title" className="mb-6 text-2xl font-medium">More tutorials</h2>
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {more.map(lesson => (
              <li key={lesson.slug}>
                <Link className="group block" href={lessonPath(lesson)}>
                  <Image src={lesson.thumbnail.src} alt={lesson.thumbnail.alt} width={640} height={360}
                    sizes="(min-width: 1024px) 304px, (min-width: 640px) 45vw, 90vw"
                    className="mb-4 aspect-video w-full rounded border border-[var(--border-hover)] object-cover group-hover:border-[var(--accent)]" />
                  <LessonFacts lesson={lesson} />
                  <h3 className="mt-2 text-xl leading-snug group-hover:text-[var(--accent)]">{lesson.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}
