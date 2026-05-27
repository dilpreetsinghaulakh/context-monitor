const sendEvent = (type, data) => {
  try {
    fetch('http://localhost:3000/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, data, url: location.href, title: document.title, ts: Date.now() })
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
    sendEvent('PAGE_MUTATION', { text: getVisibleText() })
  }, 1000)

  if (location.href !== lastUrl) {
    sendEvent('NAVIGATION', { from: lastUrl, to: location.href })
    lastUrl = location.href
  }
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

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type !== 'AUTOFILL') return
  const el = document.querySelector(`#${msg.fieldId}`)
    || document.querySelector(`[name="${msg.fieldName}"]`)
  if (el) {
    el.value = msg.value
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
})
