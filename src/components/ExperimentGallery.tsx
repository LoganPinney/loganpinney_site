import Image from 'next/image'
import { experiments } from '@/config/experiments'

export function ExperimentGallery() {
  return (
    <section id="ai-experiments" aria-labelledby="ai-experiments-title" className="scroll-mt-8 border-t border-[var(--border-hover)] py-12">
      <header className="mb-7 max-w-xl">
        <h2 id="ai-experiments-title" className="text-3xl tracking-tight text-[var(--accent)]">AI Experiments</h2>
        <p className="mt-3 leading-7 text-[#bbb]">Original games and other things I’m making with AI in the workshop.</p>
      </header>
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        {experiments.map(experiment => (
          <article key={experiment.id} id={experiment.id} className="group scroll-mt-8 overflow-hidden rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] transition-colors hover:border-[var(--accent)] focus-within:border-[var(--accent)]">
            <div className="relative aspect-video overflow-hidden border-b border-[var(--border-hover)]">
              <Image
                src={experiment.image.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 468px, (min-width: 768px) 45vw, calc(100vw - 48px)"
                className={`${experiment.image.fit === 'contain' ? 'object-contain' : 'object-cover'} motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]`}
              />
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <h3 className="text-xl font-medium leading-tight sm:text-2xl">{experiment.title}</h3>
              <ul aria-label="Technologies" className="flex flex-wrap gap-2 font-mono text-xs">
                {experiment.tags.map(tag => (
                  <li key={tag} className="rounded border border-[var(--border-hover)] px-2 py-1 text-[var(--accent)]">{tag}</li>
                ))}
              </ul>
              <p className="text-sm leading-6 text-[#bbb] md:min-h-24">{experiment.description}</p>
              <a className="btn-glow inline-flex items-center gap-2 rounded px-4 py-2.5 font-mono text-sm" href={experiment.action.href}>
                {experiment.action.label}
                {experiment.action.external && (
                  <svg aria-hidden="true" className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 12 12 4M5 4h7v7" />
                  </svg>
                )}
              </a>
              <details className="border-t border-[var(--border-hover)] pt-3">
                <summary className="cursor-pointer font-mono text-sm text-[var(--accent)]">{experiment.details.label}</summary>
                <p className="mt-2 text-sm leading-6 text-[#bbb]">{experiment.details.copy}</p>
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
