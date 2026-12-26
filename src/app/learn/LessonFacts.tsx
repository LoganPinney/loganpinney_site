import { type Lesson, timeLabel } from '@/config/lessons'

export default function LessonFacts({ lesson }: { lesson: Lesson }) {
  const duration = lesson.video?.durationSeconds
  return (
    <ul aria-label="Tutorial details" className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-[#bbb]">
      <li className="text-[var(--accent)]">{lesson.engine}</li>
      <li>{lesson.difficulty}</li>
      {duration && <li><time dateTime={`PT${duration}S`}>{timeLabel(duration)}</time></li>}
    </ul>
  )
}
