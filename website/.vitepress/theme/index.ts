// The website's own theme: no VitePress default theme, so a page carries only its own HTML and the CSS below.
import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import '../../../shared/fonts.css'
import '../../../shared/tokens.css'
import './style.css'

export default { Layout } satisfies Theme
