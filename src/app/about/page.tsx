import type { Metadata } from 'next'
import Link from 'next/link'
import { links, siteConfig } from '@/config/site.config'
import AnimatedPortrait from '@/components/AnimatedPortrait'

export const metadata: Metadata = {
  title: 'About',
  description:
    'From clinical care to live events, software and teaching Unreal Engine.',
  alternates: { canonical: '/about' },
}

const glow = siteConfig.effects.glowText ? 'glow-text' : ''

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-20">
      <header className="mb-12">
        <p
          className={`font-mono text-xs uppercase tracking-widest mb-4 ${glow}`}
          style={{ color: 'var(--accent)' }}
        >
          {'// about'}
        </p>

        <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-white">
          About
        </h1>
      </header>

      {/* Bio */}
      <section
        className="mb-20 max-w-4xl text-lg leading-relaxed"
        style={{ color: '#ccc' }}
      >
        <div className="hidden md:block float-right w-[260px] ml-12 mb-8">
          <AnimatedPortrait className="max-w-[260px]" />
        </div>

        <div className="md:hidden mb-10">
          <AnimatedPortrait className="max-w-[260px] mx-auto" />
        </div>

        <div className="space-y-5">
          <p>I’m Logan. I studied Computer Science at Queen’s University, specializing in biomedical computing. I also worked in respiratory therapy and clinical anesthesia.</p>
          <p>One habit I kept from clinical work is asking who owns the next step. If a sync fails halfway through an event, a red light tells you very little. I want the person on duty to know what went through, what needs checking and who can safely restart it.</p>
          <p>I’ve worked in real-time technical direction and taught Unreal Engine as an Unreal Authorized Instructor Gold. Teaching is a good test of a design. Try explaining it to someone who has to use it tomorrow.</p>
          <p>These days I handle systems architecture and technical delivery at <a className="underline" href={links.company}>IOA</a>. I also built this site with TypeScript, React and Next.js. Some of it is here purely for fun.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[var(--accent)]">
            <Link href={links.work}>See what I’ve built →</Link>
            <Link href={links.learn}>Learn Unreal Engine →</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
