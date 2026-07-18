import { useEffect, useState } from 'react'
import { createSearchParams, Link, useSearchParams } from 'react-router-dom'

import type { Language } from '../../i18n/language'
import { translations } from '../../i18n/translations'
import { logger } from '../../platform/browserLogger'
import { getBrowserStorage } from '../../platform/browserStorage'
import { Karamel } from '../../ui/Karamel'
import {
  cloudCatalog,
  getCloudCategory,
  isCloudCategoryId,
  isCloudProviderId,
  type CloudCategoryId,
  type CloudProviderId,
} from './cloudCatalog'
import {
  exploreCloudCategory,
  resetCloudAtlasProgress,
  startCloudAtlasProgress,
} from './cloudProgress'

const focusRing =
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300 focus-visible:ring-offset-4 focus-visible:ring-offset-cream'

export function CloudAtlasPage({ language }: Readonly<{ language: Language }>) {
  const copy = translations[language].cloudAtlas
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedCategory = searchParams.get('category')
  const requestedProvider = searchParams.get('provider')
  const categoryId = isCloudCategoryId(requestedCategory)
    ? requestedCategory
    : 'compute'
  const providerId = isCloudProviderId(requestedProvider)
    ? requestedProvider
    : 'aws'
  const category = getCloudCategory(categoryId)
  const categoryCopy = copy.categories[category.id]
  const storage = getBrowserStorage()
  const [exploredCategories, setExploredCategories] = useState(() =>
    startCloudAtlasProgress(storage, categoryId),
  )

  useEffect(() => {
    logger.info('cloud_atlas_opened')
  }, [])

  function changeProvider(provider: CloudProviderId) {
    const next = new URLSearchParams(searchParams)
    next.set('category', categoryId)
    next.set('provider', provider)
    setSearchParams(next)
    logger.info('cloud_provider_toggled', { provider })
  }

  function categoryUrl(nextCategory: CloudCategoryId) {
    return {
      pathname: '/cloud-cheatsheet',
      search: createSearchParams({
        category: nextCategory,
        provider: providerId,
      }).toString(),
    }
  }

  function resetProgress() {
    setExploredCategories(resetCloudAtlasProgress(storage, categoryId))
    logger.info('cloud_progress_reset', { category: categoryId })
  }

  function selectCategory(nextCategory: CloudCategoryId) {
    setExploredCategories((current) =>
      exploreCloudCategory(storage, current, nextCategory),
    )
    logger.info('cloud_category_selected', { category: nextCategory })
  }

  const guideMessage =
    exploredCategories.length === cloudCatalog.length
      ? copy.guideComplete
      : exploredCategories.length >= 5
        ? copy.guideHalfway
        : copy.guide

  function architectureNode(nodeId: CloudCategoryId) {
    const node = getCloudCategory(nodeId)
    const index = cloudCatalog.findIndex((candidate) => candidate.id === nodeId)

    return (
      <Link
        key={node.id}
        to={categoryUrl(node.id)}
        onClick={() => selectCategory(node.id)}
        aria-label={copy.openInArchitecture(
          copy.categories[node.id].title,
          copy.providerNames[providerId],
        )}
        className={`${focusRing} group relative block w-full rounded-2xl border-2 p-4 text-ink transition hover:-translate-y-1 motion-reduce:transform-none ${
          node.id === categoryId
            ? 'border-lemon bg-lemon shadow-[4px_4px_0_#a8ebcf]'
            : 'border-white bg-white shadow-[4px_4px_0_#7450e8]'
        }`}
      >
        <span className="text-xs font-black tracking-[0.12em] text-violet uppercase">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="mt-2 block font-display text-lg leading-tight font-black">
          <img
            src={node.icons[providerId]}
            alt=""
            className="mr-2 inline-block size-7 align-middle"
          />
          {copy.categories[node.id].title}
        </span>
        <span className="mt-2 block text-xs leading-snug font-bold text-ink/60">
          {node.services[providerId]
            .slice(0, 2)
            .map((service) => service.name)
            .join(' · ')}
        </span>
      </Link>
    )
  }

  function architectureStage(title: string, serviceNames: readonly string[]) {
    const networking = getCloudCategory('networking')

    return (
      <Link
        to={categoryUrl('networking')}
        onClick={() => selectCategory('networking')}
        aria-label={copy.openInArchitecture(
          copy.categories.networking.title,
          copy.providerNames[providerId],
        )}
        className={`${focusRing} group block h-full rounded-2xl border-2 p-4 text-ink transition hover:-translate-y-1 motion-reduce:transform-none ${
          categoryId === 'networking'
            ? 'border-lemon bg-lemon shadow-[4px_4px_0_#a8ebcf]'
            : 'border-white bg-white shadow-[4px_4px_0_#7450e8]'
        }`}
      >
        <span className="block text-xs font-black tracking-[0.12em] text-violet uppercase">
          {copy.architectureGroups.edge}
        </span>
        <span className="mt-2 block font-display text-lg leading-tight font-black">
          <img
            src={networking.icons[providerId]}
            alt=""
            className="mr-2 inline-block size-7 align-middle"
          />
          {title}
        </span>
        <span className="mt-2 block text-xs leading-snug font-bold text-ink/60">
          {serviceNames.join(' · ')}
        </span>
      </Link>
    )
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-20">
      <Link
        to="/"
        className={`${focusRing} inline-flex rounded-lg font-black text-ink`}
      >
        ← {copy.backToArcade}
      </Link>

      <section className="mt-10 grid items-center gap-8 lg:grid-cols-[1fr_18rem]">
        <div>
          <p className="inline-flex rotate-[-1deg] rounded-full border-2 border-ink bg-lemon px-4 py-2 text-xs font-black tracking-[0.16em] uppercase shadow-[3px_3px_0_#2d1b29]">
            {copy.badge}
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[0.95] font-black tracking-tight text-ink sm:text-7xl">
            {copy.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-semibold text-ink/65 sm:text-xl">
            {copy.subtitle}
          </p>
          <p className="mt-4 text-sm font-bold text-ink/50">
            {copy.lastReviewed}
          </p>
        </div>
        <div className="relative flex items-center gap-3 rounded-[2rem] border-2 border-ink bg-mint p-4 shadow-[6px_7px_0_#2d1b29] lg:block lg:p-5">
          <Karamel className="h-24 w-24 shrink-0 lg:mx-auto lg:h-40 lg:w-40" />
          <p className="rounded-2xl bg-white p-3 text-center font-black lg:mt-3">
            {guideMessage}
          </p>
        </div>
      </section>

      <section
        className="mt-12"
        aria-label={copy.progress(
          exploredCategories.length,
          cloudCatalog.length,
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-black">
            {copy.progress(exploredCategories.length, cloudCatalog.length)}
          </p>
          <button
            type="button"
            onClick={resetProgress}
            className={`${focusRing} rounded-full px-3 py-2 text-sm font-bold text-ink/60`}
          >
            {copy.reset}
          </button>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-white">
          <div
            className="h-full bg-violet transition-[width] motion-reduce:transition-none"
            style={{
              width: `${(exploredCategories.length / cloudCatalog.length) * 100}%`,
            }}
          />
        </div>
      </section>

      <nav
        aria-label={copy.cloudCategoriesLabel}
        className="mt-10 flex gap-2 overflow-x-auto pb-3 sm:flex-wrap sm:overflow-visible"
      >
        {cloudCatalog.map((candidate) => (
          <Link
            key={candidate.id}
            to={categoryUrl(candidate.id)}
            onClick={() => selectCategory(candidate.id)}
            aria-current={candidate.id === categoryId ? 'page' : undefined}
            className={`${focusRing} shrink-0 rounded-full border-2 border-ink px-4 py-2 text-sm font-black shadow-[2px_2px_0_#2d1b29] transition hover:-translate-y-0.5 motion-reduce:transform-none ${
              candidate.id === categoryId
                ? 'bg-violet text-white'
                : 'bg-white text-ink'
            }`}
          >
            {copy.categories[candidate.id].title}
          </Link>
        ))}
      </nav>

      <section
        aria-labelledby="architecture-heading"
        className="mt-8 overflow-hidden rounded-[2rem] border-2 border-ink bg-ink p-5 text-white shadow-[7px_8px_0_#7450e8] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="architecture-heading"
            className="font-display text-3xl font-black"
          >
            {copy.architectureView}
          </h2>
          <div
            role="radiogroup"
            aria-label={copy.providerView}
            className="flex rounded-full border-2 border-white bg-white p-1 text-ink"
          >
            {(['aws', 'gcp'] as const).map((provider) => (
              <button
                key={provider}
                type="button"
                role="radio"
                aria-checked={providerId === provider}
                onClick={() => changeProvider(provider)}
                className={`${focusRing} rounded-full px-4 py-2 text-sm font-black ${
                  providerId === provider ? 'bg-lemon' : 'bg-white'
                }`}
              >
                {copy.providerNames[provider]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-dashed border-white/40 bg-white/5 p-3">
          <p className="mb-3 text-xs font-black tracking-[0.15em] text-lemon uppercase">
            {copy.architectureGroups.security} ·{' '}
            {copy.architectureGroups.crossCutting}
          </p>
          {architectureNode('security')}
        </div>

        <div className="my-3 text-center text-2xl" aria-hidden="true">
          ↕
        </div>

        <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_2fr_auto_2fr]">
          {architectureStage(
            copy.architectureGroups.dnsCdn,
            getCloudCategory('networking')
              .services[providerId].slice(3, 5)
              .map((service) => service.name),
          )}
          <span aria-hidden="true" className="grid place-items-center text-3xl">
            <span className="lg:hidden">↓</span>
            <span className="hidden lg:inline">→</span>
          </span>
          {architectureStage(
            copy.architectureGroups.apiLoadBalancing,
            getCloudCategory('networking')
              .services[providerId].slice(1, 3)
              .map((service) => service.name),
          )}
          <span aria-hidden="true" className="grid place-items-center text-3xl">
            <span className="lg:hidden">↓</span>
            <span className="hidden lg:inline">→</span>
          </span>
          <div className="rounded-3xl border border-white/20 bg-white/5 p-3">
            <p className="mb-3 text-xs font-black tracking-[0.15em] text-mint uppercase">
              {copy.architectureGroups.runtimes}
            </p>
            <div className="grid gap-3">
              {architectureNode('compute')}
              {architectureNode('serverless')}
              {architectureNode('containers')}
            </div>
          </div>
          <span aria-hidden="true" className="grid place-items-center text-3xl">
            <span className="lg:hidden">↓</span>
            <span className="hidden lg:inline">→</span>
          </span>
          <div className="rounded-3xl border border-white/20 bg-white/5 p-3">
            <p className="mb-3 text-xs font-black tracking-[0.15em] text-mint uppercase">
              {copy.architectureGroups.data}
            </p>
            <div className="grid gap-3">
              {architectureNode('relational-databases')}
              {architectureNode('nosql')}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-dashed border-white/40 bg-white/5 p-3">
            <p className="mb-3 text-xs font-black tracking-[0.15em] text-lemon uppercase">
              ↳ {copy.architectureGroups.async}
            </p>
            {architectureNode('messaging')}
          </div>
          <div className="rounded-3xl border border-dashed border-white/40 bg-white/5 p-3">
            <p className="mb-3 text-xs font-black tracking-[0.15em] text-lemon uppercase">
              ↳ {copy.architectureGroups.storageBranch}
            </p>
            {architectureNode('object-storage')}
          </div>
        </div>

        <div className="my-3 text-center text-2xl" aria-hidden="true">
          ↕
        </div>

        <div className="rounded-3xl border border-dashed border-white/40 bg-white/5 p-3">
          <p className="mb-3 text-xs font-black tracking-[0.15em] text-lemon uppercase">
            {copy.architectureGroups.observability} ·{' '}
            {copy.architectureGroups.crossCutting}
          </p>
          {architectureNode('observability')}
        </div>
      </section>

      <section className="mt-12 rounded-[2rem] border-2 border-ink bg-white p-6 shadow-[7px_8px_0_#2d1b29] sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black tracking-[0.18em] text-violet uppercase">
              {copy.sameJob}
            </p>
            <h2 className="mt-2 font-display text-3xl font-black tracking-tight sm:text-5xl">
              {categoryCopy.title}
            </h2>
            <p className="mt-4 max-w-3xl text-lg font-semibold text-ink/65">
              {categoryCopy.purpose}
            </p>
          </div>
          <span className="rounded-full border-2 border-ink bg-mint px-4 py-2 text-sm font-black shadow-[2px_2px_0_#2d1b29]">
            {copy.relationshipLabels[category.relationship]}
          </span>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {(['aws', 'gcp'] as const).map((provider) => (
            <article
              key={provider}
              className={`rounded-3xl border-2 border-ink p-5 ${
                provider === 'aws' ? 'bg-caramel-light/45' : 'bg-violet-soft/55'
              }`}
            >
              <h3 className="flex items-center gap-3 font-display text-2xl font-black">
                <img
                  src={category.icons[provider]}
                  alt=""
                  className="size-10"
                />
                {copy.providerNames[provider]}
              </h3>
              <p className="mt-4 text-xs font-black tracking-[0.14em] text-violet uppercase">
                {copy.bestFit}
              </p>
              <p className="mt-1 font-semibold text-ink/70">
                {categoryCopy.bestFor[provider]}
              </p>
              <ul className="mt-4 space-y-3">
                {category.services[provider].map((service) => (
                  <li key={service.name}>
                    <a
                      href={service.docsUrl}
                      className={`${focusRing} flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 font-black transition hover:-translate-y-0.5 motion-reduce:transform-none`}
                    >
                      {service.name}
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only">
                        · {copy.officialDocumentation}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <dl className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-cream p-5">
            <dt className="text-xs font-black tracking-[0.16em] text-violet uppercase">
              {copy.keyDifference}
            </dt>
            <dd className="mt-2 font-semibold text-ink/70">
              {categoryCopy.difference}
            </dd>
          </div>
          <div className="rounded-2xl bg-cream p-5">
            <dt className="text-xs font-black tracking-[0.16em] text-violet uppercase">
              {copy.billingDrivers}
            </dt>
            <dd className="mt-2 font-semibold text-ink/70">
              {categoryCopy.billing}
            </dd>
          </div>
        </dl>

        <p className="mt-5 rounded-2xl border-2 border-ink bg-lemon px-5 py-4 font-black">
          <span className="mr-2 text-xs tracking-[0.14em] uppercase">
            {copy.memoryHook}:
          </span>
          {categoryCopy.memory}
        </p>
      </section>

      <aside className="mt-10 rounded-3xl border-2 border-ink/15 bg-white/65 p-5 text-sm font-semibold text-ink/65">
        <p>{copy.sourceNote}</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <a
            href="https://docs.cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison"
            className={`${focusRing} rounded-md font-black text-violet underline decoration-2 underline-offset-4`}
          >
            {copy.providerComparison} ↗
          </a>
          <a
            href="https://calculator.aws/"
            className={`${focusRing} rounded-md font-black text-violet underline decoration-2 underline-offset-4`}
          >
            {copy.pricingCalculator(copy.providerNames.aws)} ↗
          </a>
          <a
            href="https://cloud.google.com/products/calculator"
            className={`${focusRing} rounded-md font-black text-violet underline decoration-2 underline-offset-4`}
          >
            {copy.pricingCalculator(copy.providerNames.gcp)} ↗
          </a>
        </div>
      </aside>
    </main>
  )
}
