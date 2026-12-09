/**
 * A DOM for one test file, registered when first imported: a test imports it before anything that imports React
 * (react-dom reads what the page supports as it loads) and unregisters in `afterAll`.
 */
import { GlobalRegistrator } from '@happy-dom/global-registrator'
import { shortenDomInspection } from '@fpp/test-kit/dom-inspect'
import { installDomShims } from 'basalt-ui/testing'

/** A file registers again before its tests: in one `bun test` process this module loads once, for the first file. */
export function registerDom(): void {
  if (!GlobalRegistrator.isRegistered) GlobalRegistrator.register({ url: 'http://test.example/' })
  installDomShims()
  shortenDomInspection()
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
}

export const unregisterDom = async (): Promise<void> => {
  if (GlobalRegistrator.isRegistered) await GlobalRegistrator.unregister()
}

registerDom()
