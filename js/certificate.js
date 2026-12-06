/**
 * Digital Safety Check - certificate renderer
 * Draws a simple, clean white A4-landscape certificate (2339 x 1654 px)
 * on a canvas and exports it as PNG. Everything is drawn in the browser.
 */
(function (root) {
  'use strict';

  var W = 2339, H = 1654;
  var SERIF = '"Palatino Linotype", "Book Antiqua", Palatino, Georgia, "DejaVu Serif", serif';
  var SANS = '"Segoe UI", Helvetica, Arial, "DejaVu Sans", sans-serif';
  var C = { navy: '#0b2f55', blue: '#1b75bb', teal: '#0aa3a3', green: '#5f9d12', gold: '#c9a227', ink: '#1d2b3a', muted: '#5b6b7a' };

  function hash(str) {                       // FNV-1a
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function spaced(ctx, text, x, y, spacing) {   // centred, letter-spaced text
    var widths = [], total = 0, i;
    for (i = 0; i < text.length; i++) { widths[i] = ctx.measureText(text[i]).width; total += widths[i] + spacing; }
    total -= spacing;
    var cx = x - total / 2, prev = ctx.textAlign;
    ctx.textAlign = 'left';
    for (i = 0; i < text.length; i++) { ctx.fillText(text[i], cx, y); cx += widths[i] + spacing; }
    ctx.textAlign = prev;
  }

  function fitFont(ctx, text, maxW, startPx, style, family, minPx) {
    var size = startPx;
    do { ctx.font = style + ' ' + size + 'px ' + family; size -= 2; }
    while (ctx.measureText(text).width > maxW && size > minPx);
    return size + 2;
  }

  function wrap(ctx, text, x, y, maxW, lineH) {
    var words = text.split(' '), line = '', i, test;
    for (i = 0; i < words.length; i++) {
      test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = words[i]; y += lineH; }
      else line = test;
    }
    if (line) ctx.fillText(line, x, y);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function render(opts) {
    // opts: { name, score, total, pct, band, logo, date }
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var cx = W / 2;
    var certId = 'HF-DSC-' + opts.date.getFullYear() + '-' +
      hash(opts.name + '|' + opts.score + '|' + opts.date.getTime()).toString(36).toUpperCase().padStart(7, '0').slice(0, 7);

    // White background
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);

    // Simple double border
    ctx.strokeStyle = C.navy; ctx.lineWidth = 8; ctx.strokeRect(70, 70, W - 140, H - 140);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 3; ctx.strokeRect(96, 96, W - 192, H - 192);

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';

    // Logo + organisation
    if (opts.logo) {
      var lh = 190, lw = lh * opts.logo.width / opts.logo.height;
      ctx.drawImage(opts.logo, cx - lw / 2, 170, lw, lh);
    }
    ctx.fillStyle = C.navy; ctx.font = 'bold 40px ' + SERIF;
    spaced(ctx, 'HAYA FOUNDATION', cx, 425, 12);
    ctx.fillStyle = C.teal; ctx.font = '600 26px ' + SANS;
    spaced(ctx, 'IT INNOVATION WING', cx, 466, 9);

    // Title
    ctx.fillStyle = C.navy; ctx.font = 'bold 110px ' + SERIF;
    spaced(ctx, 'CERTIFICATE', cx, 600, 14);
    ctx.fillStyle = C.gold; ctx.font = 'italic 44px ' + SERIF;
    ctx.fillText('of ' + opts.band.level + ' in Digital Safety', cx, 664);
    ctx.fillStyle = C.gold; ctx.fillRect(cx - 120, 696, 240, 3);

    // Recipient
    ctx.fillStyle = C.ink; ctx.font = 'italic 34px ' + SERIF;
    ctx.fillText('This certificate is proudly presented to', cx, 770);
    var size = fitFont(ctx, opts.name, 1500, 118, 'italic bold', SERIF, 48);
    ctx.fillStyle = C.blue; ctx.font = 'italic bold ' + size + 'px ' + SERIF;
    ctx.fillText(opts.name, cx, 890);
    var nw = Math.min(ctx.measureText(opts.name).width + 140, 1700);
    ctx.fillStyle = C.navy; ctx.fillRect(cx - nw / 2, 920, nw, 2);

    // Citation
    ctx.fillStyle = C.ink; ctx.font = '34px ' + SERIF;
    wrap(ctx, 'for successfully completing the Digital Safety Check, a cybersecurity awareness quiz organised by the IT Innovation Wing of Haya Foundation.',
      cx, 995, 1500, 50);

    // Score + role
    ctx.fillStyle = C.navy; ctx.font = 'bold 44px ' + SANS;
    ctx.fillText('Score: ' + opts.score + ' / ' + opts.total + '  (' + opts.pct + '%)', cx, 1140);

    ctx.font = 'bold 40px ' + SANS;
    var roleTxt = 'ROLE: ' + opts.band.role.toUpperCase();
    var pw = ctx.measureText(roleTxt).width + 110;
    ctx.fillStyle = opts.band.color; roundRect(ctx, cx - pw / 2, 1176, pw, 82, 41); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillText(roleTxt, cx, 1232);

    // Bottom row: quiz date (left) and Campus Ambassador signature (right)
    var dateStr = opts.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    function line(x, title, sub) {
      ctx.fillStyle = C.ink; ctx.fillRect(x - 230, 1388, 460, 2);
      ctx.font = 'bold 29px ' + SERIF; ctx.fillText(title, x, 1428);
      ctx.fillStyle = C.muted; ctx.font = '23px ' + SERIF; ctx.fillText(sub, x, 1460);
    }
    ctx.textAlign = 'center';
    // Date the quiz was taken
    ctx.fillStyle = C.ink; ctx.font = 'italic 44px ' + SERIF;
    ctx.fillText(dateStr, cx - 560, 1370);
    line(cx - 560, 'Date', 'Quiz completed on');
    // Campus Ambassador signature image
    if (opts.signature) {
      var sw = 360, sh = sw * opts.signature.height / opts.signature.width;
      ctx.drawImage(opts.signature, cx + 560 - sw / 2, 1388 - sh + 6, sw, sh);
    }
    line(cx + 560, 'Campus Ambassador', 'Haya Foundation');

    // Footer
    ctx.fillStyle = C.muted; ctx.font = '22px ' + SANS;
    ctx.textAlign = 'left'; ctx.fillText('Certificate No: ' + certId, 160, 1550);

    return { canvas: canvas, id: certId };
  }

  function toBlob(canvas) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error('Image export failed')); }, 'image/png');
    });
  }

  root.DSC = root.DSC || {};
  root.DSC.Certificate = { render: render, toBlob: toBlob };
})(window);
