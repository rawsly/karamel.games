export type PasswordRuleStatus = Readonly<{
  number: number
  description: string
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
  name: string
  message: string
  image: string
  imageAlt: string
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
  name: 'Cozy Warm-up',
  message: 'Karamel is being suspiciously helpful. Enjoy it while it lasts.',
  image: '/karamel-cozy-warm-up.webp',
  imageAlt: 'Karamel welcomes you beside a rulebook and a ball of yarn',
}

const mischiefMode: PasswordDifficulty = {
  name: 'Mischief Mode',
  message:
    'The spectacles are on. Karamel has started grading with a red pencil.',
  image: '/karamel-mischief-mode.webp',
  imageAlt: 'Karamel invents trickier rules with spectacles and a red pencil',
}

const noMercy: PasswordDifficulty = {
  name: 'Karamel Has No Mercy',
  message:
    'The cape is on. The rulebook stack has become structurally concerning.',
  image: '/karamel-no-mercy.webp',
  imageAlt:
    'Karamel becomes the final boss behind a towering stack of rulebooks',
}

const rules = [
  {
    description: 'Your password must be at least 5 characters long.',
    check: (password: string) => Array.from(password).length >= 5,
  },
  {
    description: 'Your password must contain a number.',
    check: (password: string) => /\d/.test(password),
  },
  {
    description: 'Your password must contain an uppercase letter.',
    check: (password: string) => /\p{Lu}/u.test(password),
  },
  {
    description: 'Your password must contain a special character.',
    check: (password: string) => /[^\p{L}\p{N}\s]/u.test(password),
  },
  {
    description: 'Your password must contain the word “cat”.',
    check: (password: string) => /cat/i.test(password),
  },
  {
    description: 'All digits add up to 10.',
    check: (password: string) =>
      Array.from(password.matchAll(/\d/g), ([digit]) => Number(digit)).reduce(
        (sum, digit) => sum + digit,
        0,
      ) === 10,
  },
  {
    description: 'Your password must contain a month name.',
    check: (password: string) =>
      /january|february|march|april|may|june|july|august|september|october|november|december/i.test(
        password,
      ),
  },
  {
    description:
      'Your password must contain a Roman numeral: I, V, X, L, C, D, or M.',
    check: (password: string) => /[IVXLCDM]/.test(password),
  },
  {
    description: 'Your password must contain Karamel’s favorite snack: fish.',
    check: (password: string) => /fish/i.test(password),
  },
  {
    description: 'Your password must be between 25 and 40 characters long.',
    check: (password: string) => {
      const length = Array.from(password).length

      return length >= 25 && length <= 40
    },
  },
  {
    description: 'Your password must contain a cat emoji: 🐈 or 🐱.',
    check: (password: string) => /[🐈🐱]/u.test(password),
  },
  {
    description: 'Your password must contain exactly four digits.',
    check: (password: string) => (password.match(/\d/g) ?? []).length === 4,
  },
  {
    description: 'Your password must contain a doubled letter, like “rr”.',
    check: (password: string) => /([a-z])\1/i.test(password),
  },
  {
    description: 'Your password must contain the word “meow”.',
    check: (password: string) => /meow/i.test(password),
  },
  {
    description:
      'Your password must contain all five vowels: a, e, i, o, and u.',
    check: (password: string) =>
      ['a', 'e', 'i', 'o', 'u'].every((vowel) =>
        password.toLowerCase().includes(vowel),
      ),
  },
  {
    description:
      'Your password must start with an uppercase letter and end with a lowercase letter.',
    check: (password: string) => /^\p{Lu}.*\p{Ll}$/u.test(password),
  },
  {
    description:
      'Your password must contain a three-letter palindrome, like “pop”.',
    check: (password: string) => /([a-z])[a-z]\1/i.test(password),
  },
  {
    description: 'Your password must contain exactly two special characters.',
    check: (password: string) =>
      Array.from(password).filter(isSpecialCharacter).length === 2,
  },
  {
    description:
      'Read together, your password’s digits must form a prime number.',
    check: (password: string) =>
      isPrime(Number((password.match(/\d/g) ?? []).join(''))),
  },
  {
    description: 'Your password must be exactly 37 characters long.',
    check: (password: string) => Array.from(password).length === 37,
  },
  {
    description: 'Your digits must appear in non-decreasing order.',
    check: (password: string) => {
      const digits = password.match(/\d/g) ?? []

      return digits.join('') === [...digits].sort().join('')
    },
  },
  {
    description: 'Your password must contain the word “purr”.',
    check: (password: string) => /purr/i.test(password),
  },
  {
    description:
      'Your password must contain gold’s symbol, “Au” (case-sensitive).',
    check: (password: string) => password.includes('Au'),
  },
  {
    description:
      'Your password must contain three consecutive alphabet letters, like “abc”.',
    check: hasAlphabetRun,
  },
  {
    description: 'Your password must contain exactly 11 vowels.',
    check: (password: string) =>
      (password.match(/[aeiou]/gi) ?? []).length === 11,
  },
  {
    description: 'Your password must contain exactly five of the letter “a”.',
    check: (password: string) => (password.match(/a/gi) ?? []).length === 5,
  },
  {
    description: 'Your password must contain its own length: “37”.',
    check: (password: string) =>
      password.includes(String(Array.from(password).length)),
  },
  {
    description:
      'Your two special characters must be different from each other.',
    check: (password: string) => {
      const specialCharacters = Array.from(password).filter(isSpecialCharacter)

      return new Set(specialCharacters).size === 2
    },
  },
  {
    description:
      'Your first and last character must be the same letter (case does not matter).',
    check: (password: string) => {
      const characters = Array.from(password)

      return (
        characters.length > 0 &&
        characters[0]?.toLowerCase() === characters.at(-1)?.toLowerCase()
      )
    },
  },
  {
    description:
      'Your password must contain cat, fish, meow, and purr in that exact order.',
    check: (password: string) => /cat.*fish.*meow.*purr/i.test(password),
  },
] as const

function createState(
  password: string,
  revealedRuleCount: number,
): PasswordGameState {
  const visibleRules = rules.slice(0, revealedRuleCount).map((rule, index) => ({
    number: index + 1,
    description: rule.description,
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
