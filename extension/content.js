const sendEvent = (type, data) => {
  try {
    chrome.runtime.sendMessage({
      type: 'INGEST_EVENT',
      payload: { type, data, url: location.href, title: document.title, ts: Date.now() }
    })
  } catch (e) {}
}
const getVisibleText = () => {
  const skip = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'HEAD'])
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    { acceptNode: (node) => skip.has(node.parentElement?.tagName)
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT }
  )
  const chunks = []
  let node
  while ((node = walker.nextNode())) {
    const text = node.textContent.trim()
    if (text.length > 20) chunks.push(text)
  }
  return chunks.join(' ').slice(0, 5000)
}
sendEvent('PAGE_LOAD', { text: getVisibleText() })
let mutationTimer = null
let lastUrl = location.href
const observer = new MutationObserver(() => {
  clearTimeout(mutationTimer)
  mutationTimer = setTimeout(() => {
    if (location.href !== lastUrl) {
      sendEvent('NAVIGATION', { from: lastUrl, to: location.href })
      lastUrl = location.href
    }
  }, 1000)
})
observer.observe(document.body, { childList: true, subtree: true })
document.addEventListener('click', (e) => {
  const el = e.target
  sendEvent('CLICK', {
    tag: el.tagName,
    text: el.innerText?.slice(0, 100),
    id: el.id,
    classes: el.className
  })
})
document.addEventListener('focusin', (e) => {
  const el = e.target
  if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return
  const label = document.querySelector(`label[for="${el.id}"]`)?.innerText
    || el.placeholder
    || el.name
    || el.getAttribute('aria-label')
  sendEvent('FIELD_FOCUS', {
    fieldLabel: label,
    fieldType: el.type,
    fieldName: el.name,
    fieldId: el.id
  })
})
try {
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type !== 'AUTOFILL') return
    const payload = msg.autofill || msg
    const selectorId = payload.fieldId ? `#${CSS.escape(payload.fieldId)}` : null
    const selectorName = payload.fieldName ? `[name="${CSS.escape(payload.fieldName)}"]` : null
    const el = (selectorId && document.querySelector(selectorId))
      || (selectorName && document.querySelector(selectorName))
    if (!el) return
    el.value = payload.value || ''
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
} catch (e) {}
