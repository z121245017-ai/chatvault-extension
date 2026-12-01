(function () {
  "use strict";
  if (location.origin !== "https://chat.deepseek.com" || !globalThis.chrome?.runtime?.id) return;
  const extractor = globalThis.ChatVaultExtractor;
  if (globalThis.__chatvaultContentVersion === extractor.EXTRACTOR_VERSION) return;
  globalThis.__chatvaultContentVersion = extractor.EXTRACTOR_VERSION;

  let active = null;
  let finished = Promise.resolve();
  function read(request, controller, onProgress) {
    const url = location.href;
    active?.abort();
    active = controller;
    const result = finished.then(async () => {
      if (controller.signal.aborted || location.href.split("#")[0] !== url.split("#")[0] ||
          (request.url && request.url.split("#")[0] !== url.split("#")[0])) {
        throw new Error("对话已切换或读取已取消，请重新读取");
      }
      const options = { url, title: document.title, signal: controller.signal, onProgress };
      const conversation = request.scrollCollect ? await extractor.scrollCollectMessages(document, window, options) :
        extractor.extractConversation(document, options);
      return { ok: true, conversation };
    });
    finished = result.catch(() => {}).finally(() => { if (active === controller) active = null; });
    return result;
  }

  chrome.runtime.onMessage.addListener((message, _sender, respond) => {
    if (message?.type === "CHATVAULT_PING") {
      respond({ ok: true, url: location.href, version: extractor.EXTRACTOR_VERSION, platform: "deepseek" });
    } else if (message?.type === "CHATVAULT_EXTRACT") {
      read(message, new AbortController()).then(respond, e => respond({ ok: false, error: e.message }));
      return true;
    }
    return false;
  });
  chrome.runtime.onConnect.addListener(port => {
    if (port.name !== "chatvault-read") return;
    const controller = new AbortController();
    const send = result => { if (!controller.signal.aborted) port.postMessage(result); };
    port.onDisconnect.addListener(() => controller.abort());
    port.onMessage.addListener(message => {
      if (message?.type !== "CHATVAULT_EXTRACT") return;
      read(message, controller, count => send({ progress: count }))
        .then(send, e => send({ ok: false, error: e.message }));
    });
  });
})();
