(function () {
  'use strict';

  const ios = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios || !window.File || !navigator.share || !navigator.canShare) return;

  const blobs = new Map();
  const createObjectURL = URL.createObjectURL;
  const revokeObjectURL = URL.revokeObjectURL;
  const nativeClick = HTMLAnchorElement.prototype.click;
  const bypass = new WeakSet();
  const types = {
    png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',
    svg:'image/svg+xml',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',
    mp4:'video/mp4',webm:'video/webm',zip:'application/zip',json:'application/json',txt:'text/plain'
  };
  let sharePending = false;
  let shareTimer = null;

  // Keep the Blob available synchronously when the user taps an existing download link.
  URL.createObjectURL = function (value) {
    const url = createObjectURL.call(this, value);
    if (value instanceof Blob) blobs.set(url, value);
    return url;
  };
  URL.revokeObjectURL = function (url) {
    blobs.delete(String(url));
    return revokeObjectURL.call(this, url);
  };

  function nameFor(anchor) {
    let name = anchor.getAttribute('download') || '';
    if (!name) {
      try { name = decodeURIComponent(new URL(anchor.href, location.href).pathname.split('/').pop() || '文件'); }
      catch (_) { name = '文件'; }
    }
    return name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_') || '文件';
  }

  function readDataUrl(url) {
    const comma = url.indexOf(',');
    if (comma < 0) return null;
    const header = url.slice(5, comma), payload = url.slice(comma + 1);
    const mime = header.split(';')[0] || 'text/plain';
    let bytes;
    if (/;base64(?:;|$)/i.test(header)) {
      const decoded = atob(payload);
      bytes = new Uint8Array(decoded.length);
      for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
    } else {
      bytes = new TextEncoder().encode(decodeURIComponent(payload));
    }
    return new Blob([bytes], { type: mime });
  }

  function nativeFallback(blob, name) {
    const url = createObjectURL.call(URL, blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    bypass.add(link);
    document.body.appendChild(link);
    try { nativeClick.call(link); }
    finally { link.remove(); setTimeout(() => revokeObjectURL.call(URL, url), 60000); }
  }

  function nativeUrlFallback(href, name, target) {
    const link = document.createElement('a');
    link.href = href;
    link.download = name;
    if (target) link.target = target;
    bypass.add(link);
    document.body.appendChild(link);
    try { nativeClick.call(link); }
    finally { link.remove(); }
  }

  function fileFor(blob, name) {
    const ext = name.split('.').pop().toLowerCase();
    const type = blob.type && blob.type !== 'application/octet-stream' ? blob.type : (types[ext] || blob.type || 'application/octet-stream');
    return new File([blob], name, { type });
  }

  function resetPending() {
    sharePending = false;
    clearTimeout(shareTimer);
    shareTimer = null;
  }

  function tryRemoteShare(anchor) {
    const href = anchor.href, name = nameFor(anchor), target = anchor.target;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);
    sharePending = true;
    fetch(href, { signal: controller.signal }).then(response => {
      if (!response.ok || response.type === 'opaque') throw new Error('无法读取文件');
      return response.blob();
    }).then(blob => {
      clearTimeout(timeout);
      const file = fileFor(blob, name);
      if ((navigator.userActivation && !navigator.userActivation.isActive) || !navigator.canShare({ files: [file] })) {
        resetPending(); nativeUrlFallback(href, name, target); return;
      }
      const result = navigator.share({ files: [file] });
      shareTimer = setTimeout(resetPending, 15000);
      Promise.resolve(result).then(resetPending, error => {
        resetPending();
        if (!error || error.name !== 'AbortError') nativeUrlFallback(href, name, target);
      });
    }).catch(() => {
      clearTimeout(timeout); resetPending(); nativeUrlFallback(href, name, target);
    });
    return true;
  }

  function tryShare(anchor) {
    const href = anchor.href;
    if (!/^(?:blob:|data:|https?:)/i.test(href)) return false;
    if (sharePending) {
      if (typeof window.showToast === 'function') window.showToast('请完成当前文件的保存后，再逐个下载');
      return true;
    }
    if (navigator.userActivation && !navigator.userActivation.isActive) return false;
    if (/^https?:/i.test(href)) {
      try { return tryRemoteShare(anchor); }
      catch (_) { resetPending(); return false; }
    }
    try {
      const blob = href.startsWith('blob:') ? blobs.get(href) : readDataUrl(href);
      if (!blob) return false;
      const name = nameFor(anchor), file = fileFor(blob, name);
      if (!navigator.canShare({ files: [file] })) return false;
      // Must run in the original tap, before WebKit's user activation expires.
      const result = navigator.share({ files: [file] });
      sharePending = true;
      shareTimer = setTimeout(resetPending, 15000);
      Promise.resolve(result).then(resetPending, error => {
        resetPending();
        if (error && error.name === 'AbortError') return;
        try { nativeFallback(blob, name); }
        catch (_) { if (typeof window.showToast === 'function') window.showToast('无法直接分享，请使用 Safari 保存文件'); }
      });
      return true;
    } catch (_) {
      resetPending();
      return false;
    }
  }

  function isDownload(anchor) {
    return anchor && anchor.hasAttribute('download') && anchor.getAttribute('href') && !bypass.has(anchor);
  }

  HTMLAnchorElement.prototype.click = function () {
    if (isDownload(this) && tryShare(this)) return;
    return nativeClick.call(this);
  };
  document.addEventListener('click', event => {
    const anchor = event.target instanceof Element && event.target.closest('a[download]');
    if (!isDownload(anchor) || event.defaultPrevented) return;
    if (tryShare(anchor)) event.preventDefault();
  }, true);
})();
