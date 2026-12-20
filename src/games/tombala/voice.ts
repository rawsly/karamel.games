import type {
  Participant,
  VoiceEvent,
  VoiceActivity,
} from '../../shared/tombalaVoice'

type Link = { pc: RTCPeerConnection; audio: HTMLAudioElement }
export class VoiceSession {
  private links = new Map<string, Link>()
  private session = ''
  private stream?: MediaStream
  private ended = false
  private activity: VoiceActivity = 'idle'
  private stopMeter?: () => void
  private report(status: VoiceActivity) {
    if (
      this.ended ||
      status === this.activity ||
      this.ws.readyState !== WebSocket.OPEN
    )
      return
    this.activity = status
    this.ws.send(JSON.stringify({ type: 'voiceActivity', status }))
  }
  private monitor(stream: MediaStream) {
    const context = new AudioContext()
    const analyser = context.createAnalyser()
    analyser.fftSize = 4096
    const source = context.createMediaStreamSource(stream)
    source.connect(analyser)
    const samples = new Float32Array(analyser.fftSize)
    let lastSound = -Infinity
    const timer = setInterval(() => {
      if (this.activity === 'muted') {
        lastSound = -Infinity
        return
      }
      analyser.getFloatTimeDomainData(samples)
      let energy = 0
      for (const sample of samples) energy += sample * sample
      const now = performance.now()
      // Ignore quiet background noise and bridge short gaps between syllables.
      if (Math.sqrt(energy / samples.length) > 0.012) lastSound = now
      this.report(now - lastSound < 650 ? 'speaking' : 'idle')
    }, 80)
    this.stopMeter = () => {
      clearInterval(timer)
      source.disconnect()
      void context.close()
    }
  }
  private ws: WebSocket
  private onPeers: (peers: Participant[]) => void
  private onFailure: () => void
  constructor(
    ws: WebSocket,
    onPeers: (peers: Participant[]) => void,
    onFailure: () => void,
  ) {
    this.ws = ws
    this.onPeers = onPeers
    this.onFailure = onFailure
  }
  async join() {
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof RTCPeerConnection === 'undefined'
    )
      throw Error()
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: false,
    })
    if (this.ended || this.ws.readyState !== WebSocket.OPEN) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    this.stream = stream
    for (const track of stream.getTracks()) track.onended = this.onFailure
    this.ws.addEventListener('message', this.receive)
    this.ws.send(JSON.stringify({ type: 'voiceJoin' }))
    this.monitor(stream)
  }
  mute(muted: boolean) {
    this.report(muted ? 'muted' : 'idle')
    this.stream?.getAudioTracks().forEach((t) => {
      t.enabled = !muted
    })
  }
  close() {
    this.ended = true
    this.stopMeter?.()
    this.stopMeter = undefined
    this.ws.removeEventListener('message', this.receive)
    this.stream?.getTracks().forEach((t) => {
      t.onended = null
      t.stop()
    })
    for (const id of this.links.keys()) this.drop(id)
    if (this.stream && this.ws.readyState === WebSocket.OPEN)
      this.ws.send(JSON.stringify({ type: 'voiceLeave' }))
    this.stream = undefined
  }
  private drop(id: string) {
    const link = this.links.get(id)
    if (!link) return
    this.links.delete(id)
    link.pc.close()
    link.audio.srcObject = null
    link.audio.remove()
  }
  private receive = (event: MessageEvent<unknown>) => {
    if (typeof event.data !== 'string' || this.ended) return
    const data = JSON.parse(event.data) as VoiceEvent
    if (data.type === 'voiceRoster') {
      this.session = data.self
      this.onPeers(data.peers)
      for (const id of this.links.keys())
        if (!data.peers.some((p) => p.session === id)) this.drop(id)
      for (const p of data.peers)
        if (p.session !== this.session && !this.links.has(p.session))
          this.connect(p.session)
    } else if (data.type === 'voiceSignal' && data.to === this.session) {
      const link = this.links.get(data.from)
      if (!link) return
      void this.negotiate(data.from, link.pc, {
        type: data.kind,
        sdp: data.sdp,
      })
    }
  }
  private connect(id: string) {
    if (!this.stream) return
    const pc = new RTCPeerConnection({ iceServers: [] })
    const audio = document.createElement('audio')
    audio.autoplay = true
    this.links.set(id, { pc, audio })
    for (const track of this.stream.getAudioTracks())
      pc.addTrack(track, this.stream)
    pc.ontrack = (event) => {
      if (!this.links.has(id) || event.track.kind !== 'audio') return
      audio.srcObject = new MediaStream([event.track])
      document.body.append(audio)
      void audio.play().catch(() => {
        if (this.links.has(id)) this.onFailure()
      })
    }
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' && this.links.has(id))
        this.onFailure()
    }
    // One offer per pair. Send a single local description after gathering.
    pc.onicecandidate = (event) => {
      if (
        event.candidate ||
        !pc.localDescription ||
        !this.links.has(id) ||
        this.ws.readyState !== WebSocket.OPEN
      )
        return
      const { type, sdp } = pc.localDescription
      this.ws.send(
        JSON.stringify({ type: 'voiceSignal', to: id, kind: type, sdp }),
      )
    }
    if (this.session < id) void this.negotiate(id, pc)
  }
  private async negotiate(
    id: string,
    pc: RTCPeerConnection,
    remote?: RTCSessionDescriptionInit,
  ) {
    try {
      if (remote) await pc.setRemoteDescription(remote)
      if (remote?.type !== 'answer' && this.links.has(id))
        await pc.setLocalDescription()
    } catch {
      if (this.links.has(id)) this.onFailure()
    }
  }
}
