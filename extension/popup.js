chrome.storage.session.get('latestHint', ({ latestHint }) => {
  if (latestHint) document.getElementById('hint').textContent = latestHint
})

document.getElementById('trigger').addEventListener('click', async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    chrome.tabs.sendMessage(tab.id, { type: 'MANUAL_TRIGGER' })
  } catch (e) {}
})
