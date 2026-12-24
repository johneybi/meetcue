import type {
  AvailabilityWindow,
  Meeting,
  Participant,
  Response,
  ResponsePreferenceTag,
} from './meeting.ts'
import { deriveParticipantResponses } from './availability.ts'
import { koreanDateKey, koreanDateTime } from './hostTimeEditing.ts'

const meetingId = 'meeting-product-review'

export const prototypeNow = new Date()

const participants: Participant[] = [
  participant('p-host', '민지', 'required', 'submitted'),
  participant('p-minsu', '민수', 'required', 'submitted'),
  participant('p-seoyeon', '서연', 'required', 'submitted'),
  participant('p-junho', '준호', 'optional', 'submitted'),
  participant('p-sujin', '수진', 'optional', 'not_started'),
  participant('p-hana', '하나', 'optional', 'submitted'),
]

function createCandidates(referenceDate: Date) {
  return [
    {
      id: 'c-thu-1500',
      meetingId,
      startAt: atDayOffset(referenceDate, 3, 15),
      endAt: atDayOffset(referenceDate, 3, 16),
    },
    {
      id: 'c-wed-1400',
      meetingId,
      startAt: atDayOffset(referenceDate, 2, 14),
      endAt: atDayOffset(referenceDate, 2, 15),
    },
    {
      id: 'c-fri-1000',
      meetingId,
      startAt: atDayOffset(referenceDate, 4, 10),
      endAt: atDayOffset(referenceDate, 4, 11),
    },
    {
      id: 'c-thu-1000',
      meetingId,
      startAt: atDayOffset(referenceDate, 3, 10),
      endAt: atDayOffset(referenceDate, 3, 11),
    },
    {
      id: 'c-thu-1030',
      meetingId,
      startAt: atDayOffset(referenceDate, 3, 10, 30),
      endAt: atDayOffset(referenceDate, 3, 11, 30),
    },
    {
      id: 'c-fri-1400',
      meetingId,
      startAt: atDayOffset(referenceDate, 4, 14),
      endAt: atDayOffset(referenceDate, 4, 15),
    },
  ]
}

function createHostAvailabilityWindows(referenceDate: Date): AvailabilityWindow[] {
  const workBlocks = [
    { dayOffset: 2, startHour: 10, endHour: 12 },
    { dayOffset: 2, startHour: 13, endHour: 16 },
    { dayOffset: 3, startHour: 10, endHour: 12 },
    { dayOffset: 3, startHour: 13, endHour: 17 },
    { dayOffset: 4, startHour: 10, endHour: 12 },
    { dayOffset: 4, startHour: 13, endHour: 15 },
  ]

  return workBlocks.map((block, index) => ({
    id: `aw-host-scope-${index + 1}`,
    meetingId,
    ownerId: 'p-host',
    startAt: atDayOffset(referenceDate, block.dayOffset, block.startHour),
    endAt: atDayOffset(referenceDate, block.dayOffset, block.endHour),
    state: 'available',
  }))
}

const responseFixtures: Response[] = [
  response('p-minsu', 'c-thu-1500', 'available'),
  response('p-seoyeon', 'c-thu-1500', 'available'),
  response('p-junho', 'c-thu-1500', 'adjustment_intent', ['avoid_if_possible']),
  response('p-hana', 'c-thu-1500', 'available'),

  response('p-seoyeon', 'c-wed-1400', 'available'),

  response('p-minsu', 'c-fri-1000', 'available'),
  response('p-seoyeon', 'c-fri-1000', 'available'),

  response('p-minsu', 'c-thu-1000', 'available'),
  response('p-seoyeon', 'c-thu-1000', 'adjustment_intent'),
  response('p-junho', 'c-thu-1000', 'available'),
  response('p-hana', 'c-thu-1000', 'available'),

  response('p-minsu', 'c-thu-1030', 'available'),
  response('p-seoyeon', 'c-thu-1030', 'adjustment_intent'),
  response('p-junho', 'c-thu-1030', 'available'),
  response('p-hana', 'c-thu-1030', 'available'),

  response('p-minsu', 'c-fri-1400', 'available'),
  response('p-seoyeon', 'c-fri-1400', 'unavailable'),
  response('p-junho', 'c-fri-1400', 'available'),
  response('p-hana', 'c-fri-1400', 'available'),
]

