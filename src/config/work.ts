type Project = {
  id: string
  title: string
  highlight?: string
  galleryPlacement?: boolean
  sections: [string, string][]
  courses?: [string, string][]
}

export const projects: Project[] = [
  {
    id: 'riot',
    title: 'Riot Games',
    highlight: 'As a software engineering consultant, I built enterprise integrations and production pipelines. The tricky part was knowing when a retry was safe.',
    sections: [
      ['Software engineering consultant', 'Riot Games was a consulting client. I worked with the people running the workflows to define requirements, then handled implementation, testing and handoff.'],
      ['Enterprise applications', 'I integrated REST APIs on the server, transformed incoming data and applied business rules. I wrote automated regression tests for those rules and added logging so the team could trace a rejected record.'],
      ['Production automation', 'I validated inputs and matched them to existing records before creating anything. That check helped prevent duplicates when a run restarted. I built document processing into the pipelines and reported which items finished, which failed and where to resume.'],
    ],
  },
  {
    id: 'staffing',
    title: 'Event staffing automation',
    sections: [
      ['If a sync stops halfway through, how do you finish without creating the same record twice?', 'The staffing workflow handled 400–1,200 participants per event. I used Apps Script to validate submissions in Google Sheets before they entered the queue. Workato handled the sync with Airtable.'],
      ['Recovery', 'I kept approval separate from delivery. A queued record could be ready to send, already delivered or waiting for review. If a run stopped, the operator could check the delivery log against the destination, reconcile uncertain writes and retry only the missing records.'],
    ],
  },
  {
    id: 'risk',
    title: 'Desktop risk visualization',
    sections: [
      ['Independent build', 'I built a desktop app for visualizing risk. I wrote the interface in React and JavaScript and packaged it with Electron, using Node.js on the desktop side.'],
    ],
  },
  {
    id: 'stealth',
    title: 'A T. rex in the spotlight',
    galleryPlacement: true,
    highlight: 'I made a game where a T. rex skeleton has to freeze when the spotlight hits it.',
    sections: [
      ['Independent Unreal Engine prototype', 'I packaged three levels around one rule. The skeleton can move in the dark. When the spotlight detects it, the movement state switches to frozen. Once the beam passes, the player can move again.'],
    ],
  },
  {
    id: 'teaching',
    title: 'Unreal Engine Fundamentals',
    highlight: 'I wrote this course for Epic Games on Coursera. It’s reached 17,300+ learners.',
    sections: [
      ['Epic Games', 'I authored Unreal Engine Fundamentals on Coursera, reaching 17,300+ learners. In Epic fellowships, I mentored 14 fellows per cohort.'],
      ['CG Spectrum', 'I mentored 30+ students and wrote more than 40 hours of curriculum.'],
      ['KitBash3D', 'I reviewed 60+ asset kits and developed a course and a test game in Unreal Editor for Fortnite (UEFN). The game recorded 75,000 plays in three weeks.'],
    ],
    courses: [
      ['Scanner tutorial and student files →', '/learn/scanner'],
      ['Unreal Engine Fundamentals on Coursera ↗', 'https://www.coursera.org/learn/unreal-engine-fundamentals?specialization=epic-games-game-design-professional-certificate'],
      ['CG Spectrum real-time 3D course ↗', 'https://www.cgspectrum.com/courses/realtime-3d-specialization'],
    ],
  },
]
