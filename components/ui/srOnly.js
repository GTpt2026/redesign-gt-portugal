/**
 * Visually hidden, but still real text in the HTML. Used next to per-character animated text
 * so crawlers and screen readers get the text once, with real spaces, while the visible
 * (aria-hidden) layer is only decoration.
 */
export const srOnly = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
}
