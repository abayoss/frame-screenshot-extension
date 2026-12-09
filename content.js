(() => {
  if (globalThis.__frameInstalled) return;
  globalThis.__frameInstalled = true;
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'FRAME_CAPTURE') openPreview(message.image);
  });

  // Designed as complete gradients; matching stops blend together as the slider moves.
  const backgroundPalettes = [
    ['#eee9e3','#f7eee7','#dcdce7'],
    ['#f4c5a9','#edacae','#c992b1'],
    ['#efb8cc','#d8a5d0','#ac93c7'],
    ['#c5e3eb','#bdc4ed','#c99fcf'],
    ['#83c9de','#849ee0','#9874cb'],
    ['#507bd1','#6256bc','#8c529e'],
    ['#4b3a81','#593c79','#8c4d7a'],
    ['#18273f','#303653','#4a3658'],
    ['#15171d','#242531','#302938']
  ];
  const backgroundStops = backgroundPalettes.map(palette => palette[1]);

  function backgroundColors(background) {
    if (background === 'white') return ['#ffffff','#ffffff','#ffffff'];
    let value = Number(background.split(':')[1]) || 0;
    if (background.startsWith('hue:')) value = 100+Math.max(0,Math.min(360,value))/360*400;
    const position = Math.max(0,Math.min(1000,value))/1000*(backgroundPalettes.length-1);
    const index = Math.min(backgroundPalettes.length-2,Math.floor(position));
    const fraction = position-index;
    const t = fraction*fraction*(3-2*fraction);
    return backgroundPalettes[index].map((color,stop) => {
      const next = backgroundPalettes[index+1][stop];
      return '#' + [1,3,5].map(offset => {
        const a = parseInt(color.slice(offset,offset+2),16);
        const b = parseInt(next.slice(offset,offset+2),16);
        return Math.round(a+(b-a)*t).toString(16).padStart(2,'0');
      }).join('');
    });
  }

  async function openPreview(source) {
    globalThis.__frameClose?.();
    const previousFocus = document.activeElement;
    const host = document.createElement('div');
    host.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;visibility:hidden!important;pointer-events:none!important;';
    const root = host.attachShadow({mode:'closed'});
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    const stylesReady = new Promise((resolve, reject) => {
      css.onload = resolve;
      css.onerror = () => reject(new Error('Preview stylesheet could not load'));
    });
    css.href = chrome.runtime.getURL('overlay.css');
    root.append(css);
    const panel = document.createElement('div');
    panel.className = 'backdrop';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','false');
    panel.setAttribute('aria-label','Screenshot preview');
    panel.innerHTML = `<div class="preview-stage" aria-busy="true"><canvas class="preview" style="visibility:hidden" role="img" aria-label="Framed screenshot of the visible page"></canvas></div><div class="toolbar"><button class="primary" data-action="copy" aria-label="Copy image" title="Copy image (\u2318/Ctrl+C)" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/></svg></button><button data-action="expand" aria-label="Open editor" title="Open editor" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M3 15h18M7 17.5h3m4 0h3"/><path d="m8 11 2-3 3 4 2-2 3 3"/></svg></button></div><button class="close-button" data-action="close" aria-label="Close preview" title="Close preview (Esc)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><p class="status" role="status" aria-live="polite">Preparing screenshot\u2026</p>`;
    const presets = document.createElement('div');
    presets.className = 'background-slider';
    const hueSlider = document.createElement('input');
    hueSlider.type = 'range';
    hueSlider.min = '0'; hueSlider.max = '1000'; hueSlider.step = '1'; hueSlider.value = '300';
    hueSlider.setAttribute('aria-label', 'Background color');
    hueSlider.style.background = `linear-gradient(90deg,${backgroundStops.join(',')})`;
    presets.append(hueSlider);
    const controls = document.createElement('div');
    controls.className = 'editor-controls';
    const backgroundRow = document.createElement('div');
    backgroundRow.className = 'control-row';
    const backgroundLabel = document.createElement('span');
    backgroundLabel.className = 'control-label';
    backgroundLabel.textContent = 'Background';
    backgroundRow.append(backgroundLabel, presets);
    const frameRow = document.createElement('div');
    frameRow.className = 'control-row';
    frameRow.innerHTML = '<span class="control-label">Frame</span><div class="frame-options" role="group" aria-label="Browser frame"><button data-frame="clean" aria-pressed="true" title="Screenshot without browser chrome">Clean</button><button data-frame="mac" aria-pressed="false" title="Safari-style macOS toolbar with centered address field">Mac Light</button><button data-frame="mac-dark" aria-pressed="false" title="Dark Safari-style macOS toolbar">Mac Dark</button></div>';
    const styleRow = document.createElement('div');
    styleRow.className = 'style-row';
    styleRow.innerHTML = '<span class="control-label">Style</span><div class="style-options" role="group" aria-label="Frame finish"><button data-finish="default" aria-pressed="true"><span class="style-sample" aria-hidden="true"></span><span>Default</span></button><button data-finish="glass" aria-pressed="false"><span class="style-sample" aria-hidden="true"></span><span>Glass</span></button><button data-finish="bezel" aria-pressed="false"><span class="style-sample" aria-hidden="true"></span><span>Bezel</span></button></div>';
    const sidebarHeader = document.createElement('div');
    sidebarHeader.className = 'sidebar-header';
    sidebarHeader.innerHTML = '<span class="app-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 10V7a1 1 0 0 1 1-1h3m4 0h3a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1-1 1h-3m-4 0H7a1 1 0 0 1-1-1v-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="10" y="10" width="4" height="4" rx="1.2" fill="currentColor"/></svg></span><div><h1>Frame</h1></div>';
    const paddingRow = document.createElement('div');
    paddingRow.className = 'control-row';
    paddingRow.innerHTML = '<span class="control-label">Padding</span><div class="frame-options" role="group" aria-label="Screenshot padding"><button data-padding="24" aria-pressed="false" title="24 pixel padding">Compact</button><button data-padding="48" aria-pressed="true" title="48 pixel padding">Balanced</button><button data-padding="80" aria-pressed="false" title="80 pixel padding">Spacious</button></div>';
    controls.append(sidebarHeader, backgroundRow, frameRow, paddingRow, styleRow);
    const dock = document.createElement('div');
    dock.className = 'editor-dock';
    dock.append(controls);
    panel.insertBefore(dock, panel.querySelector('.toolbar'));
    const stage = panel.querySelector('.preview-stage');
    stage.style.setProperty('--ratio', (window.innerWidth + 96) / (window.innerHeight + 96));
    root.append(panel);
    document.documentElement.append(host);
    const controller = new AbortController();
    let blob, url, busy = false, closed = false;
    let captureImage;
    const exportCache = new Map();
    let selectedBackground = 'tone:300', selectedFrame = 'clean', selectedFinish = 'default', selectedPadding = 48;
    const captureWidth = window.innerWidth;
    const status = panel.querySelector('.status');
    const buttons = [...panel.querySelectorAll('button')];
    const copyButton = panel.querySelector('[data-action=copy]');
    const copyLabel = document.createElement('span');
    copyLabel.className = 'copy-label';
    copyLabel.textContent = 'Copy image';
    copyButton.append(copyLabel);
    const expandButton = panel.querySelector('[data-action=expand]');
    const closeButton = panel.querySelector('[data-action=close]');
    const actionToolbar = panel.querySelector('.toolbar');
    const compactHeader = document.createElement('div');
    compactHeader.className = 'compact-header';
    const compactFooter = document.createElement('div');
    compactFooter.className = 'compact-footer';
    function arrangeCompact() {
      compactHeader.append(copyButton);
      actionToolbar.append(expandButton, closeButton);
      compactFooter.append(backgroundRow, actionToolbar);
    }
    panel.prepend(compactHeader);
    panel.insertBefore(compactFooter, status);
    arrangeCompact();
    controls.querySelectorAll('[data-finish]').forEach(button => {
      const name = button.dataset.finish;
      button.title = name[0].toUpperCase() + name.slice(1) + ' finish';
      button.setAttribute('aria-label', button.title);
    });
    controls.querySelectorAll('[data-padding]').forEach(button => {
      button.setAttribute('aria-label', button.textContent + ' padding');
      button.textContent = ({24:'S',48:'M',80:'L'})[button.dataset.padding];
    });
    const close = () => {
      closed = true;
      controller.abort(); host.remove();
      if (url) URL.revokeObjectURL(url);
      if (globalThis.__frameClose === close) delete globalThis.__frameClose;
      previousFocus?.focus?.({preventScroll:true});
    };
    globalThis.__frameClose = close;
    function syncControls() {
      copyButton.disabled = !captureImage || busy;
      hueSlider.disabled = busy || !captureImage;
      hueSlider.value = selectedBackground.startsWith('hue:') ? Math.round(100+Number(selectedBackground.slice(4))/360*400) : selectedBackground.split(':')[1] || '300';
      const tone = Number(hueSlider.value);
      hueSlider.setAttribute('aria-valuetext', tone < 75 ? 'Pearl' : tone < 390 ? 'Pastel color' : tone < 720 ? 'Rich color' : tone < 950 ? 'Dark color' : 'Near black');
      hueSlider.style.setProperty('--thumb-color', backgroundColors(selectedBackground)[0]);
      controls.querySelectorAll('[data-padding]').forEach(button => {
        button.disabled = busy;
        button.setAttribute('aria-pressed', String(Number(button.dataset.padding) === selectedPadding));
      });
      controls.querySelectorAll('[data-finish]').forEach(button => {
        button.disabled = busy;
        button.setAttribute('aria-pressed', String(button.dataset.finish === selectedFinish));
      });
      controls.querySelectorAll('[data-frame]').forEach(button => {
        button.disabled = busy;
        button.setAttribute('aria-pressed', String(button.dataset.frame === selectedFrame));
      });
      controls.querySelectorAll('.frame-options').forEach(group => {
        const options = [...group.querySelectorAll('button')];
        const index = Math.max(0, options.findIndex(button => button.getAttribute('aria-pressed') === 'true'));
        group.style.setProperty('--selected-index', index);
      });
    }
    function refreshPreview(background, frame = selectedFrame, finish = selectedFinish, padding = selectedPadding) {
      if (!captureImage || closed) return;
      const preview = panel.querySelector('canvas');
      drawFrame(captureImage, backgroundColors(background), captureWidth, frame, preview, 1600, finish, padding);
      preview.style.visibility = 'visible';
      stage.style.setProperty('--ratio', preview.width / preview.height);
      stage.classList.add('ready');
      stage.setAttribute('aria-busy', 'false');
      selectedBackground = background;
      selectedFrame = frame;
      selectedFinish = finish;
      selectedPadding = padding;
      panel.classList.add('capture-ready');
      status.textContent = 'Ready to share';
      status.classList.remove('visible');
      syncControls();
    }
    function exportPNG() {
      const key = selectedBackground + ':' + selectedFrame + ':' + selectedFinish + ':' + selectedPadding;
      if (!exportCache.has(key)) {
        const promise = renderFrame(captureImage, backgroundColors(selectedBackground), captureWidth, selectedFrame, selectedFinish, selectedPadding);
        // Keep at most two full-resolution encodings for repeated exports.
        if (exportCache.size >= 2) exportCache.delete(exportCache.keys().next().value);
        exportCache.set(key, promise);
        promise.catch(() => exportCache.delete(key));
      }
      return exportCache.get(key);
    }
    async function action(kind) {
      if (kind === 'close') return close();
      if (kind === 'expand') {
        const expanded = panel.classList.toggle('expanded');
        if (expanded) {
          controls.insertBefore(backgroundRow, frameRow);
          actionToolbar.prepend(copyButton);
          dock.append(actionToolbar, closeButton);
        } else arrangeCompact();
        panel.setAttribute('aria-modal', String(expanded));
        expandButton.setAttribute('aria-expanded', String(expanded));
        expandButton.setAttribute('aria-label', expanded ? 'Back to compact preview' : 'Open editor');
        expandButton.title = expanded ? 'Back to compact preview' : 'Open editor';
        expandButton.innerHTML = expanded
          ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="m12 8-4 4 4 4m-4-4h9"/></svg>'
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M3 15h18M7 17.5h3m4 0h3"/><path d="m8 11 2-3 3 4 2-2 3 3"/></svg>';
        return;
      }
      if (!captureImage || busy) return;
      busy = true;
      syncControls();
      try {
        if (kind === 'copy') {
          // Start clipboard write in the user gesture; encoding resolves its PNG promise.
          await navigator.clipboard.write([new ClipboardItem({'image/png':exportPNG()})]);
          if (!closed) { close(); toast('Copied!'); }
        } else {
          blob = await exportPNG();
          if (closed) return;
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const date = new Date();
          const pad = n => String(n).padStart(2,'0');
          a.download = `screenshot-${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}.png`;
          a.href = url; root.append(a); a.click(); a.remove();
          status.textContent = 'PNG download started';
          status.classList.add('visible');
        }
      } catch (error) {
        status.textContent = kind === 'copy' ? 'Copy unavailable. Press \u2318/Ctrl+S to download.' : 'Download failed. Please try again.';
        status.classList.add('visible');
        console.warn('Frame export:',error);
      } finally {
        busy = false;
        syncControls();
      }
    }
    buttons.filter(b => b.dataset.action).forEach(b => b.addEventListener('click',() => action(b.dataset.action),{signal:controller.signal}));
    hueSlider.addEventListener('input', () => {
      if (busy || !captureImage) return;
      refreshPreview('tone:' + hueSlider.value);
    }, {signal:controller.signal});
    hueSlider.addEventListener('change', () => {
      chrome.storage.local.set({frameBackground:selectedBackground}).catch(error => console.warn('Frame color:', error));
    }, {signal:controller.signal});
    frameRow.addEventListener('click', async e => {
      const button = e.target.closest('button[data-frame]');
      if (!button || busy || !captureImage || button.dataset.frame === selectedFrame) return;
      try {
        refreshPreview(selectedBackground, button.dataset.frame);
        if (!closed) await chrome.storage.local.set({frameBackground:selectedBackground, frameStyle:selectedFrame, frameFinish:selectedFinish, framePadding:selectedPadding});
      } catch (error) {
        status.textContent = 'Could not update frame. Please try again.';
        status.classList.add('visible');
        console.warn('Frame style:', error);
      }
    }, {signal:controller.signal});
    styleRow.addEventListener('click', async e => {
      const button = e.target.closest('button[data-finish]');
      if (!button || busy || !captureImage || button.dataset.finish === selectedFinish) return;
      try {
        refreshPreview(selectedBackground, selectedFrame, button.dataset.finish);
        await chrome.storage.local.set({frameBackground:selectedBackground, frameStyle:selectedFrame, frameFinish:selectedFinish, framePadding:selectedPadding});
      } catch (error) {
        status.textContent = 'Could not update style. Please try again.';
        status.classList.add('visible');
        console.warn('Frame finish:', error);
      }
    }, {signal:controller.signal});
    paddingRow.addEventListener('click', async e => {
      const button = e.target.closest('button[data-padding]');
      if (!button || busy || !captureImage || Number(button.dataset.padding) === selectedPadding) return;
      try {
        refreshPreview(selectedBackground, selectedFrame, selectedFinish, Number(button.dataset.padding));
        await chrome.storage.local.set({frameBackground:selectedBackground, frameStyle:selectedFrame, frameFinish:selectedFinish, framePadding:selectedPadding});
      } catch (error) {
        status.textContent = 'Could not update padding. Please try again.';
        status.classList.add('visible');
        console.warn('Frame padding:', error);
      }
    }, {signal:controller.signal});
    window.addEventListener('keydown',e => {
      if (e.key === 'Escape') {e.preventDefault(); e.stopImmediatePropagation(); close(); return;}
      if ((e.metaKey || e.ctrlKey) && ['c','s'].includes(e.key.toLowerCase())) {
        e.preventDefault(); e.stopImmediatePropagation(); action(e.key.toLowerCase() === 'c' ? 'copy' : 'download');
      }
      if (e.key === 'Tab' && (panel.classList.contains('expanded') || root.activeElement)) {
        const available = [...panel.querySelectorAll('button,input')].filter(b => !b.disabled && (panel.classList.contains('expanded') || !!b.dataset.action || b === hueSlider));
        const index = available.indexOf(root.activeElement);
        e.preventDefault(); e.stopImmediatePropagation();
        available[(index + (e.shiftKey ? -1 : 1) + available.length) % available.length].focus();
      }
    },{capture:true,signal:controller.signal});
    window.addEventListener('pagehide',close,{once:true,signal:controller.signal});
    panel.addEventListener('pointerdown', e => e.stopPropagation(), {signal:controller.signal});
    panel.addEventListener('wheel',e => { if (!e.target.closest('.editor-controls') && window.innerWidth > 640) e.preventDefault(); },{passive:false,signal:controller.signal});
    try {
      await stylesReady;
      if (closed) return;
      host.style.setProperty('visibility', 'visible', 'important');
      closeButton.focus({preventScroll:true});
      const decodedCapture = new Image();
      decodedCapture.src = source;
      await decodedCapture.decode();
      if (closed) return;
      captureImage = decodedCapture;
      let saved = {};
      try { saved = await chrome.storage.local.get(['frameBackground', 'frameStyle', 'frameFinish', 'framePadding']); }
      catch (error) { console.warn('Frame preferences:', error); }
      if (closed) return;
      const legacyHues = {lavender:250,sunset:20,midnight:210,pearl:45};
      const stored = saved.frameBackground;
      const background = typeof stored === 'string' && /^hue:(?:[0-9]{1,3})$/.test(stored) && Number(stored.slice(4)) <= 360
        ? stored : typeof stored === 'string' && /^tone:[0-9]{1,4}$/.test(stored) && Number(stored.slice(5)) <= 1000
          ? stored : 'hue:' + (legacyHues[stored] ?? 250);
      const savedFrame = saved.frameStyle === 'browser' ? 'mac' : saved.frameStyle;
      const finish = ['glass','bezel'].includes(saved.frameFinish) ? saved.frameFinish : savedFrame === 'border' ? 'glass' : 'default';
      refreshPreview(background, ['mac','mac-dark'].includes(savedFrame) ? savedFrame : 'clean', finish, [24,48,80].includes(saved.framePadding) ? saved.framePadding : 48);
    } catch (error) {
      if (closed) return;
      host.style.setProperty('visibility', 'visible', 'important');
      stage.setAttribute('aria-busy', 'false');
      closeButton.focus({preventScroll:true});
      status.textContent = 'Could not prepare screenshot. Press Escape and try again.';
      status.classList.add('visible');
      console.warn(error);
    }
  }

  async function renderFrame(source, colors, captureWidth, frame = 'clean', finish = 'default', paddingCSS = 48) {
    const image = typeof source === 'string' ? new Image() : source;
    if (typeof source === 'string') { image.src = source; await image.decode(); }
    const canvas = drawFrame(image, colors, captureWidth, frame, document.createElement('canvas'), Infinity, finish, paddingCSS);
    return new Promise((resolve,reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('PNG encoding failed')),'image/png'));
  }

  function drawFrame(image, colors, captureWidth, frame = 'clean', canvas = document.createElement('canvas'), maxWidth = Infinity, finish = 'default', paddingCSS = 48) {
    // Preview paints fewer pixels; exports always use original capture dimensions.
    const factor = Math.min(1, maxWidth / (image.naturalWidth * (1 + paddingCSS * 2 / captureWidth)));
    const width = Math.round(image.naturalWidth * factor);
    const height = Math.round(image.naturalHeight * factor);
    const scale = width / captureWidth;
    const padding = Math.round(paddingCSS * scale);
    const radius = 24 * scale;
    const header = ['mac','mac-dark','browser'].includes(frame) ? Math.round(56 * scale) : 0;
    // Reserve the browser toolbar slot for every style so switching frames
    // never changes the composition ratio or the screenshot's display scale.
    const reservedHeader = Math.round(56 * scale);
    const frameY = padding + (reservedHeader - header) / 2;
    const framedHeight = height + header;
    canvas.width = width + padding * 2;
    canvas.height = height + reservedHeader + padding * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const gradient = ctx.createLinearGradient(canvas.width*.15,0,canvas.width*.85,canvas.height);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    // Bake the same continuous outer contour into the PNG and its preview.
    continuousRect(ctx, 0, 0, canvas.width, canvas.height, 24 * scale);
    ctx.clip();
    ctx.fillStyle = gradient; ctx.fillRect(0,0,canvas.width,canvas.height);
    // One broad glow, using the palette itself rather than white overlays.
    const glow = ctx.createRadialGradient(canvas.width*.12,canvas.height*.06,0,canvas.width*.12,canvas.height*.06,Math.max(canvas.width,canvas.height)*.85);
    glow.addColorStop(0,colors[1]);
    glow.addColorStop(1,'transparent');
    ctx.save(); ctx.globalAlpha = .22;
    ctx.fillStyle = glow; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.restore();
    ctx.save();
    ctx.shadowColor = '#21133855'; ctx.shadowBlur = 28 * scale; ctx.shadowOffsetY = 12 * scale;
    ctx.fillStyle = '#fff'; continuousRect(ctx,padding,frameY,width,framedHeight,radius); ctx.fill();
    ctx.restore(); ctx.save();
    continuousRect(ctx,padding,frameY,width,framedHeight,radius); ctx.clip();
    const dark = colors[0] === '#202531';
    if (header) drawMacHeader(ctx, padding, width, header, scale, frame === 'mac-dark');
    ctx.drawImage(image,padding,frameY + header,width,height); ctx.restore();
    // Finishes sit outside the capture rather than covering screenshot pixels.
    if (finish !== 'default') {
      ctx.save();
      const thickness = (finish === 'glass' ? 9 : 8) * scale;
      continuousRect(ctx,padding-thickness/2,frameY-thickness/2,width+thickness,framedHeight+thickness,radius+thickness/2);
      ctx.lineWidth = thickness;
      if (finish === 'glass') {
        const glass = ctx.createLinearGradient(padding,frameY,padding+width,frameY+framedHeight);
        glass.addColorStop(0,'#ffffffdd');
        glass.addColorStop(.38,'#ffffff55');
        glass.addColorStop(.7,'#ffffff22');
        glass.addColorStop(1,'#ffffff99');
        ctx.strokeStyle = glass;
      } else {
        ctx.strokeStyle = '#202127';
      }
      ctx.stroke();
      // Fine outer highlight gives the material an edge without heavy effects.
      continuousRect(ctx,padding-thickness,frameY-thickness,width+thickness*2,framedHeight+thickness*2,radius+thickness);
      ctx.lineWidth = scale;
      ctx.strokeStyle = finish === 'glass' ? '#ffffff80' : '#ffffff35';
      ctx.stroke(); ctx.restore();
    } else if (header) {
      ctx.save();
      continuousRect(ctx,padding,frameY,width,framedHeight,radius);
      ctx.lineWidth = scale;
      ctx.strokeStyle = dark ? '#ffffff30' : '#12182a30';
      ctx.stroke(); ctx.restore();
    }
    return canvas;
  }

  function drawMacHeader(ctx, x, width, height, scale, dark = false) {
    // Explicit Safari appearance, independent of the screenshot background.
    const u = Math.min(scale, width / 760);
    const cy = x + height / 2;
    const ink = dark ? '#dedee1' : '#55565a';
    ctx.fillStyle = dark ? '#1f1f20' : '#fdfdfd'; ctx.fillRect(x,x,width,height);
    const line = (x1,y1,x2,y2) => {
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    };
    const pill = (left, w) => {
      ctx.save();
      ctx.shadowColor = dark ? '#00000020' : '#2020300c'; ctx.shadowBlur = 18*u; ctx.shadowOffsetY = 7*u;
      continuousRect(ctx,left,cy-18*u,w,36*u,18*u);
      ctx.fillStyle = dark ? '#272728' : '#ffffff'; ctx.fill();
      if (dark) { ctx.lineWidth = .8*u; ctx.strokeStyle = '#ffffff16'; ctx.stroke(); }
      ctx.restore();
    };
    ['#ff5f57','#febc2e','#28c840'].forEach((color,index) => {
      ctx.beginPath(); ctx.arc(x+(26+index*23)*u,cy,7*u,0,Math.PI*2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = ['#ed4146','#e4a800','#15ad37'][index]; ctx.lineWidth = .6*u; ctx.stroke();
    });
    pill(x+96*u,67*u);
    pill(x+171*u,73*u);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5*u;
    continuousRect(ctx,x+107*u,cy-7*u,18*u,14*u,3*u); ctx.stroke();
    line(x+112*u,cy-7*u,x+112*u,cy+7*u);
    line(x+109*u,cy-3*u,x+110*u,cy-3*u);
    line(x+141*u,cy-2*u,x+145*u,cy+2*u); line(x+145*u,cy+2*u,x+149*u,cy-2*u);
    line(x+193*u,cy-6*u,x+187*u,cy); line(x+187*u,cy,x+193*u,cy+6*u);
    ctx.strokeStyle = dark ? '#67676b' : '#bfc0c3';
    line(x+222*u,cy-6*u,x+228*u,cy); line(x+228*u,cy,x+222*u,cy+6*u);
    const fieldWidth = Math.min(width*.405,width-390*u);
    const fieldX = x+(width-fieldWidth)/2;
    pill(fieldX,fieldWidth);
    ctx.fillStyle = dark ? '#ededee' : '#5b5c60'; ctx.font = `500 ${12*u}px system-ui, sans-serif`;
    ctx.save(); ctx.textAlign = 'center';
    ctx.fillText('Captured page',x+width/2,cy+4*u); ctx.restore();
    ctx.strokeStyle = dark ? '#bababe' : '#85868a'; ctx.lineWidth = 1.2*u;
    const reloadX = fieldX+fieldWidth-14*u;
    ctx.beginPath(); ctx.arc(reloadX,cy,4.5*u,-.7,Math.PI*1.7); ctx.stroke();
    line(reloadX+1*u,cy-7*u,reloadX+4*u,cy-4*u);
    line(reloadX+4*u,cy-4*u,reloadX,cy-2*u);
    // Translation symbol beside reload, matching the grouped Safari field.
    continuousRect(ctx,reloadX-30*u,cy-6*u,10*u,9*u,2*u); ctx.stroke();
    ctx.font = `${7*u}px system-ui, sans-serif`; ctx.fillStyle = dark ? '#bababe' : '#85868a';
    ctx.fillText('A',reloadX-28*u,cy+1*u);
    continuousRect(ctx,reloadX-24*u,cy-2*u,11*u,8*u,2*u); ctx.stroke();
    const right = x+width;
    pill(right-119*u,109*u);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.5*u;
    const shareX = right-101*u;
    line(shareX-6*u,cy-1*u,shareX-6*u,cy+7*u);
    line(shareX-6*u,cy+7*u,shareX+6*u,cy+7*u);
    line(shareX+6*u,cy+7*u,shareX+6*u,cy-1*u);
    line(shareX,cy+2*u,shareX,cy-10*u);
    line(shareX-4*u,cy-6*u,shareX,cy-10*u);
    line(shareX,cy-10*u,shareX+4*u,cy-6*u);
    line(right-66*u,cy-6*u,right-66*u,cy+6*u);
    line(right-72*u,cy,right-60*u,cy);
    continuousRect(ctx,right-37*u,cy-8*u,12*u,12*u,2*u); ctx.stroke();
    ctx.fillStyle = dark ? '#272728' : '#fff';
    continuousRect(ctx,right-33*u,cy-4*u,12*u,12*u,2*u); ctx.fill(); ctx.stroke();
  }

  // Fourth-order superellipse corners: flatter through the middle, with a
  // gradual transition into straight edges rather than circular quarter-arcs.
  function continuousRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    const corners = [
      [x + width - r, y + r, -Math.PI / 2],
      [x + width - r, y + height - r, 0],
      [x + r, y + height - r, Math.PI / 2],
      [x + r, y + r, Math.PI]
    ];
    ctx.beginPath();
    corners.forEach(([cx, cy, start], corner) => {
      for (let step = 0; step <= 32; step++) {
        const angle = start + (Math.PI / 2) * step / 32;
        const cos = Math.cos(angle), sin = Math.sin(angle);
        const px = cx + r * Math.sign(cos) * Math.sqrt(Math.abs(cos));
        const py = cy + r * Math.sign(sin) * Math.sqrt(Math.abs(sin));
        if (corner === 0 && step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    });
    ctx.closePath();
  }

  function toast(text) {
    const host = document.createElement('div');
    host.style.cssText = 'all:initial!important;position:fixed!important;bottom:32px!important;left:50%!important;transform:translateX(-50%)!important;z-index:2147483647!important;';
    const root = host.attachShadow({mode:'closed'});
    const message = document.createElement('div');
    message.textContent = text; message.setAttribute('role','status');
    message.style.cssText = 'background:#24232c;color:white;border:1px solid #ffffff30;border-radius:14px;padding:14px 24px;font:600 14px system-ui;box-shadow:0 8px 30px #0004';
    root.append(message); document.documentElement.append(host);
    setTimeout(() => host.remove(),1800);
  }
})();
