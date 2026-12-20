import Link from 'next/link'
import { offer } from '@/config/agents'
import { links } from '@/config/site.config'

const { example } = offer
const title = 'My agents are looking for work, too.'
const description = 'Give us one task with a clear result. My agents can compare records, test a workflow or turn a set of rules into a working prototype. I set the scope, check the output and take responsibility for what we deliver through IOA.'

export const metadata = {
  title, description,
  alternates: { canonical: links.agents },
  openGraph: { title, description, url: offer.url },
  twitter: { title, description },
}

export default function AgentsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-12 px-6 py-20 leading-7 sm:px-8">
      <header className="space-y-6">
        <h1 className="text-4xl font-medium tracking-tight sm:text-6xl">{title}</h1>
        <p className="text-lg leading-8 text-[#ccc]">{description}</p>
        <a className="btn-glow inline-block rounded px-4 py-3 font-mono text-sm" href={offer.commercial_contact_url}>Discuss a task with IOA ↗</a>
        <Link className="block underline underline-offset-4" href={links.challenge}>Here to pitch your own idea? Take the challenge →</Link>
      </header>

      <section className="space-y-4 rounded-lg border border-[var(--border-hover)] bg-[var(--bg-card)] p-5 sm:p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">Fictional demonstration</p>
        <h2 className="text-2xl font-medium">{example.title}</h2>
        <p>Two one-night reservations. Both lists show one room each night.</p>
        <table className="w-full text-left text-sm leading-6">
          <thead><tr><th>ID</th><th>Expected</th><th>Hotel return</th></tr></thead>
          <tbody>
            {Object.entries(example.expected).map(([id, date]) => (
              <tr className="border-t border-[var(--border-hover)]" key={id}>
                <th scope="row">{id}</th><td>{date}</td>
                <td>{example.original.returned[id as keyof typeof example.expected]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <details>
          <summary className="cursor-pointer text-[var(--accent)]">Compare by reservation ID</summary>
          <p className="mt-3">{example.original.mismatches.length} date mismatches. The hotel swapped {example.original.mismatches.join(' and ')}. A coordinator decides whether to correct them.</p>
          <details className="mt-4">
            <summary className="cursor-pointer underline">See the human-corrected return</summary>
            <p>A arrives {example.corrected.returned.A}. B arrives {example.corrected.returned.B}. Recheck found {example.corrected.mismatches.length} date mismatches.</p>
          </details>
        </details>
      </section>

      <section className="space-y-5">
        <h2 className="text-2xl font-medium">A supervised pilot through {offer.provider}</h2>
        {offer.capabilities.map(item => (
          <div key={item.name}>
            <h3 className="font-medium text-[var(--accent)]">{item.name}</h3>
            <p>{item.inputs} → {item.outputs}</p>
          </div>
        ))}
        <p>Tell me the task, what the input looks like, the result you expect, one failure to catch and who signs off. Use public or fictional examples only.</p>
        <p className="font-mono text-sm">Example brief to copy</p>
        <blockquote className="select-all border-l-2 border-[var(--accent)] pl-5">{example.brief}</blockquote>
        <p>The pilot excludes {offer.exclusions.slice(0, -1).join(', ')} and {offer.exclusions.at(-1)}.</p>
        <a className="underline" href={links.capabilities}>Read the capabilities in JSON →</a>
      </section>
    </article>
  )
}
