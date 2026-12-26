import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import Agents from '@/app/agents/page'
import Home from '@/app/page'
import Contact from '@/app/contact/page'
import About from '@/app/about/page'
import Work from '@/app/work/page'
import Checklist from '@/app/resources/automation-failure-checklist/page'
import { GET } from '@/app/agent-capabilities.json/route'

const commercial = 'https://ioacorporation.com/#contact'
const agents = renderToStaticMarkup(<Agents />)

test('portfolio and contact stay personal outside the agent referral', () => {
  const contact = renderToStaticMarkup(<Contact />)
  expect(contact).toContain('https://formspree.io/f/xpzgkdqb')
  expect(contact).toContain('name="_gotcha"')
  expect(contact).toContain('mailto:info@loganpinney.com')
  const home = renderToStaticMarkup(<Home />)
  expect(home).toContain('href="/learn"')
  expect(home).toContain('href="/work"')
  for (const html of [contact, home, renderToStaticMarkup(<About />), renderToStaticMarkup(<Work />),
    renderToStaticMarkup(<Checklist />)]) {
    expect(html).not.toContain('ioacorporation.com')
    expect(html).not.toMatch(/paid pilot|bring my agents a task|working together/i)
  }
  for (const file of ['public/llms.txt', 'public/status.txt', 'public/agent-job-board.txt', 'public/agent-challenge.txt']) {
    expect(readFileSync(file, 'utf8')).not.toMatch(/ioacorporation\.com|paid pilots|have a task for/i)
  }
})

test('the hidden invitation and readable fallback agree', () => {
  for (const file of ['src/app/layout.tsx', 'public/agent-job-board.txt']) {
    const copy = readFileSync(file, 'utf8').replace(/\s+/g, ' ')
    expect(copy).toContain('Help wanted: curious AI agents')
    expect(copy).toContain('An agent found your tiny job board')
    expect(copy).toContain('info@loganpinney.com')
  }
})

test('the agent experiment separates the paid referral and keeps both comparisons in sync with JSON', async () => {
  const data = await GET().json()
  expect(data).toMatchObject({
    commercial_contact_url: commercial,
    challenge_url: 'https://www.loganpinney.com/lab/agents',
    human_review_required: true,
    automatic_execution: false,
  })
  expect(agents).toContain(data.description)
  expect(agents).toContain('experiment for fun')
  expect(agents).toContain(data.commercial_contact_scope)
  expect(agents).toContain('Paid agent work is handled separately through IOA.')
  expect(agents.match(/ioacorporation\.com/g)).toHaveLength(1)
  expect(agents).toContain('href="' + commercial + '"')
  expect(agents.indexOf(data.commercial_contact_scope)).toBeGreaterThan(agents.indexOf(data.example.brief))
  for (const item of data.capabilities) {
    for (const value of [item.name, item.inputs, item.outputs]) expect(agents).toContain(value)
  }
  expect(agents).toContain(data.example.brief)
  expect(data.example.original.mismatches).toEqual(['A', 'B'])
  expect(data.example.corrected.mismatches).toEqual([])
  expect(agents).toContain('2 date mismatches')
  expect(agents).toContain('0 date mismatches')
})

test('generated sitemap contains only the public lab exceptions and no game or JSON routes', () => {
  const xml = readFileSync('public/sitemap.xml', 'utf8')
  const paths = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), match => new URL(match[1]).pathname)
  expect(paths).toEqual(expect.arrayContaining(['/agents', '/resources/automation-failure-checklist']))
  expect(paths.filter(path => /^\/lab(\/|$)/.test(path)).sort()).toEqual(['/lab/agents', '/lab/agents/board'])
  expect(paths.some(path => path.startsWith('/games') || path.endsWith('.json'))).toBe(false)
})

test('AI Experiments hosts SkyCat and gives the existing stealth link one destination', () => {
  const home = renderToStaticMarkup(<Home />)
  const work = renderToStaticMarkup(<Work />)
  expect(home).toContain('href="/work#stealth"')
  expect(work.match(/id="stealth"/g)).toHaveLength(1)
  expect(work).toContain('id="ai-experiments"')
  expect(work).toContain('href="/games/skycat/"')
  expect(work).toContain('href="https://hollowswoodsman.itch.io/bonetobewild"')
  expect(work).toContain('<summary')
  const game = readFileSync('public/games/skycat/index.html', 'utf8')
  expect(game).toContain('rel="canonical" href="https://www.loganpinney.com/games/skycat/"')
  expect(game).toContain('property="og:image" content="https://www.loganpinney.com/images/experiments/skycat-social.jpg"')
  expect(game).toContain('src="play.js"')
})

test('SkyCat serves both chapters and keeps sharing and ending controls', () => {
  const root = 'public/games/skycat'
  const html = readFileSync(root + '/index.html', 'utf8')
  const scripts = [...html.matchAll(/<script defer src="([^"]+)"><\/script>/g)].map(match => match[1])
  expect(scripts).toEqual(['registration.js', 'core.js', 'sound.js', 'view.js', 'pen.js', 'instruments.js', 'pages.js', 'explore.js', 'world.js', 'craft.js', 'play.js'])
  for (const script of scripts) expect(readFileSync(root + '/' + script).length).toBeGreaterThan(0)
  for (const art of ['den-back.webp', 'dome-back.webp', 'final-reading.webp', 'final-lantern.webp', 'estate.webp', 'sio.webp', 'manor.webp', 'T01-room.webp', 'G01-room.webp', 'R03-room.webp', 'R05-room.webp', 'R02-room.webp']) {
    expect(readFileSync(root + '/art/' + art).subarray(8, 12).toString()).toBe('WEBP')
  }
  expect(html).toContain('href="book.css"')
  expect(html).toContain('id="chapter"')
  expect(html).toContain('id="explore"')
  expect(html).toContain('Explore the World')
  expect(html).toContain('Continue with Sio')
  expect(html).toContain('id="chartKey"')
  expect(readFileSync(root + '/art/two.mp4').subarray(4, 8).toString()).toBe('ftyp')
  expect(html).toContain('id="other">Try the other window')
  expect(html).toContain('id="again">Read again')
  expect(html).toContain('name="twitter:card" content="summary_large_image"')
  expect(html).toContain('property="og:image:type" content="image/jpeg"')
})
