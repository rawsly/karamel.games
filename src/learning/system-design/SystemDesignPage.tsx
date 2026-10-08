import { Link, useSearchParams } from 'react-router-dom'
import type { Language } from '../../i18n/language'
import { designCopy, designTopics } from './catalog'
import './systemDesign.css'

export function SystemDesignPage({
  language,
}: Readonly<{ language: Language }>) {
  const [params] = useSearchParams()
  const topic =
    designTopics.find((item) => item.id === params.get('topic')) ??
    designTopics[0]
  const copy = designCopy[language]
  const [label, title, problem] = topic[language]
  return (
    <main className="design-lab">
      <div className="design-lab-intro">
        <Link to="/" className="design-back">
          ← {copy.back}
        </Link>
        <p className="design-eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p className="design-tagline">{copy.intro}</p>
        <p className="design-subtitle">{copy.subtitle}</p>
        <div className="design-badges">
          <span>{copy.audience}</span>
          <span>{copy.preview}</span>
        </div>
      </div>
      <div className="design-layout">
        <aside className="design-sidebar">
          <p className="design-eyebrow">{copy.topics} / 05</p>
          <nav aria-label={copy.topics}>
            {designTopics.map((item, index) => (
              <Link
                key={item.id}
                to={`/system-design?topic=${item.id}`}
                aria-current={item.id === topic.id ? 'page' : undefined}
              >
                <span className="design-topic-number">0{index + 1}</span>
                <span>{item[language][0]}</span>
                <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </nav>
          <p className="design-sidebar-note">{copy.description}</p>
        </aside>
        <article
          className="design-article"
          aria-labelledby="design-topic-title"
        >
          <header className="design-lesson-header">
            <p className="design-eyebrow">
              {copy.lesson} / {label}
            </p>
            <h2 id="design-topic-title">{title}</h2>
            <div className="design-brief">
              <h3>{copy.brief}</h3>
              <p>{problem}</p>
            </div>
          </header>
          <section
            className="design-visual"
            aria-labelledby="design-visual-title"
          >
            <div className="design-visual-heading">
              <h3 id="design-visual-title">{copy.visual}</h3>
              <span aria-hidden="true">↗</span>
            </div>
            <p>{copy.visualNote}</p>
            <div
              className="design-flow"
              role="img"
              aria-label={`${copy.path}: ${copy.nodes.join(' → ')}`}
            >
              {copy.nodes.map((node, index) => (
                <div className="design-flow-step" key={node}>
                  <div className={`design-node design-node-${index}`}>
                    <span aria-hidden="true">
                      {['◎', '⇄', '▦', '▤'][index]}
                    </span>
                    <strong>{node}</strong>
                    <small aria-hidden="true">0{index + 1}</small>
                  </div>
                  {index < 3 && (
                    <span className="design-arrow" aria-hidden="true">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
          <div className="design-sections">
            {copy.sections.map((section, index) => (
              <section key={section}>
                <span className="design-section-number" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{section}</h3>
                <p>{copy.sectionNotes[index]}</p>
                <span className="design-planned">{copy.soon}</span>
              </section>
            ))}
          </div>
          <section
            className="design-media"
            aria-labelledby="design-media-title"
          >
            <h3 id="design-media-title">{copy.media}</h3>
            <div className="design-media-grid">
              {[
                [copy.storyboard, copy.storyboardNote, '↝'],
                [copy.video, copy.videoNote, '▷'],
              ].map(([heading, note, icon]) => (
                <div className="design-media-slot" key={heading}>
                  <span className="design-media-icon" aria-hidden="true">
                    {icon}
                  </span>
                  <div>
                    <h4>{heading}</h4>
                    <p>{note}</p>
                    <span className="design-planned">{copy.soon}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="design-questions">
            <h3>{copy.question}</h3>
            <ul>
              {copy.prompts.map((prompt) => (
                <li key={prompt}>{prompt}</li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </main>
  )
}
