import { offer } from '@/config/agents'

export const dynamic = 'force-static'

export function GET() {
  return Response.json(offer)
}
