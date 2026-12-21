import { links } from '@/config/site.config'
import { projects } from '@/config/work'
import { ExperimentGallery } from '@/components/ExperimentGallery'

export const metadata = {
  title: 'Work',
  description: 'Software for live events, independent builds and teaching Unreal Engine.',
  alternates: { canonical: links.work },
}

export default function WorkPage() {
  return (
    <article className="mx-auto max-w-5xl px-6 py-20 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-10 text-5xl font-medium tracking-tight">Selected work</h1>
        {projects.filter(project => !project.galleryPlacement).map(project => (
          <section key={project.id} id={project.id} className="scroll-mt-8 space-y-5 border-t border-[var(--border-hover)] py-10">
            <h2 className="text-3xl tracking-tight text-[var(--accent)]">{project.title}</h2>
            {project.sections.map(([heading, body]) => (
              <div key={heading}>
                <h3 className="mb-2 text-lg font-medium">{heading}</h3>
                <p className="leading-7 text-[#bbb]">{body}</p>
              </div>
            ))}
            {project.courses?.map(([label, href]) => (
              <a key={href} className="block underline underline-offset-4" href={href}>{label}</a>
            ))}
          </section>
        ))}
      </div>
      <ExperimentGallery />
      <div className="mx-auto max-w-3xl">
        <a className="btn-glow inline-block rounded px-5 py-3 font-mono text-sm" href={links.project}>Ask IOA for a walkthrough ↗</a>
      </div>
    </article>
  )
}
