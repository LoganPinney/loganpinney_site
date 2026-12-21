export type Experiment = {
  id: string
  title: string
  description: string
  image: { src: string; fit?: 'contain' }
  tags: readonly string[]
  action: { href: string; label: string; external?: boolean }
  details: { label: string; copy: string }
}

export const experiments: readonly Experiment[] = [
  {
    id: 'skycat',
    title: 'The Cat Who Borrowed the Sky',
    description: 'In The House Beyond the Stars, Nib borrows seven stars to build a bridge. To find his way home, he has to give them back. Explore a little cartographer’s den, aim a brass telescope and choose which window to light in this playable watercolour storybook.',
    image: { src: '/images/experiments/skycat.webp' },
    tags: ['Blender', 'JavaScript', 'Codex'],
    action: { href: '/games/skycat/', label: 'Play in Browser' },
    details: {
      label: 'Controls',
      copy: 'Move or line up a tracing with A/D or the arrow keys. Press E to interact. Hold E at a wheel and release to pause. Escape goes back, M toggles sound and R restarts. Touch controls are built in.',
    },
  },
  {
    // Matches the existing homepage link to /work#stealth.
    id: 'stealth',
    title: 'Director’s Cut: Bone To Be Wild',
    description: 'A living T-Rex skeleton escapes a Hollywood movie set in this comedic stealth adventure. Created as a solo developer for the 2026 Epic AI MegaJam.',
    image: { src: '/images/experiments/bone-to-be-wild-widescreen.webp' },
    tags: ['Unreal Engine 5', 'Blender', 'Codex'],
    action: { href: 'https://hollowswoodsman.itch.io/bonetobewild', label: 'Download on itch.io', external: true },
    details: {
      label: 'About the game',
      copy: 'Freeze when the spotlight catches you. I built three levels around that one mechanic. The Windows download is hosted on itch.io.',
    },
  },
]
