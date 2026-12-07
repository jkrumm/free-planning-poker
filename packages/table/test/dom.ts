/**
 * A DOM for one test file, registered when first imported: a test imports it before anything that imports React
 * (react-dom reads what the page supports as it loads) and unregisters in `afterAll`.
 */
import { GlobalRegistrator } from '@happy-dom/global-registrator'
import { installDomShims } from 'basalt-ui/testing'

function registerDom(): void {
  if (!GlobalRegistrator.isRegistered) GlobalRegistrator.register({ url: 'http://test.example/' })
  installDomShims()
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
}

export const unregisterDom = (): Promise<void> => GlobalRegistrator.unregister()

registerDom()
