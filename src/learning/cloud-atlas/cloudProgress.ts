import { isCloudCategoryId, type CloudCategoryId } from './cloudCatalog'

export const cloudAtlasProgressStorageKey =
  'karamel.games.cloud-atlas.progress.v1'

function readStoredProgress(storage: Pick<Storage, 'getItem'>) {
  try {
    const stored = storage.getItem(cloudAtlasProgressStorageKey)
    const parsed: unknown = stored ? JSON.parse(stored) : []

    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (value, index): value is CloudCategoryId =>
        typeof value === 'string' &&
        isCloudCategoryId(value) &&
        parsed.indexOf(value) === index,
    )
  } catch {
    return []
  }
}

function writeProgress(
  storage: Pick<Storage, 'setItem'>,
  explored: readonly CloudCategoryId[],
) {
  try {
    storage.setItem(cloudAtlasProgressStorageKey, JSON.stringify(explored))
  } catch {
    // Browser storage can be disabled; in-memory progress remains usable.
  }
}

export function startCloudAtlasProgress(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  visibleCategory: CloudCategoryId,
) {
  return exploreCloudCategory(
    storage,
    readStoredProgress(storage),
    visibleCategory,
  )
}

export function exploreCloudCategory(
  storage: Pick<Storage, 'setItem'>,
  explored: readonly CloudCategoryId[],
  visibleCategory: CloudCategoryId,
) {
  if (explored.includes(visibleCategory)) return explored

  const next = [...explored, visibleCategory]
  writeProgress(storage, next)
  return next
}

export function resetCloudAtlasProgress(
  storage: Pick<Storage, 'setItem'>,
  visibleCategory: CloudCategoryId,
) {
  const next = [visibleCategory]
  writeProgress(storage, next)
  return next
}
