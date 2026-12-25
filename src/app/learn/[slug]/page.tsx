import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { type Lesson, lessonPath, lessons, timeLabel, videoUrl } from '@/config/lessons'
import { links } from '@/config/site.config'
import LessonFacts from '../LessonFacts'
import LessonPlayer from './LessonPlayer'
import { FileDetails, StudentResources } from './Resources'

type PageProps = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return lessons.map(({ slug }) => ({ slug }))
}

async function getLesson({ params }: PageProps) {
  const { slug } = await params
  const lesson = lessons.find(item => item.slug === slug)
  if (!lesson) notFound()
  return lesson
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const lesson = await getLesson(props)
  const { title, description, thumbnail, published, updated } = lesson
  const url = lessonPath(lesson)
  const images = [{ url: thumbnail.src, alt: thumbnail.alt }]
  return {
    title,
    description,
    keywords: [lesson.engine, ...lesson.categories],
    alternates: { canonical: url },
    openGraph: { type: 'article', title, description, images, url, publishedTime: published, modifiedTime: updated },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

const heading = 'mb-5 text-2xl font-medium tracking-tight text-white'
const section = 'border-b border-[var(--border-hover)] py-9 sm:py-12'
const split = 'grid grid-cols-1 gap-9 lg:grid-cols-[1.2fr_1fr] lg:gap-12'

function LessonHeader({ lesson }: { lesson: Lesson }) {
  return (
    <header className="pb-5 sm:pb-9">
      <div className="mb-4 flex items-center justify-between font-mono text-sm text-[var(--accent)] sm:mb-5">
        <Link href={links.learn} className="inline-flex items-center gap-2 hover:underline">
          <span aria-hidden="true">←</span> Learn
        </Link>
        {lesson.resources.length > 0 && <a href="#resources" className="hover:underline lg:hidden">Downloads ↓</a>}
      </div>
      <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[1fr_1.1fr] lg:gap-10">
        <div>
          <LessonFacts lesson={lesson} />
          <h1 className="mt-3 text-balance text-[clamp(1.8rem,7.8vw,2.75rem)] font-medium leading-[1.12] tracking-tight text-white lg:text-[2.4rem]">
            {lesson.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-6 text-[#ccc] sm:mt-4 sm:leading-relaxed">{lesson.description}</p>
        </div>
        <figure>
          <Image
            src={lesson.hero.src}
            alt={lesson.hero.alt}
            width={1920}
            height={1080}
            sizes="(min-width: 1024px) 482px, calc(100vw - 48px)"
            className="w-full rounded border border-[var(--border-hover)]"
            priority
          />
          {lesson.hero.caption && <figcaption className="mt-2 hidden text-xs leading-5 text-[#bbb] sm:block">{lesson.hero.caption}</figcaption>}
        </figure>
      </div>
    </header>
  )
}

function Tutorial({ lesson }: { lesson: Lesson }) {
  const { video } = lesson
  return (
    <div className={`${section} ${video ? split : ''}`}>
      {video && (
        <section aria-labelledby="video-title" id="video" className="min-w-0 scroll-mt-16">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className="text-2xl font-medium tracking-tight text-white" id="video-title">Video tutorial</h2>
            <a href={videoUrl(video.youtubeId)} className="text-sm text-[var(--accent)] hover:underline">Watch on YouTube ↗</a>
          </div>
          <LessonPlayer title={lesson.title} youtubeId={video.youtubeId} poster={lesson.thumbnail.src} />
        </section>
      )}
      <section aria-labelledby="objectives-title">
        <h2 id="objectives-title" className={heading}>What you’ll learn</h2>
        <ul className="space-y-3 pl-5 leading-6 text-[#ccc] marker:text-[var(--accent)] list-disc">
          {lesson.objectives.map(text => <li key={text} className="pl-1">{text}</li>)}
        </ul>
      </section>
    </div>
  )
}

function GettingStarted({ lesson }: { lesson: Lesson }) {
  return (
    <section aria-labelledby="start-title" id="getting-started" className={`${section} scroll-mt-16`}>
      <h2 id="start-title" className={heading}>Getting started</h2>
      <p className="mb-7 max-w-2xl leading-7 text-[#ccc]">{lesson.prerequisites}</p>
      <div className={lesson.controls?.length ? split : ''}>
        <ol className="space-y-6">
          {lesson.steps.map(([title, instructions], index) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden="true" className="pt-0.5 font-mono text-sm text-[var(--accent)]">{String(index + 1).padStart(2, '0')}</span>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="font-medium text-white">{title}</h3>
                <p className="mt-1 leading-7 text-[#bbb]">{instructions}</p>
              </div>
            </li>
          ))}
        </ol>
        {!!lesson.controls?.length && (
          <div className="min-w-0">
            <h3 className="mb-2 font-medium text-white">Controls</h3>
            <dl className="divide-y divide-[var(--border-hover)]">
              {lesson.controls.map(([key, action]) => (
                <div key={key} className="grid grid-cols-[34%_1fr] gap-3 py-3 text-sm">
                  <dt><kbd className="font-mono text-xs text-[var(--accent)]">{key}</kbd></dt>
                  <dd className="text-[#ccc]">{action}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      <details className="mt-6">
        <summary className="cursor-pointer py-2 font-mono text-sm text-[var(--accent)]">Required plugins and dependencies</summary>
        <p className="mt-2 max-w-3xl leading-7 text-[#bbb] [overflow-wrap:anywhere]">{lesson.dependencies}</p>
      </details>
    </section>
  )
}

function Chapters({ video }: Pick<Lesson, 'video'>) {
  if (!video?.chapters?.length) return null
  return (
    <section aria-labelledby="chapters-title" id="chapters" className={`${section} scroll-mt-16`}>
      <h2 id="chapters-title" className={heading}>Tutorial chapters</h2>
      <ol className="gap-x-12 lg:columns-2">
        {video.chapters.map(([seconds, title]) => (
          <li key={seconds} className="break-inside-avoid">
            <a href={videoUrl(video.youtubeId, seconds)} className="group flex items-baseline gap-4 py-2.5 text-sm leading-6 text-[#ccc]">
              <time className="shrink-0 font-mono text-sm text-[var(--accent)]" dateTime={`PT${seconds}S`}>{timeLabel(seconds)}</time>
              <span className="group-hover:underline group-hover:underline-offset-4">{title}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default async function LessonPage(props: PageProps) {
  const lesson = await getLesson(props)
  return (
    <article className="mx-auto max-w-5xl px-6 pt-14 sm:px-8 sm:pt-20">
      <LessonHeader lesson={lesson} />
      <StudentResources lesson={lesson} />
      <Tutorial lesson={lesson} />
      <GettingStarted lesson={lesson} />
      <Chapters video={lesson.video} />
      <section aria-labelledby="help-title" className={section}>
        <h2 id="help-title" className={heading}>Troubleshooting</h2>
        <div className="divide-y divide-[var(--border-hover)]">
          {lesson.troubleshooting.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="cursor-pointer py-4 text-white marker:text-[var(--accent)] hover:text-[var(--accent)] group-open:text-[var(--accent)]">{question}</summary>
              <p className="max-w-3xl pb-5 leading-7 text-[#bbb] [overflow-wrap:anywhere]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section aria-labelledby="release-title" className="max-w-3xl pt-9 sm:pt-12">
        <h2 id="release-title" className={heading}>Release information</h2>
        <div className="space-y-3 text-sm leading-6 text-[#bbb]">
          {lesson.releaseNotes.map(note => <p key={note}>{note}</p>)}
          <p>
            Redistribution or commercial use requires prior written consent under the{' '}
            <Link className="text-[var(--accent)] underline underline-offset-4" href="/legal/terms">site terms</Link>.
          </p>
        </div>
        <FileDetails resources={lesson.resources} />
        {lesson.resources.length > 0 && <a className="mt-8 inline-block font-mono text-sm text-[var(--accent)] hover:underline" href="#resources">Back to downloads ↑</a>}
      </section>
    </article>
  )
}
