import { projects } from '@/config/work'
import Link from 'next/link'
import type { Metadata } from 'next'
import { links, siteConfig } from '@/config/site.config'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const glowText = siteConfig.effects.glowText ? 'glow-text' : ''
const blinkCursor = siteConfig.effects.blinkingCursor

export default function HomePage() {
  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8">
      {/* HERO */}
      <section className="pt-20 pb-8 sm:pt-24 sm:pb-10">
        <Link href="/about" className="group inline-block">
          <h1 className="text-[clamp(2rem,10vw,3rem)] sm:text-6xl font-medium tracking-tight leading-[1.05] mb-4 text-white transition-colors duration-200 group-hover:text-[var(--accent-dim)]">
            {siteConfig.identity.name}
            {blinkCursor && (
              <span
                aria-hidden="true"
                className={`cursor-blink ${glowText} transition-colors duration-200 group-hover:text-[var(--accent-dim)]`}
                style={{ color: 'var(--accent)' }}
              >
                _
              </span>
            )}
          </h1>
        </Link>

        <p
          className={`font-mono text-base mb-3 ${glowText}`}
          style={{ color: 'var(--accent)' }}
        >
          {siteConfig.identity.title}
        </p>

        <p
          className="font-mono text-xs mb-8"
          style={{ color: 'var(--text-faint)' }}
        >
          {siteConfig.identity.location}
        </p>

        <p
          className="text-lg leading-relaxed max-w-2xl mb-10 whitespace-pre-line"
          style={{ color: '#ccc' }}
        >
          {siteConfig.identity.tagline}
        </p>

        <div className="flex flex-wrap gap-2 mb-8 md:mb-10">
          <Link
            href={links.work}
            className="btn-glow inline-flex items-center gap-2 font-mono text-sm font-medium px-5 py-2.5 rounded"
          >
            See what I’ve built
          </Link>
          <a
            href={links.project}
            className="btn-ghost inline-flex items-center gap-2 font-mono text-sm px-5 py-2.5 rounded"
          >
            Work with me at IOA ↗
          </a>
        </div>
      </section>

      <section className="border-t border-[var(--border)] py-10">
        <h2 className="mb-6 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Selected work</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {projects.filter(project => project.highlight).map(project => (
            <Link key={project.id} href={links.work + '#' + project.id}
              className={`group flex flex-col rounded-md border border-[var(--border-hover)] bg-[var(--bg-card)] p-5 transition hover:border-[var(--accent)] ${siteConfig.effects.cardHoverGlow ? 'hover:shadow-[0_0_12px_var(--accent-glow)]' : ''}`}>
              <h3 className="mb-3 text-lg font-medium">{project.title}</h3>
              <p className="mb-5 grow text-sm leading-6 text-[#bbb]">{project.highlight}</p>
              <span className="font-mono text-xs text-[var(--accent)] group-hover:underline">Read more →</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-10 border-t border-[var(--border)] pt-10 leading-7 sm:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl">An agent walks into a website.</h2>
          <p>I hid a tiny job board here. Can your agent find it and pitch me one useful idea?</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-[var(--accent)]">
            <Link href={links.challenge}>Take the challenge →</Link>
            <Link href={links.agents}>Bring my agents a task →</Link>
          </div>
        </section>
        <section>
          <h2 className="mb-3 text-xl">Working together</h2>
          <p>Veronica Fine and I run <a className="underline" href={links.company}>Integrated Operations Advisory Inc.</a> We build internal tools, connect systems and automate workflows.</p>
          <a className="mt-4 inline-block text-sm text-[var(--accent)]" href={links.project}>Discuss a project with IOA ↗</a>
        </section>
      </div>
    </div>
  )
}
