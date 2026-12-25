/**
 * site.config.ts
 * ──────────────────────────────────────────────────────────────
 * ONE PLACE TO TWEAK THE SITE.
 *
 * Change a color, toggle effects, update social links — all here.
 * Values are consumed by CSS variables in globals.css and by
 * components that need them directly.
 * ──────────────────────────────────────────────────────────────
 */

export const links = {
  origin: 'https://www.loganpinney.com',
  work: '/work',
  learn: '/learn',
  personal: '/contact',
  challenge: '/lab/agents',
  agents: '/agents',
  capabilities: '/agent-capabilities.json',
  company: 'https://ioacorporation.com/',
  project: 'https://ioacorporation.com/#contact',
} as const

export const siteConfig = {
  // ─── Identity ──────────────────────────────────────────────
  identity: {
    name: 'Logan Pinney',
    title: 'Software Engineer & Data Systems Architect',
    tagline: 'I build software for the people behind live events. I also make games in Unreal Engine and hide things in perfectly good websites.\n\nThis is where I share what I’ve built and what I’m trying next.',
    location: 'Calgary, Alberta',
    email: 'info@loganpinney.com',
    linkedin: 'https://www.linkedin.com/in/logan-pinney-6954a4195/',
  },

  // ─── Theme ─────────────────────────────────────────────────
  // Swap the accent once here — it flows everywhere.
  theme: {
    // Primary accent — used for links, buttons, labels, highlights
    accent: '#00E676',
    // Dimmed variant for hover/dim states (usually ~70-80% of accent)
    accentDim: '#00B85C',
    // Glow shadow color (usually accent at ~30-40% opacity)
    accentGlow: 'rgba(0, 230, 118, 0.22)',

    // Success color (used for "available" status)
    success: '#00FF00',

    // Backgrounds
    bg: '#0a0a0a',
    bgCard: '#0e0e0e',

    // Borders
    border: '#1a1a1a',
    borderHover: '#2a2a2a',

    // Text
    text: '#e8e8e8',
    textDim: '#888888',
    textFaint: '#888888',
  },

  // ─── Visual effects ───────────────────────────────────────
  effects: {
    scanlines: true, // CRT-style horizontal scanlines overlay
    glowText: true, // text-shadow glow on accent text
    glowButtons: true, // hover glow on primary buttons
    blinkingCursor: true, // blinking _ after your name
    cardHoverGlow: true, // cards get a glow halo on hover
  },

  // ─── Navigation ────────────────────────────────────────────
  nav: [
    { label: 'work', href: links.work },
    { label: 'learn', href: links.learn },
    { label: 'about', href: '/about' },
    { label: 'contact', href: links.personal },
  ],
} as const

export type SiteConfig = typeof siteConfig
