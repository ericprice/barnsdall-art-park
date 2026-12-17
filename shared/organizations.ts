// Identity colors are sampled from the supplied interface plates (palette, listings, and News).
const facilityPalette = {
  'organization-hollyhock': {
    current: {light: '#E0A8B5', dark: '#B36C8F'},
    previous: {light: '#FCC200', dark: '#C38500'},
  },
  'organization-gallery': {
    current: {light: '#FCC200', dark: '#C38500'},
    previous: {light: '#D4C3FF', dark: '#5C489D'},
  },
  'organization-arts': {
    current: {light: '#E0A8B5', dark: '#B36C8F'},
    previous: {light: '#F2DBDF', dark: '#B36C8F'},
  },
} as const

export const organizationDocuments = [
  {_id: 'organization-park', title: 'The Park', light: '#99D289', dark: '#458933'},
  {
    _id: 'organization-hollyhock',
    title: 'Hollyhock House',
    ...facilityPalette['organization-hollyhock'].current,
  },
  {
    _id: 'organization-gallery',
    title: 'LA Municipal Art Gallery',
    ...facilityPalette['organization-gallery'].current,
  },
  {_id: 'organization-arts', title: 'Arts Center', ...facilityPalette['organization-arts'].current},
  {_id: 'organization-theatre', title: 'Gallery Theatre', light: '#8E8B55', dark: '#605A4A'},
  {_id: 'organization-foundation', title: 'The Foundation', light: '#99D289', dark: '#458933'},
].map((org) => ({...org, _type: 'organization' as const}))

const legacyOrganizationIds = new Map(
  organizationDocuments.map(({_id}) => [_id.replace('organization-', 'organization.'), _id]),
)

export function publicOrganizationId(id?: string | null) {
  return id ? (legacyOrganizationIds.get(id) ?? id) : undefined
}

// While old records remain available for rollback, offer the old ID only until its public copy exists.
export const currentOrganizationFilter =
  '(!(_id in path("organization.*")) || !(("organization-" + string::split(_id, ".")[1]) in *[_type == "organization"]._id))'

export function hostsDetailPage(organizationId?: string | null) {
  const id = publicOrganizationId(organizationId)
  return id === 'organization-foundation' || id === 'organization-park'
}

export function isExternalStoryUrl(href?: string | null): href is string {
  if (!href || !/^https?:\/\//.test(href)) return false
  try {
    const url = new URL(href)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export type OrganizationTheme = {title: string; light: string; dark: string}
type ThemeProjection = {title?: string | null; light?: string | null; dark?: string | null}
const aliases: Record<string, string> = {
  park: 'park',
  'green-days': 'park',
  olives: 'park',
  grove: 'park',
  'initiative-olive': 'park',
  'the park': 'park',
  landscape: 'park',
  'arts-center': 'arts',
  'student-showcase': 'arts',
  'arts center': 'arts',
  'arts center & junior arts center': 'arts',
  'la municipal art gallery': 'gallery',
  'los angeles municipal art gallery': 'gallery',
  gallery: 'gallery',
  silton: 'gallery',
  lakota: 'gallery',
  theatre: 'theatre',
  ceramics: 'theatre',
  screening: 'theatre',
  rentals: 'theatre',
  'gallery theatre': 'theatre',
  'barnsdall gallery theatre': 'theatre',
  hollyhock: 'hollyhock',
  'hollyhock house': 'hollyhock',
  unesco: 'hollyhock',
}

export function organizationIdFor(name?: string | null) {
  const id = publicOrganizationId(name)
  return organizationDocuments.some((doc) => doc._id === id)
    ? id
    : 'organization-' + (aliases[name?.trim().toLowerCase() || ''] || 'foundation')
}

export function organizationTheme(
  projected?: ThemeProjection | null,
  name?: string | null,
): OrganizationTheme {
  const id = organizationIdFor(name || projected?.title)
  const fallback = organizationDocuments.find((doc) => doc._id === id)!
  // Reconcile saved copies of the old defaults while keeping other editor-set colors.
  const facility = facilityPalette[id as keyof typeof facilityPalette]
  const light = hexColor(projected?.light)
  const dark = hexColor(projected?.dark)
  const usesPreviousDefault =
    facility &&
    light?.toUpperCase() === facility.previous.light &&
    dark?.toUpperCase() === facility.previous.dark
  return {
    title:
      projected?.title ||
      (name && !name.startsWith('organization.') && !name.startsWith('organization-')
        ? name
        : fallback.title),
    light: usesPreviousDefault ? facility.current.light : (light ?? fallback.light),
    dark: usesPreviousDefault ? facility.current.dark : (dark ?? fallback.dark),
  }
}

export function hexColor(value?: string | null) {
  return value && /^#[a-f0-9]{6}$/i.test(value) ? value : undefined
}
