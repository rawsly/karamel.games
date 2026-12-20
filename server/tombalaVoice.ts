import { randomUUID } from 'node:crypto'
import type { VoiceEvent, VoiceActivity } from '../src/shared/tombalaVoice.ts'

// One instance per game. Only opted-in sockets can receive signaling.
export class TombalaVoice {
  private members = new Map<
    string,
    {
      activity: VoiceActivity
      session: string
      send: (event: VoiceEvent) => void
    }
  >()
  activity(id: string): VoiceActivity {
    return this.members.get(id)?.activity ?? 'idle'
  }
  update(id: string, status: unknown) {
    const member = this.members.get(id)
    if (
      !member ||
      (status !== 'idle' && status !== 'speaking' && status !== 'muted') ||
      member.activity === status
    )
      return false
    member.activity = status
    return true
  }
  private roster() {
    const peers = Array.from(this.members, ([id, p]) => ({
      id,
      session: p.session,
    }))
    for (const p of this.members.values())
      p.send({ type: 'voiceRoster', self: p.session, peers })
  }
  leave(id: string) {
    if (this.members.delete(id)) this.roster()
  }
  handle(
    id: string,
    value: Record<string, unknown>,
    send: (event: VoiceEvent) => void,
  ) {
    if (value.type === 'voiceJoin') {
      if (!this.members.has(id)) {
        this.members.set(id, { session: randomUUID(), send, activity: 'idle' })
        this.roster()
      }
      return true
    }
    if (value.type !== 'voiceSignal') return false
    const sender = this.members.get(id)
    const { kind, sdp, to } = value
    if (
      !sender ||
      typeof sdp !== 'string' ||
      sdp.length > 12000 ||
      !sdp.includes('m=audio ') ||
      /m=(video|application) /.test(sdp) ||
      (kind !== 'offer' && kind !== 'answer')
    )
      return true
    for (const peer of this.members.values()) {
      if (peer !== sender && peer.session === to)
        peer.send({ type: 'voiceSignal', from: sender.session, to, kind, sdp })
    }
    return true
  }
}