export function createPrototypeMeeting(): Meeting {
  const candidates = createCandidates(prototypeNow)
  const candidateById = new Map(candidates.map((candidate) => [candidate.id, candidate]))
  const participantAvailabilityWindows = responseFixtures.flatMap((response) => {
    const candidate = candidateById.get(response.candidateId)
    if (candidate == null) return []

    return [
      {
        id: `aw-${response.participantId}-${response.candidateId}`,
        meetingId,
        ownerId: response.participantId,
        startAt: candidate.startAt,
        endAt: candidate.endAt,
        state: response.value,
        avoidPreferred: response.preferenceTags?.includes('avoid_if_possible') || undefined,
      } satisfies AvailabilityWindow,
    ]
  })
  const responseDeadline = atDayOffset(prototypeNow, 1, 18)
  const availabilityWindows = [
    ...createHostAvailabilityWindows(prototypeNow),
    ...participantAvailabilityWindows,
  ]
  const derivedResponses = participants.flatMap((participant) =>
    participant.id === 'p-host' || participant.responseStatus !== 'submitted'
      ? []
      : deriveParticipantResponses(
          participant.id,
          candidates,
          availabilityWindows,
          prototypeNow.toISOString(),
          'initial',
        ),
  )

  return {
    id: meetingId,
    title: '다음 주 제품 리뷰 회의',
    durationMinutes: 60,
    schedulingWindow: {
      startDate: koreanDateKey(new Date(candidates[1].startAt)),
      endDate: koreanDateKey(new Date(candidates[candidates.length - 1].startAt)),
    },
    hostId: 'p-host',
    preset: 'core_attendees',
    responseDeadline,
    minAttendeeCount: 4,
    status: 'collecting',
    workContext: 'product_review',
    intent: 'review',
    hostLabel: '제품팀 민지',
    purpose: '출시 전 제품 리뷰 안건을 확인하고 최종 수정 범위를 정합니다.',
    referenceMaterial: '',
    participants,
    availabilityWindows,
    candidates,
    responses: derivedResponses,
    changeLogs: [
      {
        id: 'change-initial-request',
        meetingId,
        type: 'request_copied',
        description: '민수님에게 응답 요청 문구를 보냈고, 기존 후보와 링크는 그대로 유지됩니다.',
        candidateId: 'c-wed-1400',
        participantId: 'p-minsu',
        createdAt: prototypeNow.toISOString(),
      },
    ],
  }
}

function atDayOffset(referenceDate: Date, dayOffset: number, hour: number, minute = 0) {
  return koreanDateTime(
    koreanDateKey(referenceDate),
    dayOffset * 24 * 60 + hour * 60 + minute,
  ).toISOString()
}

export function createDraftMeeting(): Meeting {
  const meeting = createPrototypeMeeting()
  const now = new Date()
  const nextMonday = startOfNextWeek(now)
  const nextFriday = new Date(atDayOffset(nextMonday, 4, 0))
  const responseDeadline = atDayOffset(now, 1, 18)

  return {
    ...meeting,
    title: '',
    purpose: '',
    referenceMaterial: '',
    durationMinutes: 60,
    schedulingWindow: {
      startDate: koreanDateKey(nextMonday),
      endDate: koreanDateKey(nextFriday),
    },
    responseDeadline,
    preset: 'quorum',
    minAttendeeCount: 1,
    status: 'draft',
    participants: [participant('p-host', '민지', 'required', 'submitted')],
    availabilityWindows: [],
    candidates: [],
    responses: [],
    changeLogs: [],
  }
}

function startOfNextWeek(date: Date) {
  const koreanDay = new Date(koreanDateKey(date)).getUTCDay()
  const daysUntilNextMonday = (8 - koreanDay) % 7 || 7
  return new Date(atDayOffset(date, daysUntilNextMonday, 0))
}

function participant(
  id: string,
  name: string,
  role: Participant['role'],
  responseStatus: Participant['responseStatus'],
): Participant {
  return {
    id,
    meetingId,
    name,
    role,
    responseToken: `token-${id}`,
    responseStatus,
  }
}

function response(
  participantId: string,
  candidateId: string,
  value: Response['value'],
  preferenceTags?: ResponsePreferenceTag[],
): Response {
  return {
    id: `r-${participantId}-${candidateId}`,
    participantId,
    candidateId,
    value,
    preferenceTags,
    updatedAt: prototypeNow.toISOString(),
    updateSource: 'initial',
  }
}
