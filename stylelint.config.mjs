export default {
  extends: ['@front-cmdt/format/stylelint'],
  rules: {
    'color-hex-length': 'short',
    'scss/at-rule-no-unknown': [true, { ignoreAtRules: ['theme'] }],
    'selector-class-pattern': null,
    'at-rule-empty-line-before': null,
    'declaration-empty-line-before': null,
    'rule-empty-line-before': null,
    'order/order': null,
    'order/properties-order': null,
  },
}
