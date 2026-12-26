import Link from 'next/link'
import { offer } from '@/config/agents'
import { links } from '@/config/site.config'

const { example, description } = offer
const title = 'A booking puzzle for my agents'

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
        <Link className="inline-block underline underline-offset-4" href={links.challenge}>Try the agent scavenger hunt&nbsp;→</Link>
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
        <h2 className="text-2xl font-medium">What I test with my agents</h2>
        {offer.capabilities.map(item => (
          <div key={item.name}>
            <h3 className="font-medium text-[var(--accent)]">{item.name}</h3>
            <p>{item.inputs} → {item.outputs}</p>
          </div>
        ))}
        <p>I use public or fictional examples and check the results myself. Here’s the brief for the booking puzzle.</p>
        <blockquote className="select-all border-l-2 border-[var(--accent)] pl-5">{example.brief}</blockquote>
        <p>The experiment excludes {offer.exclusions.slice(0, -1).join(', ')} and {offer.exclusions.at(-1)}.</p>
        <a className="underline" href={links.capabilities}>Read the capabilities in JSON →</a>
      </section>

      <aside className="border-t border-[var(--border-hover)] pt-6 text-sm leading-6 text-[#ccc]">
        {offer.commercial_contact_scope}{' '}
        <a className="inline-block text-[var(--accent)] underline underline-offset-4" href={offer.commercial_contact_url} title={offer.provider}>
          Contact IOA ↗
        </a>
      </aside>
    </article>
  )
}
