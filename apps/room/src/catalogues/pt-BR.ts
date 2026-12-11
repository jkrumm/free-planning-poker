import { type Catalogue, merged } from '../merged-catalogue.ts'

export const messages = merged(
  import.meta.glob<Catalogue>('../../../../packages/i18n/locales/*/pt-BR.po', { eager: true }),
)
