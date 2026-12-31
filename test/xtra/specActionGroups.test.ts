import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import WBSCInputSituation from '../../app/components/WBSCInputSituation.vue'
import {
  groupGUIOptions,
  renderBatterSpecificActionOptions,
  renderRunnerSpecificActionOptions,
} from '../../app/utils/wbsc-gui'
import { getEmptyAction } from '../../app/utils/wbsc-input'
import { inputB, inputR1 } from '../../app/utils/wbsc-constants'
import { useT } from '../../app/composables/useTranslation'

test('groupGUIOptions preserves group order for batter GroundOut actions', () => {
  const groups = groupGUIOptions(renderBatterSpecificActionOptions('GroundOut'))
  const bOut = useT('editor.action.batterOut')
  const bSafe = useT('editor.action.batterSafe')

  expect([...groups.keys()]).toEqual([bOut, bSafe])
  expect(groups.get(bOut)?.map(opt => opt.value)).toEqual(['GO', 'GOB', 'GDP', 'GDPB'])
  expect(groups.get(bSafe)?.map(opt => opt.value)).toEqual(['GDPO', 'GDPE'])
})

test('groupGUIOptions groups runner Steal/CS actions by safe and out', () => {
  const groups = groupGUIOptions(renderRunnerSpecificActionOptions('ste', inputR1))
  const rSafe = useT('editor.action.runnerSafe')
  const rOut = useT('editor.action.runnerOut')

  expect([...groups.keys()]).toEqual([rSafe, rOut])
  expect(groups.get(rSafe)?.map(opt => opt.value)).toContain('SB')
  expect(groups.get(rOut)?.map(opt => opt.value)).toEqual(['CSO', 'PO', 'POCS'])
})

test('WBSCInputSituation renders optgroup elements for batter spec actions', async () => {
  const action = ref(getEmptyAction(inputB))
  const wrapper = await mountSuspended(WBSCInputSituation, {
    props: {
      group: inputB,
      modelValue: action.value,
    },
  })

  expect(wrapper.findAll(`#${inputB}-spec-action optgroup`)).toHaveLength(0)

  await wrapper.find(`#${inputB}-base-action`).setValue('StrikeOut')
  const optgroups = wrapper.findAll(`#${inputB}-spec-action optgroup`)

  expect(optgroups.map(group => group.attributes('label'))).toEqual([
    useT('editor.action.batterOut'),
    useT('editor.action.batterSafe'),
  ])
  expect(optgroups[0]?.findAll('option').map(opt => opt.attributes('value'))).toContain('KS')
  expect(optgroups[1]?.findAll('option').map(opt => opt.attributes('value'))).toContain('KSET')
  expect(action.value.specAction).toBe('KS')
})

test('WBSCInputSituation renders optgroup elements for runner spec actions', async () => {
  const action = ref(getEmptyAction(inputR1))
  const wrapper = await mountSuspended(WBSCInputSituation, {
    props: {
      group: inputR1,
      modelValue: action.value,
    },
  })

  await wrapper.find(`#${inputR1}-base-action`).setValue('ste')
  const optgroups = wrapper.findAll(`#${inputR1}-spec-action optgroup`)

  expect(optgroups.map(group => group.attributes('label'))).toEqual([
    useT('editor.action.runnerSafe'),
    useT('editor.action.runnerOut'),
  ])
  expect(optgroups[0]?.findAll('option').map(opt => opt.attributes('value'))).toContain('SB')
  expect(optgroups[1]?.findAll('option').map(opt => opt.attributes('value'))).toEqual(['CSO', 'PO', 'POCS'])
  expect(action.value.specAction).toBe('SB')
})

test('WBSCInputSituation updates optgroups when switching or clearing base action', async () => {
  const action = ref(getEmptyAction(inputB))
  const wrapper = await mountSuspended(WBSCInputSituation, {
    props: {
      group: inputB,
      modelValue: action.value,
    },
  })

  await wrapper.find(`#${inputB}-base-action`).setValue('GroundOut')
  const groundOutGroups = wrapper.findAll(`#${inputB}-spec-action optgroup`)
  expect(groundOutGroups.map(group => group.attributes('label'))).toEqual([
    useT('editor.action.batterOut'),
    useT('editor.action.batterSafe'),
  ])
  expect(groundOutGroups[0]?.findAll('option').map(opt => opt.attributes('value'))).toEqual(['GO', 'GOB', 'GDP', 'GDPB'])
  expect(groundOutGroups[1]?.findAll('option').map(opt => opt.attributes('value'))).toEqual(['GDPO', 'GDPE'])

  await wrapper.find(`#${inputB}-base-action`).setValue('')
  expect(wrapper.findAll(`#${inputB}-spec-action optgroup`)).toHaveLength(0)
  expect(action.value.specAction).toBe('')
})
