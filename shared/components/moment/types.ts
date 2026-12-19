import type { InjectionKey, Ref } from 'vue'

export type Step = { text: string; note?: string }

// Targets are data-k names inside the moment.
export type Action =
  | { do: 'wait'; ms: number }
  | { do: 'step'; n: number }
  | { do: 'cursor'; to: string }
  | { do: 'click'; on: string }
  | { do: 'open'; menu: string; at: string }
  | { do: 'close'; menu: string }
  | { do: 'dialog'; open: boolean }
  | { do: 'type'; into: string; text: string }
  | { do: 'ring'; to: string; snap?: boolean }
  | { do: 'reveal'; k: string }
  | { do: 'swap'; k: string }

// The data-k the ring ends on, so that part draws the ring in the markup itself.
export const ringTarget: InjectionKey<Ref<string | undefined>> = Symbol('ring target')

// The menus and the dialog the script leaves open, so the markup shows them open.
export const openParts: InjectionKey<Ref<{ menus: Set<string>; dialog: boolean }>> = Symbol('open parts')

// A table column: its label, or the label with how ERPNext draws it; a wide column stays in a crop only from 380px.
export type Column = string | { label: string; link?: boolean; required?: boolean; center?: boolean; wide?: boolean }
