import { links } from './site.config'

export type LessonResource = {
  label: string
  description: string
  format: 'PDF' | 'ZIP'
  href: `/downloads/${string}` | `https://downloads.loganpinney.com/${string}`
  bytes: number
  version: string
  sha256: string
}

type Artwork = { src: string; alt: string; caption?: string }

export type Lesson = {
  slug: string
  title: string
  description: string
  published: string
  updated: string
  engine: string
  difficulty: string
  categories: string[]
  hero: Artwork
  thumbnail: Artwork
  resources: LessonResource[]
  resourceNote?: string
  video?: {
    youtubeId: string
    durationSeconds?: number
    chapters?: [seconds: number, title: string][]
  }
  objectives: string[]
  prerequisites: string
  steps: [title: string, instructions: string][]
  controls?: [input: string, action: string][]
  dependencies: string
  troubleshooting: [question: string, answer: string][]
  releaseNotes: string[]
}

const scanner: Lesson = {
  slug: 'scanner',
  title: 'Turning a Pen Sketch Into a Working Sci-Fi Scanner in Unreal Engine 5.9',
  description: 'Build a scanner that remembers each camera and shows its name only while you scan.',
  published: '2026-12-25',
  updated: '2026-12-25',
  engine: 'Unreal Engine 5.9',
  difficulty: 'Advanced',
  categories: ['Blueprints', 'C++', 'Niagara', 'Materials'],
  hero: {
    src: '/images/learn/scanner-lab.png',
    alt: 'Five rays fan out from the handheld scanner. Camera A glows orange while a low wall blocks the beam to Camera B.',
    caption: 'L06_Recall · The wall blocks the lens, even when you can see over it.',
  },
  thumbnail: {
    src: '/images/learn/scanner-props.webp',
    alt: 'The handheld field reader and wall-mounted security camera from Scanner Lab.',
  },
  resources: [
    {
      label: 'Download lesson notes',
      description: 'Six-page field guide',
      format: 'PDF',
      href: '/downloads/scanner/v1.0.1/UE5-Scanner-Lesson-Notes-v1.0.1.pdf',
      bytes: 2165125,
      version: '1.0.1',
      sha256: '1670fd5358c498dedc5d6a1c54a38a6fb4bae1a633004e827db3e9a207967b34',
    },
    {
      label: 'Download companion project',
      description: 'Eight maps, C++ source, the guide and a Blueprint worksheet',
      format: 'ZIP',
      href: '/downloads/scanner/v1.0.1/UE5-Scanner-Companion-v1.0.1.zip',
      bytes: 3134984,
      version: '1.0.1',
      sha256: 'dc6d6e52e25582535e9bf93a41795797c2f7c64f9adf828db0f9d6542a9be83d',
    },
  ],
  resourceNote: 'The ZIP includes the notes. Select a timestamp in the PDF to open that part of the video.',
  video: {
    youtubeId: 'CQ2Xiua5dQc',
    durationSeconds: 1869,
    // Published chapters followed by the two additional cues from the final edit.
    chapters: [
      [0, 'What should the scanner remember?'],
      [115, 'From pen sketch to Blender prop'],
      [228, 'Building the scanner Actor and placing ScanOrigin'],
      [337, 'Keeping the scanner steady as Quinn moves'],
      [436, 'Testing a single line trace'],
      [540, 'Spreading the rays across a fan'],
      [645, 'Driving Niagara beams and contacts from trace results'],
      [749, 'Animating the sweep and testing the gaps'],
      [859, 'Defining the scan cone in world space'],
      [973, 'Revealing edges with depth and normals'],
      [1092, 'Why you can see the camera but the scanner can’t'],
      [1202, 'Choosing a target and locking the hold'],
      [1313, 'Cancelling a scan and completing it once'],
      [1425, 'Hiding the label without losing the discovery'],
      [1540, 'UMG labels, result cards and MetaSounds'],
      [1653, 'Testing the system with two cubes and a wall'],
      [1715, 'Scanner Lab · Repair the camera label'],
      [1818, 'The complete clinic test'],
    ],
  },
  objectives: [
    'Place ScanOrigin at the lens and turn a single line trace into a fan of rays.',
    'Drive Niagara beams from hit positions and use depth and normals to reveal edges inside the scan cone.',
    'Test visibility from the lens. Cancel an interrupted hold before a new target can inherit its progress.',
    'Show a name only when the camera is both revealed and known. Keep the discovery when the label disappears.',
  ],
  prerequisites: 'You’ll need to know how to create a Blueprint function and read a material graph. I tested the C++ project on Windows x64 with Unreal Engine 5.9.0.',
  steps: [
    ['Install the tools', 'Install UE 5.9 and Visual Studio 2022 with the Game development with C++ workload, MSVC and a Windows SDK. For the Blueprint exercise alone, use a fresh Third Person Blueprint project and the worksheet in the ZIP.'],
    ['Extract the whole ZIP', 'Download the companion project and extract it to a short, writable local path. Keep Config, Content and Source beside ScannerLab.uproject. Read START-HERE.md before changing a map.'],
    ['Build and press Play', 'Open ScannerLab.uproject and allow the module to build. When Content/Lab/Maps/L07_Demo opens, press Play and click inside the viewport. Look for two wall cameras.'],
    ['Test Camera A', 'Hold right mouse to scan. When A lights up orange, hold left mouse for 1.5 seconds. Release both buttons. The name should disappear, then return on the next scan with one discovery. Strafe right to reach B.'],
  ],
  controls: [
    ['W A S D', 'Walk or strafe'],
    ['Mouse or Q / E', 'Turn horizontally'],
    ['Right mouse', 'Hold to scan'],
    ['Left mouse', 'Hold to identify while scanning'],
    ['B', 'Toggle visible rays'],
    ['Tab', 'Recall a known camera’s card'],
    ['Left Shift', 'Sprint and interrupt the scan'],
    ['R', 'Reset position and discoveries'],
  ],
  dependencies: 'All required plugins ship with UE 5.9. The project enables Cascade and ACLPlugin, plus EngineAssetDefinitions, PropertyAccessNode, PropertyAccessEditor, ContentBrowserAssetDataSource, ContentBrowserClassDataSource and AnimationData in the editor.',
  troubleshooting: [
    ['Unreal asks me to convert the project. Which version should I use?', 'Open the extracted project with UE 5.9. On Windows, right-click ScannerLab.uproject and choose Switch Unreal Engine version to select the installed 5.9 build.'],
    ['A plugin is missing or the project won’t open.', 'Verify UE 5.9 in the Epic Games Launcher and check the bundled plugins listed above. If maps or meshes are missing, compare the ZIP checksum below and extract it again to a new folder.'],
    ['The ScannerLab module won’t build.', 'Check the compiler and SDK in Visual Studio Installer. I used MSVC 14.44 and Windows SDK 10.0.22621.0. Generate Visual Studio project files from ScannerLab.uproject, then build ScannerLabEditor for Win64 in Development Editor.'],
    ['Materials look blank on first launch.', 'Wait for shader compilation to finish before pressing Play. If the room stays blank, confirm that L07_Demo is open and that Content/Lab/Surface was extracted.'],
    ['Why won’t Camera B light up?', 'The reader sits below your eyes. Strafe right until the lens clears the barrier. If you sprinted or lost the target, release both mouse buttons and start a new hold. B on the keyboard toggles the rays without changing detection.'],
    ['Where are the nodes for ShouldShowName?', 'The original Blueprint inherits a working C++ function. Duplicate L06_Recall and BP_LabCamera, assign your copy only to Camera A and keep its placement key A. In the full Blueprint editor, choose Functions → Override → ShouldShowName on the copy.'],
  ],
  releaseNotes: [
    'The eight levels run from L00_Start to L07_Demo. The first-person lab uses a fixed pitch, debug rays and a simple HUD. The animated character, clinic, Niagara effects, UMG and audio belong to the video.',
    'Discoveries reset when you reset the exercise, change levels or end Play. The result card can stay visible for four seconds after the name disappears.',
    'Version 1.0.1 updates the guide and README for the 31:09 lesson. Page 6 links to all 18 chapters, including the label repair at 28:35 and the clinic test at 30:18. The Unreal project is unchanged.',
  ],
}

// The first lesson is featured. Keep published slugs stable when a title changes.
export const lessons: Lesson[] = [scanner]

export const lessonPath = (lesson: Lesson) => `${links.learn}/${lesson.slug}`
export const videoUrl = (id: string, seconds?: number) =>
  `https://www.youtube.com/watch?v=${id}${seconds === undefined ? '' : `&t=${seconds}s`}`

export function timeLabel(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const hours = Math.floor(seconds / 3600)
  return `${hours ? hours + ':' : ''}${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`
}
