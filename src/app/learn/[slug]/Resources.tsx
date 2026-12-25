import type { Lesson, LessonResource } from '@/config/lessons'

function Download({ resource }: { resource: LessonResource }) {
  const fileName = resource.href.split('/').at(-1)
  return (
    <a
      href={resource.href}
      download={fileName}
      className="btn-glow flex items-center justify-between gap-3 rounded px-4 py-3 sm:px-5 sm:py-4 motion-reduce:transition-none!"
    >
      <div>
        <span className="block font-medium leading-snug">{resource.label}</span>
        <span className="mt-1 block font-mono text-xs text-[#ccc] [text-shadow:none]">
          {resource.format} · {(resource.bytes / 1_000_000).toFixed(2)} MB · v{resource.version}
        </span>
      </div>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="shrink-0">
        <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
      </svg>
    </a>
  )
}

export function StudentResources({ lesson }: { lesson: Lesson }) {
  if (!lesson.resources.length) return null
  const updated = new Date(lesson.updated).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })

  return (
    <section id="resources" aria-labelledby="resources-title" className="scroll-mt-16 border-y border-[var(--border-hover)] py-5 sm:py-8">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="resources-title" className="text-xl font-medium tracking-tight text-white sm:text-2xl">Student resources</h2>
        <p className="text-xs text-[#bbb]">Updated <time dateTime={lesson.updated}>{updated}</time></p>
      </div>
      <ul className="grid gap-3 md:grid-cols-2 md:gap-6">
        {lesson.resources.map(resource => (
          <li key={resource.href}>
            <Download resource={resource} />
            <p className="mt-2 hidden text-sm text-[#bbb] md:block">{resource.description}</p>
          </li>
        ))}
      </ul>
      {lesson.resourceNote && (
        <p className="mt-4 text-sm leading-6 text-[#bbb]">
          {lesson.resourceNote}{' '}
          {!!lesson.video?.chapters?.length && <a className="text-[var(--accent)] underline underline-offset-4" href="#chapters">See updated chapters ↓</a>}
        </p>
      )}
    </section>
  )
}

export function FileDetails({ resources }: { resources: LessonResource[] }) {
  if (!resources.length) return null
  return (
    <details className="mt-5">
      <summary className="cursor-pointer py-2 font-mono text-sm text-[var(--accent)]">File versions and SHA-256 checksums</summary>
      <dl className="mt-3 space-y-5">
        {resources.map(resource => (
          <div key={resource.href}>
            <dt className="break-words text-[#ccc]">{resource.description} · {resource.format} v{resource.version} · {resource.bytes.toLocaleString('en-US')} bytes</dt>
            <dd className="mt-1"><code className="break-all text-xs text-[#bbb]">{resource.sha256}</code></dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
