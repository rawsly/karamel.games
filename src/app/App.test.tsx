import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import App from '../App'

function renderPasswordGame() {
  render(
    <MemoryRouter initialEntries={['/the-password-game']}>
      <App />
    </MemoryRouter>,
  )
}

function getPasswordInput() {
  return screen.getByRole('textbox', { name: /your playful password/i })
}

function getPasswordRuleItems() {
  return within(
    screen.getByRole('list', { name: /password rules/i }),
  ).getAllByRole('listitem')
}

const thirtyRulePassword = 'Abccat0037!MayfishmeowpurrAupoppsst🐈a'

describe('homepage', () => {
  it('introduces karamel.games and its first game in the shared page shell', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    )

    const banner = screen.getByRole('banner')
    expect(
      within(banner).getByRole('link', { name: 'karamel.games' }),
    ).toHaveAttribute('href', '/')

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 1,
        name: /small games, big nonsense/i,
      }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('link', { name: /play the password game/i }),
    ).toHaveAttribute('href', '/the-password-game')

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      /made under the supervision of Karamel/i,
    )
  })
})

describe('The Password Game', () => {
  it('starts with a safe plaintext input and only the first rule', () => {
    renderPasswordGame()

    const main = screen.getByRole('main')
    expect(
      within(main).getByRole('heading', {
        level: 1,
        name: 'The Password Game',
      }),
    ).toBeInTheDocument()
    const input = within(main).getByRole('textbox', {
      name: /your playful password/i,
    })
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAttribute('autocomplete', 'off')
    expect(input).toHaveAttribute('autocorrect', 'off')
    expect(input).toHaveAttribute('autocapitalize', 'none')
    expect(input).toHaveAttribute('spellcheck', 'false')
    expect(main).toHaveTextContent(/do not enter a real password/i)

    const rules = within(main).getByRole('list', {
      name: /password rules/i,
    })
    expect(within(rules).getAllByRole('listitem')).toHaveLength(1)
    expect(rules).toHaveTextContent(/rule 1/i)
    expect(rules).toHaveTextContent(/at least 5 characters/i)
    expect(rules).toHaveTextContent(/not yet/i)
    expect(
      within(main).getByRole('heading', { name: /cozy warm-up/i }),
    ).toBeInTheDocument()
    expect(
      within(main).getByRole('img', { name: /Karamel welcomes you/i }),
    ).toHaveAttribute('src', '/karamel-cozy-warm-up.webp')
    expect(main).toHaveTextContent(/rule 1 of 30/i)
    expect(
      within(main).getByRole('link', { name: /back to the arcade/i }),
    ).toHaveAttribute('href', '/')
  })

  it('reveals the number rule after the length rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'abcde')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(2)
    expect(ruleItems[0]).toHaveTextContent(/rule 2/i)
    expect(ruleItems[0]).toHaveTextContent(/contain a number/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
    expect(ruleItems[1]).toHaveTextContent(/rule 1/i)
    expect(ruleItems[1]).toHaveTextContent(/passed/i)
  })

  it('reveals the uppercase rule after the number rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'abcde1')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(3)
    expect(ruleItems[0]).toHaveTextContent(/rule 3/i)
    expect(ruleItems[0]).toHaveTextContent(/uppercase letter/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the special-character rule after the uppercase rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Abcde1')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(4)
    expect(ruleItems[0]).toHaveTextContent(/rule 4/i)
    expect(ruleItems[0]).toHaveTextContent(/special character/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the cat rule after the special-character rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Abcde1!')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(5)
    expect(ruleItems[0]).toHaveTextContent(/rule 5/i)
    expect(ruleItems[0]).toHaveTextContent(/word [“"]cat[”"]/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the digit-sum rule after the cat rule passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat1!')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(6)
    expect(ruleItems[0]).toHaveTextContent(/rule 6/i)
    expect(ruleItems[0]).toHaveTextContent(/digits add up to 10/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the month rule after the digits add up to ten', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(7)
    expect(ruleItems[0]).toHaveTextContent(/rule 7/i)
    expect(ruleItems[0]).toHaveTextContent(/month name/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the Roman-numeral rule after a month appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!january')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(8)
    expect(ruleItems[0]).toHaveTextContent(/rule 8/i)
    expect(ruleItems[0]).toHaveTextContent(/roman numeral/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals Karamel’s snack rule after a Roman numeral appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!januaryV')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(9)
    expect(ruleItems[0]).toHaveTextContent(/rule 9/i)
    expect(ruleItems[0]).toHaveTextContent(/Karamel’s favorite snack/i)
    expect(ruleItems[0]).toHaveTextContent(/fish/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('reveals the final length rule after the password contains fish', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!januaryVfish')

    const ruleItems = getPasswordRuleItems()
    expect(ruleItems).toHaveLength(10)
    expect(ruleItems[0]).toHaveTextContent(/rule 10/i)
    expect(ruleItems[0]).toHaveTextContent(/between 25 and 40 characters/i)
    expect(ruleItems[0]).toHaveTextContent(/not yet/i)
  })

  it('announces a newly revealed rule to assistive technology', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'abcde')

    expect(screen.getByRole('status')).toHaveTextContent(
      /rule 2 revealed.*contain a number/i,
    )
  })

  it('announces every difficulty tier crossed by a single edit', () => {
    renderPasswordGame()

    fireEvent.change(getPasswordInput(), {
      target: { value: thirtyRulePassword },
    })

    expect(screen.getByRole('status')).toHaveTextContent(
      /Mischief Mode unlocked.*Karamel Has No Mercy unlocked.*Rule 30 revealed/i,
    )
  })

  it('moves into Mischief Mode after the first ten rules pass', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), 'Acat19!januaryVfishmeowmeow')

    expect(
      screen.queryByRole('heading', { name: /password accepted/i }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /mischief mode/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Karamel invents trickier rules/i }),
    ).toHaveAttribute('src', '/karamel-mischief-mode.webp')
    const newestRule = getPasswordRuleItems()[0]
    expect(newestRule).toHaveTextContent(/rule 11/i)
    expect(newestRule).toHaveTextContent(/cat emoji/i)
    expect(screen.getByRole('status')).toHaveTextContent(
      /Mischief Mode unlocked.*Rule 11 revealed/i,
    )
  })

  it('reveals the exact digit-count rule after a cat emoji appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 12').closest('li')).toHaveTextContent(
      /exactly four digits/i,
    )
  })

  it('reveals the doubled-letter rule after the digit count passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 13').closest('li')).toHaveTextContent(
      /doubled letter/i,
    )
  })

  it('reveals Karamel’s meow rule after a doubled letter appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 14').closest('li')).toHaveTextContent(
      /word “meow”/i,
    )
  })

  it('reveals the all-five-vowels rule after the password meows', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 15').closest('li')).toHaveTextContent(
      /all five vowels/i,
    )
  })

  it('reveals the uppercase-to-lowercase rule after all vowels appear', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 16').closest('li')).toHaveTextContent(
      /start with an uppercase letter and end with a lowercase letter/i,
    )
  })

  it('reveals the tiny-palindrome rule after the password has proper bookends', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 17').closest('li')).toHaveTextContent(
      /three-letter palindrome/i,
    )
  })

  it('reveals the exact special-character rule after a tiny palindrome appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 18').closest('li')).toHaveTextContent(
      /exactly two special characters/i,
    )
  })

  it('reveals the prime-number rule after the special count passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 19').closest('li')).toHaveTextContent(
      /digits.*form a prime number/i,
    )
  })

  it('reveals the 37-character rule after the digits form a prime', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 20').closest('li')).toHaveTextContent(
      /exactly 37 characters/i,
    )
  })

  it('moves into Karamel Has No Mercy after twenty rules pass', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(
      getPasswordInput(),
      thirtyRulePassword.replace('0037', '0307'),
    )

    expect(
      screen.getByRole('heading', { name: /Karamel Has No Mercy/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Karamel becomes the final boss/i }),
    ).toHaveAttribute('src', '/karamel-no-mercy.webp')
    expect(screen.getByText('Rule 21').closest('li')).toHaveTextContent(
      /non-decreasing order/i,
    )
    expect(screen.getByRole('status')).toHaveTextContent(
      /Karamel Has No Mercy unlocked.*Rule 21 revealed/i,
    )
  })

  it('reveals the purr rule after the digits line up', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 22').closest('li')).toHaveTextContent(
      /word “purr”/i,
    )
  })

  it('reveals the gold-symbol rule after Karamel hears a purr', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 23').closest('li')).toHaveTextContent(
      /gold.*Au.*case-sensitive/i,
    )
  })

  it('reveals the alphabet-run rule after finding gold', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 24').closest('li')).toHaveTextContent(
      /three consecutive alphabet letters/i,
    )
  })

  it('reveals the exact vowel-count rule after an alphabet run appears', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 25').closest('li')).toHaveTextContent(
      /exactly 11 vowels/i,
    )
  })

  it('reveals Karamel’s exact letter-a rule after the vowel count passes', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 26').closest('li')).toHaveTextContent(
      /exactly five.*letter “a”/i,
    )
  })

  it('reveals the self-aware length rule after five letter-a characters appear', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 27').closest('li')).toHaveTextContent(
      /contain its own length.*37/i,
    )
  })

  it('reveals the unique-specials rule after the password knows its length', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 28').closest('li')).toHaveTextContent(
      /two special characters must be different/i,
    )
  })

  it('reveals the matching-bookends rule after the specials differ', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 29').closest('li')).toHaveTextContent(
      /first and last character.*same letter/i,
    )
  })

  it('reveals Karamel’s final ordering rule after the bookends match', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(screen.getByText('Rule 30').closest('li')).toHaveTextContent(
      /cat.*fish.*meow.*purr.*in that exact order/i,
    )
  })

  it('celebrates with Karamel as soon as all thirty rules pass', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    await user.type(getPasswordInput(), thirtyRulePassword)

    expect(
      screen.getByRole('heading', { name: /password accepted/i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/all thirty rules passed/i)).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: /Karamel.*password champion/i }),
    ).toBeInTheDocument()
    expect(getPasswordRuleItems()).toHaveLength(30)
    expect(
      getPasswordRuleItems().every((ruleItem) =>
        ruleItem.textContent?.includes('Passed'),
      ),
    ).toBe(true)
  })

  it('withdraws completion while keeping all revealed rules when an edit breaks one', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    const input = getPasswordInput()
    await user.type(input, thirtyRulePassword)
    await user.clear(input)
    await user.type(input, thirtyRulePassword.replace('purr', 'bark'))

    expect(getPasswordRuleItems()).toHaveLength(30)
    expect(screen.getByText('Rule 22').closest('li')).toHaveTextContent(
      /not yet/i,
    )
    expect(
      screen.queryByRole('heading', { name: /password accepted/i }),
    ).not.toBeInTheDocument()
  })

  it('keeps revealed rules visible and revalidates them when one breaks', async () => {
    const user = userEvent.setup()
    renderPasswordGame()

    const input = getPasswordInput()
    await user.type(input, 'Acat19!januaryVfishmeowmeow')
    await user.clear(input)
    await user.type(input, 'Acat!januaryVfishmeowmeow')

    expect(getPasswordRuleItems()).toHaveLength(11)
    expect(screen.getByText('Rule 2').closest('li')).toHaveTextContent(
      /not yet/i,
    )
    expect(
      screen.queryByRole('heading', { name: /password accepted/i }),
    ).not.toBeInTheDocument()
  })
})
