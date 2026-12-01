// Run with "sanity exec scripts/merge-subtitles-into-titles.cjs --with-user-token" from studio.
// Set BARNSDALL_TITLE_BACKUP to a new private file path to apply the migration.
const assert = require('node:assert/strict')
const console = require('node:console')
const fs = require('node:fs')
const process = require('node:process')
const {getCliClient} = require('sanity/cli')

const client = getCliClient({apiVersion: '2026-10-23', perspective: 'raw', useCdn: false})
const documentFields = '_id, _rev, _type, title, subtitle, slug'
const remainingSubtitles = `*[_type in ["article", "event", "page", "place"] && defined(subtitle)]`

function mergedTitle(doc) {
  assert.equal(typeof doc.subtitle, 'string', `Invalid subtitle on ${doc._id}`)
  const subtitle = doc.subtitle.trim()
  if (!subtitle) return doc.title

  const title = doc.title?.trim()
  if (!title) return subtitle
  return title.endsWith(`: ${subtitle}`) ? title : `${title.replace(/:$/, '')}: ${subtitle}`
}

async function run() {
  const docs = await client.fetch(`${remainingSubtitles} | order(_id){${documentFields}}`)
  const titles = new Map(docs.map((doc) => [doc._id, mergedTitle(doc)]))
  const backup = process.env.BARNSDALL_TITLE_BACKUP
  if (backup && docs.length) {
    fs.writeFileSync(backup, JSON.stringify(docs, null, 2), {flag: 'wx', mode: 0o600})
    const transaction = client.transaction()
    for (const doc of docs) {
      transaction.patch(doc._id, (patch) => {
        const title = titles.get(doc._id)
        const guarded = patch.ifRevisionId(doc._rev).unset(['subtitle'])
        return title !== doc.title ? guarded.set({title}) : guarded
      })
    }
    await transaction.commit({visibility: 'sync'})

    const updated = await client.fetch(`*[_id in $ids]{${documentFields}}`, {
      ids: [...titles.keys()],
    })
    assert.equal(updated.length, docs.length)
    for (const doc of updated) {
      assert.equal(doc.title, titles.get(doc._id))
      assert.equal(doc.subtitle, null)
      assert.deepEqual(doc.slug, docs.find(({_id}) => _id === doc._id).slug)
    }
    assert.equal(await client.fetch(`count(${remainingSubtitles})`), 0)
  }
  console.log(
    JSON.stringify({applied: Boolean(backup), titles: Object.fromEntries(titles)}, null, 2),
  )
}

run().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
