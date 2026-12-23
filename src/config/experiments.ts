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
    description: 'Borrow seven stars to build a bridge in The House Beyond the Stars. Then choose Explore the World to meet Sio, mend a map, grow a seedling and light the Manor windows. I built this two-chapter watercolour game in Blender and JavaScript with Codex.',
    image: { src: '/images/experiments/skycat.webp' },
    tags: ['Blender', 'JavaScript', 'Codex'],
    action: { href: '/games/skycat/', label: 'Play in Browser' },
    details: {
      label: 'Controls',
      copy: 'Move with A/D or the arrow keys. Press E to interact or hold it at a wheel. Tab opens the map in Explore the World. Esc goes back, R restarts and M toggles sound. Touch controls are built in.',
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
