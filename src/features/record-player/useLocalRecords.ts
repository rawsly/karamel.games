import { useEffect, useRef, useState } from 'react'
import type { RecordTrack } from './records'

export const MAX_LOCAL_RECORDS = 30
export const MAX_AUDIO_SIZE = 100 * 1024 * 1024
const audioExtensions = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm)$/i

export function useLocalRecords() {
  const [records, setRecords] = useState<readonly RecordTrack[]>([])
  const urls = useRef(new Set<string>())
  useEffect(() => {
    const ownedUrls = urls.current
    return () => {
      for (const url of ownedUrls) URL.revokeObjectURL(url)
      ownedUrls.clear()
    }
  }, [])
  function add(files: FileList | readonly File[]) {
    const incoming: RecordTrack[] = []
    let rejected = 0
    for (const file of Array.from(files)) {
      if (
        records.length + incoming.length >= MAX_LOCAL_RECORDS ||
        !file.size ||
        file.size > MAX_AUDIO_SIZE ||
        !audioExtensions.test(file.name) ||
        (file.type &&
          !file.type.startsWith('audio/') &&
          file.type !== 'video/webm' &&
          file.type !== 'application/ogg')
      ) {
        rejected++
        continue
      }
      try {
        const src = URL.createObjectURL(file)
        urls.current.add(src)
        incoming.push({
          id: `local-${crypto.randomUUID()}`,
          title: file.name.replace(audioExtensions, '').slice(0, 150),
          artist: '',
          composer: '',
          year: '',
          genre: '',
          color: '#89b7be',
          src,
          source: '',
          license: '',
          licenseUrl: '',
          local: true,
        })
      } catch {
        rejected++
      }
    }
    if (incoming.length) setRecords((current) => [...current, ...incoming])
    return { added: incoming.length, rejected }
  }
  function remove(id: string) {
    const record = records.find((item) => item.id === id)
    if (!record) return
    URL.revokeObjectURL(record.src)
    urls.current.delete(record.src)
    setRecords((current) => current.filter((item) => item.id !== id))
  }
  return { records, add, remove }
}
