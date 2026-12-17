import assert from 'node:assert/strict'
import {test} from 'node:test'
import {organizationTheme} from '../../shared/organizations.ts'

test('each facility uses its approved identity even with its older Sanity colors', () => {
  for (const [facility, oldLight, oldDark, light, dark] of [
    ['organization-hollyhock', '#FCC200', '#C38500', '#E0A8B5', '#B36C8F'],
    ['organization-gallery', '#D4C3FF', '#5C489D', '#FCC200', '#C38500'],
    ['organization-arts', '#F2DBDF', '#B36C8F', '#E0A8B5', '#B36C8F'],
    ['organization.hollyhock', '#fcc200', '#c38500', '#E0A8B5', '#B36C8F'],
    ['Arts Center & Junior Arts Center', '#F2DBDF', '#B36C8F', '#E0A8B5', '#B36C8F'],
  ]) {
    const theme = organizationTheme({light: oldLight, dark: oldDark}, facility)
    assert.deepEqual({light: theme.light, dark: theme.dark}, {light, dark})
  }
})

test('custom colors remain editable for facility and non-facility organizations', () => {
  const current = {light: '#123456', dark: '#654321'}
  for (const id of [
    'organization-theatre',
    'organization-hollyhock',
    'organization-gallery',
    'organization-arts',
  ]) {
    const theme = organizationTheme(current, id)
    assert.deepEqual({light: theme.light, dark: theme.dark}, current)
  }
})
