import { expect, test } from 'vitest'
import { createMockAction } from '../vitestUtils'

import { checkGDP } from '../../app/utils/wbsc-validation'
import { useT } from '../../app/composables/useTranslation'

test('validation should pass - not GDP action', () => {
  const bOutput = createMockAction({
    group: 'input-b',
    specAction: '1B',
    text1: '1B',
    base: 1,
  })
  expect(checkGDP([bOutput])).toBe('')
})

const bGDPOutput = createMockAction({
  group: 'input-b',
  specAction: 'GDP',
  text1: 'GDP',
  base: 1,
})
const r1Output = createMockAction({
  group: 'input-r1',
  specAction: 'GO',
  base: 2,
  targetBase: 2,
  out: true,
})
const r2Output = createMockAction({
  group: 'input-r2',
  specAction: 'GO',
  base: 3,
  targetBase: 3,
  out: true,
})

const bGroundOut = createMockAction({
  group: 'input-b',
  specAction: 'GO',
  text1: '43',
  out: true,
})

test.each([
  ['GO', 'GDP'],
  ['GOB', 'GDPB'],
])('validation should require a double play for %s with a force out', (specAction, play) => {
  const batter = { ...bGroundOut, specAction }
  expect(checkGDP([r1Output, batter])).toBe(useT('editor.validation.requireGDP').replace('%play%', play))
})

test('validation should require GDP for a force out at third with first and second occupied', () => {
  const advance = { ...r1Output, specAction: 'ADV', out: false }
  expect(checkGDP([r2Output, advance, bGroundOut])).toBe(useT('editor.validation.requireGDP').replace('%play%', 'GDP'))
})

test('validation should not require GDP for a tag out or an interrupted play', () => {
  expect(checkGDP([bGroundOut])).toBe('')
  expect(checkGDP([{ ...r1Output, specAction: 'GOT' }, bGroundOut])).toBe('')
  expect(checkGDP([{ ...r1Output, nodp: true }, bGroundOut])).toBe('')
})

test('validation should not suggest GDP for an impossible force out or a fly out', () => {
  expect(checkGDP([r2Output, bGroundOut])).toBe('')
  expect(checkGDP([r1Output, { ...bGroundOut, specAction: 'F' }])).toBe('')
})

test('validation should fail - GDP action with no runner out', () => {
  expect(checkGDP([bGDPOutput])).toBe(useT('editor.validation.missingGDPPlay'))
})

test('validation should pass - GDP action with runner out', () => {
  expect(checkGDP([r1Output, bGDPOutput])).toBe('')
})

const bGDPOOutput = structuredClone(bGDPOutput)
bGDPOOutput.text1 = 'GDPO'

test('validation should fail - GDPO action with only one runner out', () => {
  expect(checkGDP([r1Output, bGDPOOutput])).toBe(useT('editor.validation.missingGDPOPlay'))
})

test('validation should pass - GDPO action with two runners out', () => {
  expect(checkGDP([r2Output, r1Output, bGDPOOutput])).toBe('')
})

test('validation should pass - GDP action with decisive error at runner', () => {
  const r1ErrorOutput = createMockAction({
    group: 'input-r1',
    specAction: 'EF',
    text1: '4E6',
    base: 2,
    out: false,
  })
  expect(checkGDP([r1ErrorOutput, bGDPOutput])).toBe('')
})
