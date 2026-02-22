import type { ChannelSource } from '@/types'

export interface ParsedEvent {
  uid: string
  summary: string
  dtStart: string
  dtEnd: string
  status: string
  description?: string
}

export interface ParsedBooking {
  ical_uid: string
  guest_name: string | null
  check_in: string
  check_out: string
  status: 'confirmed' | 'blocked' | 'cancelled'
  source: ChannelSource
}

function parseICalDate(value: string): string {
  const clean = value.replace(/[^0-9T]/g, '')
  if (clean.length === 8) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}`
  }
  if (clean.length >= 15) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}`
  }
  return clean
}

export function parseICalFeed(icalText: string): ParsedEvent[] {
  const events: ParsedEvent[] = []
  const blocks = icalText.split('BEGIN:VEVENT')

  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i].split('END:VEVENT')[0]
    const lines = block.split(/\r?\n/)

    let uid = ''
    let summary = ''
    let dtStart = ''
    let dtEnd = ''
    let status = ''
    let description = ''

    for (const line of lines) {
      const unfoldedLine = line.replace(/\r$/, '')
      if (unfoldedLine.startsWith('UID:') || unfoldedLine.startsWith('UID;')) {
        uid = unfoldedLine.split(':').slice(1).join(':').trim()
      } else if (unfoldedLine.startsWith('SUMMARY:') || unfoldedLine.startsWith('SUMMARY;')) {
        summary = unfoldedLine.split(':').slice(1).join(':').trim()
      } else if (unfoldedLine.startsWith('DTSTART')) {
        dtStart = unfoldedLine.split(':').slice(1).join(':').trim()
      } else if (unfoldedLine.startsWith('DTEND')) {
        dtEnd = unfoldedLine.split(':').slice(1).join(':').trim()
      } else if (unfoldedLine.startsWith('STATUS:')) {
        status = unfoldedLine.split(':')[1]?.trim() || ''
      } else if (unfoldedLine.startsWith('DESCRIPTION:')) {
        description = unfoldedLine.split(':').slice(1).join(':').trim()
      }
    }

    if (uid && dtStart) {
      events.push({
        uid,
        summary,
        dtStart: parseICalDate(dtStart),
        dtEnd: dtEnd ? parseICalDate(dtEnd) : dtStart,
        status,
        description,
      })
    }
  }

  return events
}

export function extractGuestName(
  summary: string,
  source: ChannelSource
): string | null {
  if (!summary) return null

  if (source === 'airbnb') {
    if (
      summary.toLowerCase().includes('not available') ||
      summary.toLowerCase().includes('ikke tilgjengelig')
    ) {
      return null
    }
    const match = summary.match(/(?:Reservasjon|Reserved|Reservation)\s*[-–—]\s*(.+)/i)
    if (match) return match[1].trim()
    if (summary.toLowerCase().startsWith('airbnb')) return null
    return summary
  }

  if (source === 'booking') {
    const match = summary.match(/CLOSED\s*[-–—]\s*(.+)/i)
    if (match) return null
    return summary || null
  }

  return summary || null
}

export function isBlockedEvent(summary: string, source: ChannelSource): boolean {
  if (source === 'airbnb') {
    return (
      summary.toLowerCase().includes('not available') ||
      summary.toLowerCase().includes('ikke tilgjengelig') ||
      summary.toLowerCase() === 'airbnb (not available)'
    )
  }
  return false
}

export function mapEventsToBookings(
  events: ParsedEvent[],
  source: ChannelSource
): ParsedBooking[] {
  return events.map((event) => {
    const isCancelled = event.status?.toUpperCase() === 'CANCELLED'
    const blocked = isBlockedEvent(event.summary, source)
    const guestName = blocked
      ? null
      : extractGuestName(event.summary, source)

    return {
      ical_uid: event.uid,
      guest_name: guestName,
      check_in: event.dtStart,
      check_out: event.dtEnd,
      status: isCancelled ? 'cancelled' : blocked ? 'blocked' : 'confirmed',
      source,
    }
  })
}
