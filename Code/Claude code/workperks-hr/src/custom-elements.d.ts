/* React 19 passes unknown props to custom elements as properties when they
   exist on the element and as attributes otherwise, so a permissive shape is
   correct here — the real contracts live in @material/web's own types. */

import type * as React from 'react'

type MdProps = React.HTMLAttributes<HTMLElement> & Record<string, unknown>

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'md-filled-button': MdProps
      'md-filled-tonal-button': MdProps
      'md-outlined-button': MdProps
      'md-text-button': MdProps
      'md-icon-button': MdProps
      'md-filled-tonal-icon-button': MdProps
      'md-icon': MdProps
      'md-outlined-text-field': MdProps
      'md-filled-text-field': MdProps
      'md-outlined-select': MdProps
      'md-select-option': MdProps
      'md-checkbox': MdProps
      'md-switch': MdProps
      'md-radio': MdProps
      'md-chip-set': MdProps
      'md-filter-chip': MdProps
      'md-assist-chip': MdProps
      'md-input-chip': MdProps
      'md-dialog': MdProps
      'md-divider': MdProps
      'md-list': MdProps
      'md-list-item': MdProps
      'md-menu': MdProps
      'md-menu-item': MdProps
      'md-linear-progress': MdProps
      'md-circular-progress': MdProps
      'md-tabs': MdProps
      'md-primary-tab': MdProps
      'md-secondary-tab': MdProps
      'md-fab': MdProps
      'md-ripple': MdProps
      'md-elevation': MdProps
    }
  }
}
