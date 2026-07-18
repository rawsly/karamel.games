export type PasswordRuleStatus = Readonly<{
  number: number
  passed: boolean
}>

export type PasswordGameState = Readonly<{
  password: string
  rules: readonly PasswordRuleStatus[]
  isComplete: boolean
  difficulty: PasswordDifficulty
  totalRuleCount: number
}>

export type PasswordDifficulty = Readonly<{
  id: 'cozy' | 'mischief' | 'noMercy'
  image: string
}>

const isSpecialCharacter = (character: string) =>
  /[^\p{L}\p{N}\s]/u.test(character)

function isPrime(number: number) {
  if (number < 2) return false

  for (let divisor = 2; divisor <= Math.sqrt(number); divisor += 1) {
    if (number % divisor === 0) return false
  }

  return true
}

function hasAlphabetRun(password: string) {
  const lowercasePassword = password.toLowerCase()

  return Array.from({ length: 24 }, (_, index) =>
    String.fromCharCode(97 + index, 98 + index, 99 + index),
  ).some((run) => lowercasePassword.includes(run))
}

const cozyWarmUp: PasswordDifficulty = {
  id: 'cozy',
  image: '/karamel-cozy-warm-up.webp',
}

const mischiefMode: PasswordDifficulty = {
  id: 'mischief',
  image: '/karamel-mischief-mode.webp',
}

const noMercy: PasswordDifficulty = {
  id: 'noMercy',
  image: '/karamel-no-mercy.webp',
}

const rules = [
  {
    check: (password: string) => Array.from(password).length >= 5,
  },
  {
    check: (password: string) => /\d/.test(password),
  },
  {
    check: (password: string) => /\p{Lu}/u.test(password),
  },
  {
    check: (password: string) => /[^\p{L}\p{N}\s]/u.test(password),
  },
  {
    check: (password: string) => /cat/i.test(password),
  },
  {
    check: (password: string) =>
      Array.from(password.matchAll(/\d/g), ([digit]) => Number(digit)).reduce(
        (sum, digit) => sum + digit,
        0,
      ) === 10,
  },
  {
    check: (password: string) =>
      /january|february|march|april|may|june|july|august|september|october|november|december/i.test(
        password,
      ),
  },
  {
    check: (password: string) => /[IVXLCDM]/.test(password),
  },
  {
    check: (password: string) => /fish/i.test(password),
  },
  {
    check: (password: string) => {
      const length = Array.from(password).length

      return length >= 25 && length <= 40
    },
  },
  {
    check: (password: string) => /[🐈🐱]/u.test(password),
  },
  {
    check: (password: string) => (password.match(/\d/g) ?? []).length === 4,
  },
  {
    check: (password: string) => /([a-z])\1/i.test(password),
  },
  {
    check: (password: string) => /meow/i.test(password),
  },
  {
    check: (password: string) =>
      ['a', 'e', 'i', 'o', 'u'].every((vowel) =>
        password.toLowerCase().includes(vowel),
      ),
  },
  {
    check: (password: string) => /^\p{Lu}.*\p{Ll}$/u.test(password),
  },
  {
    check: (password: string) => /([a-z])[a-z]\1/i.test(password),
  },
  {
    check: (password: string) =>
      Array.from(password).filter(isSpecialCharacter).length === 2,
  },
  {
    check: (password: string) =>
      isPrime(Number((password.match(/\d/g) ?? []).join(''))),
  },
  {
    check: (password: string) => Array.from(password).length === 37,
  },
  {
    check: (password: string) => {
      const digits = password.match(/\d/g) ?? []

      return digits.join('') === [...digits].sort().join('')
    },
  },
  {
    check: (password: string) => /purr/i.test(password),
  },
  {
    check: (password: string) => password.includes('Au'),
  },
  {
    check: hasAlphabetRun,
  },
  {
    check: (password: string) =>
      (password.match(/[aeiou]/gi) ?? []).length === 11,
  },
  {
    check: (password: string) => (password.match(/a/gi) ?? []).length === 5,
  },
  {
    check: (password: string) =>
      password.includes(String(Array.from(password).length)),
  },
  {
    check: (password: string) => {
      const specialCharacters = Array.from(password).filter(isSpecialCharacter)

      return new Set(specialCharacters).size === 2
    },
  },
  {
    check: (password: string) => {
      const characters = Array.from(password)

      return (
        characters.length > 0 &&
        characters[0]?.toLowerCase() === characters.at(-1)?.toLowerCase()
      )
    },
  },
  {
    check: (password: string) => /cat.*fish.*meow.*purr/i.test(password),
  },
] as const

function createState(
  password: string,
  revealedRuleCount: number,
): PasswordGameState {
  const visibleRules = rules.slice(0, revealedRuleCount).map((rule, index) => ({
    number: index + 1,
    passed: rule.check(password),
  }))

  return {
    password,
    rules: visibleRules,
    difficulty:
      revealedRuleCount >= 21
        ? noMercy
        : revealedRuleCount >= 11
          ? mischiefMode
          : cozyWarmUp,
    totalRuleCount: rules.length,
    isComplete:
      revealedRuleCount === rules.length &&
      visibleRules.every((rule) => rule.passed),
  }
}

export function startPasswordGame(): PasswordGameState {
  return createState('', 1)
}

export function enterPassword(
  game: PasswordGameState,
  password: string,
): PasswordGameState {
  let revealedRuleCount = game.rules.length

  while (
    revealedRuleCount < rules.length &&
    rules.slice(0, revealedRuleCount).every((rule) => rule.check(password))
  ) {
    revealedRuleCount += 1
  }

  return createState(password, revealedRuleCount)
}
