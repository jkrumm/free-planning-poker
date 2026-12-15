/**
 * The site's stylesheet carries the classes of the basalt-ui subpaths that files under `src` import, and no others
 * (basaltAstro's `siteImports`). packages/table imports these three for the landing page's table, so the site names
 * them here: without the first, the Decide values were separate buttons on the landing page (the fuse rules of
 * ButtonGroup were missing from the css). Remove this file when basalt-ui issue_7307 is fixed.
 */
import type { ButtonGroupProps } from 'basalt-ui/ui/control-group'
import type { MenuContentProps } from 'basalt-ui/ui/menu'
import type { ScrollAreaProps } from 'basalt-ui/ui/scroll-area'

export type TableParts = readonly [ButtonGroupProps, MenuContentProps, ScrollAreaProps]
