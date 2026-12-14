chrome.runtime.sendMessage('rates').then(q=>{
 document.querySelector('#date').textContent=q?(q.old?'缓存汇率 · ':'汇率日期 · ')+new Date(q.time).toLocaleDateString('zh-CN'):'汇率暂不可用，稍后自动重试';
});
