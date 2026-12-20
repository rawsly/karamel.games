export type VoiceActivity = 'idle' | 'speaking' | 'muted'
export type Participant = { id: string; session: string }
export type VoiceEvent =
  | { type: 'voiceRoster'; self: string; peers: Participant[] }
  | {
      type: 'voiceSignal'
      from: string
      to: string
      kind: 'offer' | 'answer'
      sdp: string
    }
