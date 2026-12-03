import Link from './route-link'
import type {ContentEntry, InterfaceText} from '@/lib/content'
import {archiveEntries, archiveYears, eventDay, eventMonths, readableMonth} from '@/lib/event-filters'
import {ListingGrid} from './listing-card'
import {QuoteBand} from './quote-band'
import {ListingFilter} from './listing-filter'

export type ListingParams = {
  period?: string
  year?: string
  organization?: string
  page?: string
}
export function listingUrl(path: string, params: ListingParams) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params))
    if (typeof value === 'string' && value) query.set(key, value)
  return query.size ? path + '?' + query : path
}
export function EventsBrowser({
  events,
  params,
  text,
}: {
  events: ContentEntry[]
  params: ListingParams
  text: InterfaceText
}) {
  const today = eventDay(new Date().toISOString())!
  const archive = params.period === 'archive'
  const page = Math.max(1, Math.min(200, parseInt(params.page || '1') || 1))
  const count = page * 2
  const organizations = [...new Set(events.flatMap((event) => event.organization || []))].sort()
  const org = organizations.includes(params.organization || '') ? params.organization! : ''
  const filtered = org ? events.filter((event) => event.organization === org) : events
  const years = archive ? archiveYears(events, today) : []
  const year = years.find((value) => value === params.year) ?? years[0]
  const groups = archive ? [] : eventMonths(filtered, today, false, count + 1)
  const cards = year ? archiveEntries(filtered, today, year) : []
  const archiveLimit = page * 12
  const href = (change: ListingParams) =>
    listingUrl('/whats-on', {
      period: archive ? 'archive' : undefined,
      organization: org,
      year,
      ...change,
    })
  const months = groups.slice(0, count).map(([key, entries]) => (
    <section key={key} className="programme-month">
      <h2>{readableMonth(key)}</h2>
      <ListingGrid entries={entries} />
    </section>
  ))
  const more = cards.length > archiveLimit && (
    <nav className="listing-paging" aria-label="More events">
      <Link className="listing-paging__next" href={href({page: String(page + 1)})} scroll={false}>
        {text.loadMore} »
      </Link>
    </nav>
  )
  const listing = (
    <>
      {cards.length > 0 ? (
        <div className="programme-archive__cards">
          <ListingGrid entries={cards.slice(0, archiveLimit)} />
        </div>
      ) : (
        <p className="listing-empty">{text.noEvents}</p>
      )}
      {more}
    </>
  )
  return (
    <main id="main-content" className="programme listing">
      <header className="listing-head">
        <h1>{text.whatsOn}</h1>
        <nav className="listing-tabs" aria-label="Event views">
          <Link
            href={href({period: undefined, year: undefined})}
            aria-current={!archive ? 'page' : undefined}
          >
            {text.upcoming}
          </Link>
          <Link href={href({period: 'archive'})} aria-current={archive ? 'page' : undefined}>
            {text.archive}
          </Link>
        </nav>
        <ListingFilter
          label={text.organization}
          value={org}
          choices={['', ...organizations].map((value) => ({
            value,
            label: value || text.all,
            href: href({organization: value}),
          }))}
        />
      </header>
      {archive && year ? (
        <div className="programme-archive">
          {years.map((value) => (
            <section key={value} aria-labelledby={`archive-year-${value}`}>
              <h2 id={`archive-year-${value}`} className="programme-archive__year">
                {value === year ? (
                  <span>{value}</span>
                ) : (
                  <Link href={href({year: value}) + `#archive-year-${value}`} prefetch={false}>
                    {value} <span aria-hidden="true">+</span>
                  </Link>
                )}
              </h2>
              {value === year && listing}
            </section>
          ))}
        </div>
      ) : (
        <>
          {months}
          {!groups.length && <p className="listing-empty">{text.noEvents}</p>}
          {!archive && (
            <nav className="listing-paging" aria-label="Event listings">
              <Link href={href({period: 'archive'})}>‹‹ {text.previousEvents}</Link>
              {groups.length > count && (
                <Link
                  className="listing-paging__next"
                  href={href({page: String(page + 1)})}
                  scroll={false}
                >
                  {text.loadMore} »
                </Link>
              )}
            </nav>
          )}
        </>
      )}
      <QuoteBand />
    </main>
  )
}
