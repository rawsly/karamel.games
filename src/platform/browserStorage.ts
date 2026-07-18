export type BrowserStorage = Pick<Storage, 'getItem' | 'setItem'>

const unavailableStorage: BrowserStorage = {
  getItem: () => null,
  setItem: () => undefined,
}

export function getBrowserStorage(): BrowserStorage {
  try {
    return window.localStorage
  } catch {
    return unavailableStorage
  }
}
