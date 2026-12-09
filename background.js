const pending = new Set();
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || pending.has(tab.id)) return;
  pending.add(tab.id);
  try {
    // Toggle an existing preview off rather than capturing it into another screenshot.
    const [existing] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => { if (globalThis.__frameClose) { globalThis.__frameClose(); return true; } return false; }
    });
    if (existing.result) return;
    const image = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
    const current = await chrome.tabs.query({ active: true, windowId: tab.windowId });
    if (current[0]?.id !== tab.id) return;
    await chrome.scripting.executeScript({target:{tabId:tab.id}, files:['content.js']});
    await chrome.tabs.sendMessage(tab.id, {type:'FRAME_CAPTURE', image});
    await chrome.action.setBadgeText({tabId:tab.id,text:''});
    await chrome.action.setTitle({tabId:tab.id,title:'Capture visible page'});
  } catch (error) {
    console.warn('Frame capture failed:', error);
    await chrome.action.setBadgeText({tabId:tab.id,text:'!'}).catch(() => {});
    await chrome.action.setBadgeBackgroundColor({tabId:tab.id,color:'#b33b55'}).catch(() => {});
    await chrome.action.setTitle({tabId:tab.id,title:'Cannot capture this page. Try a normal website tab.'}).catch(() => {});
  } finally { pending.delete(tab.id); }
});
