try {
  chrome.storage.session.get('latestHint', ({ latestHint }) => {
    if (latestHint) document.getElementById('hint').textContent = latestHint
  })
} catch (e) {}

document.getElementById('trigger').addEventListener('click', async () => {
  try {
    chrome.runtime.sendMessage({ type: 'MANUAL_TRIGGER' })
  } catch (e) {}
})
