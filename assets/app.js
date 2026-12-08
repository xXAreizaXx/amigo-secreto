/* Utilidades compartidas: guirnalda, codificación de enlaces y sorteo. */
(function () {
  const enc = new TextEncoder(), dec = new TextDecoder();

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };

  // Algoritmo de Sattolo: una sola cadena, nadie se saca a sí mismo.
  const derange = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = rnd(i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const toB64u = u => { let s = ''; u.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fromB64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));

  // Flujo pseudoaleatorio a partir de una semilla: el contenido del enlace no se puede leer a simple vista.
  const stream = (seed, len) => { let x = seed >>> 0 || 0x9e3779b9; const o = new Uint8Array(len); for (let i = 0; i < len; i++) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; o[i] = x & 255; } return o; };

  const pack = data => {
    const body = enc.encode(JSON.stringify(data)), seedB = crypto.getRandomValues(new Uint8Array(4));
    const seed = new DataView(seedB.buffer).getUint32(0), k = stream(seed, body.length), out = new Uint8Array(4 + body.length);
    out.set(seedB); body.forEach((b, i) => out[4 + i] = b ^ k[i]);
    return toB64u(out);
  };
  const unpack = s => {
    try {
      const u = fromB64u(s); if (u.length < 6) return null;
      const seed = new DataView(u.buffer, 0, 4).getUint32(0), body = u.slice(4), k = stream(seed, body.length);
      return JSON.parse(dec.decode(body.map((b, i) => b ^ k[i])));
    } catch (e) { return null; }
  };

  const fmtDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return ''; return new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }); };

  const chips = ev => { const c = []; if (ev.budget) c.push('Presupuesto: ' + ev.budget); const d = fmtDate(ev.date); if (d) c.push(d); if (ev.place) c.push(ev.place); return c.map(x => `<li class="chip">${esc(x)}</li>`).join(''); };

  const garland = svg => {
    const draw = () => {
      const W = Math.max(320, svg.clientWidth), n = Math.max(3, Math.round(W / 170)), s = W / n, cols = ['#ff3b4e', '#e9b949', '#ffffff', '#5fd39b'];
      let d = 'M0 10', b = '', k = 0;
      for (let i = 0; i < n; i++) {
        const x0 = i * s, cx = x0 + s / 2, x1 = x0 + s; d += ` Q${cx.toFixed(1)} 46 ${x1.toFixed(1)} 10`;
        for (const t of [.2, .4, .6, .8]) {
          const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 46 + t * t * 10, c = cols[k++ % 4];
          b += `<rect x="${(x - 3).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="6" height="5" rx="1" fill="#c9a23a"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" rx="6.5" ry="9" fill="${c}"/><ellipse cx="${(x - 2).toFixed(1)}" cy="${(y + 12).toFixed(1)}" rx="1.6" ry="2.8" fill="#fff" opacity=".55"/>`;
        }
      }
      svg.setAttribute('viewBox', `0 0 ${W} 70`);
      svg.innerHTML = `<path d="${d}" fill="none" stroke="#082a20" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2f7a55" stroke-width="7" stroke-dasharray="2 4" stroke-linecap="round"/>${b}`;
    };
    const ro = new ResizeObserver(draw); ro.observe(svg);
  };

  window.AS = { esc, rnd, derange, pack, unpack, fmtDate, chips, garland };
})();
