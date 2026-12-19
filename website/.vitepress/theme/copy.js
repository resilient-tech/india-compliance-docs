// Shows each copy button and copies its block's lines, one command per line.
export function startCopy(root = document) {
  for (const button of root.querySelectorAll('[data-copy]')) {
    const lines = [...button.closest('.copy-code').querySelectorAll('.copy-line')].map((line) => line.textContent)
    const label = button.querySelector('[data-copy-label]')
    let timer
    button.hidden = false
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(lines.join('\n'))
        label.textContent = 'Copied'
      } catch {
        label.textContent = 'Select and copy'
      }
      clearTimeout(timer)
      timer = setTimeout(() => (label.textContent = 'Copy'), 2000)
    })
  }
}
