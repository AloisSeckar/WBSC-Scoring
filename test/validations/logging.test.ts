import { afterEach, expect, test, vi } from 'vitest'
import { log } from '#imports'
import { importInputFromLib } from '../../app/utils/wbsc-json'
import { drawBackground } from '../../app/utils/wbsc-output'
import { processAction } from '../../app/utils/wbsc-processor'
import { useEvalStore } from '../../app/composables/useEvalStore'
import { useInputStore } from '../../app/composables/useInputStore'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

test('empty input logs scoring steps at debug and warns with the validation reason', () => {
  const debug = vi.spyOn(log, 'debug')
  const info = vi.spyOn(log, 'info')
  const warn = vi.spyOn(log, 'warn').mockImplementation(() => {})
  useInputStore().$reset()

  processAction()

  expect(debug).toHaveBeenCalledWith('Validating data')
  expect(info).not.toHaveBeenCalled()
  expect(warn).toHaveBeenCalledWith('Action validation failed:', useEvalStore().errorText)
})

test('a missing canvas context identifies the drawing step', () => {
  const error = vi.spyOn(log, 'error').mockImplementation(() => {})
  drawBackground(1)
  expect(error).toHaveBeenCalledWith('Cannot render background: canvas context is missing.')
})

test('a failed library request reports the HTTP status before parsing', async () => {
  const error = vi.spyOn(log, 'error').mockImplementation(() => {})
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Unavailable', { status: 503 })))

  await importInputFromLib('example')

  expect(error).toHaveBeenCalledWith('Cannot load library action: HTTP 503.')
})

test('malformed library JSON warns without logging the input', async () => {
  const warn = vi.spyOn(log, 'warn').mockImplementation(() => {})
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('private example')))

  await importInputFromLib('example')

  expect(warn.mock.calls).toEqual([['Cannot import actions from library: invalid JSON.']])
})
