import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import Learn, { metadata } from '@/app/learn/page'
import LessonPage, { generateMetadata, generateStaticParams } from '@/app/learn/[slug]/page'
import Work from '@/app/work/page'
import { lessons, lessonPath, timeLabel, videoUrl } from '@/config/lessons'
import { links, siteConfig } from '@/config/site.config'

const scanner = lessons.find(lesson => lesson.slug === 'scanner')!
const page = (slug: string) => ({ params: Promise.resolve({ slug }) })

test('Learn is discoverable, statically generated and included in the existing sitemap', async () => {
  const listing = renderToStaticMarkup(<Learn />)
  const work = renderToStaticMarkup(<Work />)
  const sitemap = readFileSync('public/sitemap.xml', 'utf8')
  expect(siteConfig.nav).toContainEqual({ label: 'learn', href: links.learn })
  expect(work).toContain('href="/learn/scanner"')
  expect(metadata.alternates?.canonical).toBe('/learn')
  expect(sitemap).toContain('<loc>' + links.origin + '/learn</loc>')
  expect(generateStaticParams()).toEqual(lessons.map(({ slug }) => ({ slug })))
  expect(new Set(lessons.map(item => item.slug)).size).toBe(lessons.length)
  for (const lesson of lessons) {
    expect(lesson.slug).toMatch(/^[a-z0-9-]+$/)
    expect(listing).toContain('href="' + lessonPath(lesson) + '"')
    expect(sitemap).toContain('<loc>' + links.origin + lessonPath(lesson) + '</loc>')
    const seo = await generateMetadata(page(lesson.slug))
    expect(seo.alternates?.canonical).toBe(lessonPath(lesson))
    expect(seo.openGraph?.url).toBe(lessonPath(lesson))
    expect(seo.twitter?.images).toBeDefined()
    for (const image of [lesson.thumbnail, lesson.hero]) {
      expect(image.alt).toBeTruthy()
      expect(readFileSync('public' + image.src).length).toBeGreaterThan(0)
    }
  }
  expect(sitemap).not.toContain('/downloads/')
  await expect(LessonPage(page('not-a-lesson'))).rejects.toThrow()
})

test('static releases match their exact sizes, SHA-256 values, file types and versioned download links', async () => {
  expect(scanner.resources.map(item => item.format)).toEqual(['PDF', 'ZIP'])
  for (const lesson of lessons) {
    const html = renderToStaticMarkup(await LessonPage(page(lesson.slug)))
    expect(html.match(/ download="/g) || []).toHaveLength(lesson.resources.length)
    for (const resource of lesson.resources) {
      expect(html).toContain('href="' + resource.href + '"')
      expect(html).toContain('download="' + resource.href.split('/').at(-1) + '"')
      expect(html).toContain(resource.sha256)
      expect(resource.sha256).toMatch(/^[a-f0-9]{64}$/)
      expect(resource.bytes).toBeGreaterThan(0)
      if (resource.href.startsWith('https://')) {
        expect(new URL(resource.href).origin).toBe('https://downloads.loganpinney.com')
        continue
      }
      expect(resource.href).toMatch(/^\/downloads\/[a-z0-9-]+\/v\d+(\.\d+)*\/[\w.-]+\.(pdf|zip)$/)
      expect(resource.href).toContain('/' + lesson.slug + '/v' + resource.version + '/')
      const file = readFileSync('public' + resource.href)
      expect(file.byteLength).toBe(resource.bytes)
      expect(createHash('sha256').update(file).digest('hex')).toBe(resource.sha256)
      expect(file.subarray(0, 4).toString()).toBe(resource.format === 'PDF' ? '%PDF' : 'PK\x03\x04')
    }
  }
  expect(readdirSync('public/downloads/scanner/v1.0.1').sort()).toEqual([
    'UE5-Scanner-Companion-v1.0.1.zip',
    'UE5-Scanner-Lesson-Notes-v1.0.1.pdf',
  ])
})

test('the Scanner guide and companion use the same corrected release', async () => {
  const html = renderToStaticMarkup(await LessonPage(page(scanner.slug)))
  expect(html).not.toMatch(/earlier cut|original cut|29:32|28:36/)
  expect(html).toContain('28:35')
  expect(html).toContain('30:18')
  expect(scanner.resources.map(file => file.version)).toEqual(['1.0.1', '1.0.1'])
  for (const file of scanner.resources) {
    expect(file.href.endsWith('-v' + file.version + '.' + file.format.toLowerCase())).toBe(true)
  }
})

test('the player is opt-in and the published video and all timed links work without scripts', async () => {
  const html = renderToStaticMarkup(await LessonPage(page(scanner.slug)))
  expect(html).not.toContain('<iframe')
  expect(html).not.toContain('youtube-nocookie.com')
  expect(html).not.toContain('i.ytimg.com')
  expect(html).toContain('href="https://www.youtube.com/watch?v=CQ2Xiua5dQc"')
  expect(html.indexOf('id="resources"')).toBeLessThan(html.indexOf('id="video"'))
  expect(html).toContain('31:09')
  expect(html).toContain('L07_Demo')
  expect(scanner.video?.chapters).toHaveLength(18)
  for (const { video, slug } of lessons) {
    if (!video) continue
    expect(video.youtubeId).toMatch(/^[\w-]{11}$/)
    const markup = renderToStaticMarkup(await LessonPage(page(slug)))
    let previous = -1
    for (const [seconds] of video.chapters ?? []) {
      expect(seconds).toBeGreaterThan(previous)
      expect(seconds).toBeLessThan(video.durationSeconds ?? Infinity)
      expect(markup).toContain(videoUrl(video.youtubeId, seconds).replace('&', '&amp;'))
      expect(markup).toContain(timeLabel(seconds))
      previous = seconds
    }
  }
})

test('a lesson without approved downloads or a video omits their sections and shortcuts', async () => {
  const draft = { ...scanner, slug: 'test-only', resources: [], resourceNote: undefined, video: undefined }
  lessons.push(draft)
  try {
    const html = renderToStaticMarkup(await LessonPage(page(draft.slug)))
    expect(html).not.toMatch(/youtube|download=|#resources|id="resources"|id="video"|id="chapters"/i)
    expect(html).toContain('Getting started')
  } finally {
    lessons.pop()
  }
})
