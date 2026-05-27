try {
  chrome.commands.onCommand.addListener(async (command) => {
    if (command !== 'trigger-hint') return
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab?.id) return
      const res = await fetch('http://localhost:3000/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: tab.url, title: tab.title })
      })
      if (!res.ok) return
      const { hint, autofill } = await res.json()
      if (autofill) chrome.tabs.sendMessage(tab.id, { type: 'AUTOFILL', autofill })
      if (hint) chrome.storage.session.set({ latestHint: hint })
    } catch (e) {}
  })
} catch (e) {}

try {
  chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg?.type === 'INGEST_EVENT') {
      try {
        fetch('http://localhost:3000/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(msg.payload)
        })
      } catch (e) {}
    }
    if (msg?.type === 'MANUAL_TRIGGER') {
      ;(async () => {
        try {
          const tab = sender?.tab?.id ? sender.tab : (await chrome.tabs.query({ active: true, currentWindow: true }))[0]
          if (!tab?.id) return
          const res = await fetch('http://localhost:3000/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: tab.url, title: tab.title })
          })
          if (!res.ok) return
          const { hint, autofill } = await res.json()
          if (autofill) chrome.tabs.sendMessage(tab.id, { type: 'AUTOFILL', autofill })
          if (hint) chrome.storage.session.set({ latestHint: hint })
        } catch (e) {}
      })()
    }
  })
} catch (e) {}

try {
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    try {
      if (changeInfo.status === 'complete' && tab.url) {
        chrome.tabs.sendMessage(tabId, { type: 'NAV_COMPLETE', url: tab.url, title: tab.title })
      }
    } catch (e) {}
  })
} catch (e) {}
