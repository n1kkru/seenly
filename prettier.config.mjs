import config from '@front-cmdt/format/prettier'

export default {
  ...config,
  importOrderSideEffects: false,
  tailwindStylesheet: './apps/web/src/shared/styles/globals.css',
}
