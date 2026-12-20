import type { ReactNode } from 'react'
import { TICKET_COST } from '../../shared/tombala'

export function Welcome({
  tr,
  balls,
  children,
}: {
  tr: boolean
  balls: ReactNode
  children: ReactNode
}) {
  const steps = tr
    ? [
        [
          'Kartlarını seç',
          '300 Karamelira ile başla. Her tur 1, 2 veya 3 kart al.',
        ],
        [
          'Son üç sayıyı takip et',
          'Çıkan sayılara kartlarında dokun. Aynı sayı birden fazla karttaysa her birinde işaretle.',
        ],
        [
          'Tombala yap!',
          'Bir karttaki 15 sayıyı ilk sen işaretle, kasayı kazan. 10 turun sonunda en çok Karamelira kimdeyse oyunu o kazanır.',
        ],
      ]
    : [
        [
          'Pick your cards',
          'Start with 300 Karamelira. Buy one, two or three cards each round.',
        ],
        [
          'Watch the last three calls',
          'Tap the matching numbers on your cards. If a number appears on several cards, mark it on each one.',
        ],
        [
          'Win the pot!',
          'Be first to mark all 15 numbers on one card to win the pot. The player with the most Karamelira after 10 rounds wins the match.',
        ],
      ]
  const faq = tr
    ? [
        [
          'Tek başıma veya arkadaşlarımla nasıl oynarım?',
          'Oda kodunu boş bırakıp oda kur. Tek başına oynamak için bot ekle. Arkadaşlarına davet bağlantısını veya oda kodunu gönder. Botlarla birlikte en fazla 8 kişi oynayabilir.',
        ],
        [
          'Bir sayıyı kaçırırsam ne olur?',
          'Örneğin 12, 34 ve 56 çekildiyse üçünü de işaretleyebilirsin. Yeni sayı açılınca 12 artık işaretlenemez. 12’yi kaçırdığın kart o tur için elenir. Tüm kartların elenirse oklarla diğer oyuncuları izleyebilirsin.',
        ],
        [
          'Karamelira nasıl kullanılır?',
          'Karamelira yalnızca oyunda geçer. Kart ücretleri kasaya gider. Gelecek her tur için 10 Karamelira ayrılır. Birden fazla kazanan kasayı paylaşır. Kazanan çıkmazsa kart ücretleri iade edilir.',
        ],
        [
          'Kart seçiminde süre dolarsa ne olur?',
          '20 saniyede seçimini tamamlamazsan ilk seçtiğin kartı alırsın. Hiç seçmediysen rastgele bir kart gelir. İki durumda da yalnızca 10 Karamelira ödersin.',
        ],
        [
          'Sayıları kim çeker?',
          'Normalde oda sahibi sayı çeker. Beş saniyelik hatırlatma süre sınırı değildir. Oda sahibi maçtan önce her tur farklı bir oyuncunun sayı çekmesini seçebilir veya otomatik çekilişi açabilir. Kart seçimi ve işaretleme de ayrı ayrı otomatikleştirilebilir.',
        ],
      ]
    : [
        [
          'How do I play solo or with friends?',
          'Leave the room code blank to create a room. Add a bot to play solo, or share your invite link or room code with friends. Up to eight players can join, including bots.',
        ],
        [
          'What if I miss a number?',
          'If the last calls were 12, 34 and 56, you can mark any of them. Once the next number appears, you can no longer mark 12. A card missing that mark is out for the round. If all your cards are out, use the arrows to watch other players.',
        ],
        [
          'How does Karamelira work?',
          'Karamelira is only used in the game. Card purchases fund the pot. You keep 10 Karamelira for each future round. Tied winners split the pot. If nobody wins, everyone gets their card fees back.',
        ],
        [
          'What if I run out of time to pick cards?',
          'If you haven’t finished after 20 seconds, you get your first pick or a random card if you haven’t picked one. Either way you pay just 10 Karamelira.',
        ],
        [
          'Who draws the numbers?',
          'The host draws by default. You can still mark numbers after the five-second reminder. Before a match, the host can rotate callers each round or schedule automatic draws. Automatic card selection and marking are separate options.',
        ],
      ]
  return (
    <>
      <section className="tb-felt tb-welcome">
        <div className="tb-welcome-title">
          <div>
            <h2>{tr ? 'Yılbaşı tombalası' : 'New Year’s Bingo'}</h2>
            <p>
              {tr
                ? '10 tur · Arkadaşlarla ya da botlarla'
                : '10 rounds · With friends or bots'}
            </p>
          </div>
          {balls}
        </div>
        <ol aria-label={tr ? 'Nasıl oynanır?' : 'How to play'}>
          {steps.map(([title, text], i) => (
            <li key={title}>
              <b aria-hidden="true">{i + 1}</b>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
                {i === 0 && (
                  <div className="tb-prices">
                    {[1, 2, 3].map((n) => (
                      <span key={n}>
                        {n} {tr ? 'kart' : n === 1 ? 'card' : 'cards'} ·{' '}
                        <strong>{TICKET_COST[n]}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        {children}
      </section>
      <section className="tb-faq tb-paper">
        <h2>{tr ? 'Sık sorulan sorular' : 'Frequently asked questions'}</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </>
  )
}
