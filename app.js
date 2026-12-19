(function () {
  'use strict';
  const D = window.DATA, P = D.products;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = v => Number(v || 0).toLocaleString('zh-CN');
  const rub = v => '₽' + Number(v || 0).toLocaleString('zh-CN', { maximumFractionDigits: 0 });
  const cny = v => '¥' + Number(v || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = v => Number(v || 0).toFixed(1) + '%';
  const byId = id => P.find(p => p.id === id) || P[0];
  const byOffer = offer => P.find(p => p.offer === offer);
  const STOCK_TYPES = [['rfbs', 'rFBS'], ['fbp', 'FBP'], ['ogl', 'OGL'], ['fbs', 'FBS'], ['fbo', 'FBO']];
  const stockTotal = p => STOCK_TYPES.reduce((a, t) => a + (p.stock[t[0]] || 0), 0);
  const totalStock = stockTotal;
  const marginOf = (p, m) => m === 'rfbs' ? p.marginRfbs : m === 'fbp' ? p.marginFbp : p.marginOgl;
  const bestMode = p => {
    const modes = ['rfbs', 'fbp', 'ogl'].sort((a, b) => marginOf(p, b) - marginOf(p, a));
    return { rfbs: 'rFBS', fbp: 'FBP', ogl: 'OGL' }[modes[0]];
  };
  const bestMargin = p => p.missingCost ? null : Math.max(p.marginRfbs, p.marginFbp, p.marginOgl);
  const modeKey = m => String(m || '').toLowerCase();
  const currentMetrics = () => state.ownerView ? D.shopMetrics.all : (D.shopMetrics[state.shopId] || D.shopMetrics.shop1);
  const currentShop = () => D.shops.find(s => s.id === state.shopId) || D.shops[0];
  const shopName = id => (D.shops.find(s => s.id === id) || {}).name || '—';
  const rangeChips = (key, val) => [7, 14, 30].map(r => `<button class="chip ${val === r ? 'on' : ''}" onclick="setRange('${key}',${r})">近 ${r} 天</button>`).join('');
  const fmtSeries = (s, v) => s.fmt === 'rub' ? rub(v) : s.fmt === 'pct' ? pct(v) : s.fmt === 'cny' ? cny(v) : n(v);

  const state = {
    page: 'dashboard', shopId: 'shop1', ownerView: false, date: '2026-11-21',
    range: 14, chartRange: 14, trafficRange: 7, searchRange: 7, kwSort: 'users',
    dashRange: 14, dashProduct: 'all',
    product: 'p1', profitProduct: 'p1', searchProduct: 'p1', trafficProduct: 'p1',
    prodFilter: 'all', prodQuery: '', invFilter: 'all', invQuery: '',
    promoOnlyRisk: false, compare: true, prdOn: false, theme: 'light',
    invLowDays: 14, invSlowStock: 50, invSlowSales: 1,
    simPrice: null, adPct: 10, fx: 12.25, orderQuery: '', sync: 'ok', prdPage: null
  };

  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    chart: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M7 15l4-5 3 3 5-7"/>',
    ruble: '<path d="M8 20V5h5a4.5 4.5 0 010 9H8"/><path d="M8 11h7"/><path d="M6 16h9"/>',
    traffic: '<path d="M4 18l5-6 4 3 7-9"/><path d="M4 4v16h16"/>',
    warehouse: '<path d="M3 21V9l9-6 9 6v12"/><path d="M7 21v-7h10v7"/><path d="M7 17h10"/>',
    tag: '<path d="M20.6 13.6L13.6 20.6a2 2 0 01-2.8 0L3 12.8V3h9.8l7.8 7.8a2 2 0 010 2.8z"/><circle cx="8" cy="8" r="1.2"/>',
    orders: '<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1-2 3.4-.2-.1a1.7 1.7 0 00-1.9.2 1.7 1.7 0 00-.8 1.5V22h-4v-.1a1.7 1.7 0 00-.8-1.5 1.7 1.7 0 00-1.9-.2l-.2.1-2-3.4.1-.1A1.7 1.7 0 006.6 15a1.7 1.7 0 00-1.4-1H5v-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.9l-.1-.1 2-3.4.2.1a1.7 1.7 0 001.9-.2A1.7 1.7 0 0011 2.1V2h4v.1a1.7 1.7 0 00.8 1.5 1.7 1.7 0 001.9.2l.2-.1 2 3.4-.1.1a1.7 1.7 0 00-.3 1.9 1.7 1.7 0 001.5 1h.1v4h-.1a1.7 1.7 0 00-1.6 1z"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1111.2 3 7 7 0 0021 12.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    bell: '<path d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 0c0 1.5-1.5 2-2.5 2.5V13"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'
  };
  const icon = (name, size) => `<svg viewBox="0 0 24 24" width="${size || 16}" height="${size || 16}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ''}</svg>`;

  const NAV = [
    { group: '经营', items: [
      { page: 'dashboard', label: '经营总览', icon: 'grid', badge: 3 },
      { page: 'products', label: '商品', icon: 'box' },
      { page: 'orders', label: '历史订单', icon: 'orders' }
    ]},
    { group: '增长', items: [
      { page: 'traffic', label: '流量结构', icon: 'traffic' },
      { page: 'search', label: '搜索可见性', icon: 'search' },
      { page: 'promo', label: '促销守护', icon: 'tag', badge: 3 }
    ]},
    { group: '履约', items: [
      { page: 'profit', label: '利润测算', icon: 'ruble' },
      { page: 'pricing', label: '定价计算器', icon: 'ruble' },
      { page: 'inventory', label: '库存中心', icon: 'warehouse', badge: 2 }
    ]},
    { group: '系统', items: [
      { page: 'data', label: '数据中心', icon: 'data' },
      { page: 'settings', label: '设置', icon: 'settings' }
    ]}
  ];

  const ACTIVE_NAV = page => page === 'product360' ? 'products' : page;

  function targetMarginOf(p) { return (p.costSettings && Number(p.costSettings.targetMargin)) || 15; }
  function profitWarning(p) { return !p.missingCost && bestMargin(p) != null && bestMargin(p) < targetMarginOf(p); }
  function warningCounts() {
    if (state.ownerView) return { stock: D.shopMetrics.all.low, profit: D.shopMetrics.all.profit, promo: D.shopMetrics.all.promo };
    if (state.shopId === 'shop2') return { stock: 1, profit: 2, promo: 1 };
    if (state.shopId === 'shop3') return { stock: 0, profit: 0, promo: 0 };
    return {
      stock: P.filter(p => invDetail(p).key !== 'healthy').length,
      profit: P.filter(profitWarning).length,
      promo: P.filter(p => p.promo && p.promo.risk).length
    };
  }
  function navBadge(page) {
    const c = warningCounts();
    return page === 'inventory' ? c.stock : (page === 'promo' || page === 'dashboard') ? c.promo : 0;
  }

  function navHTML() {
    return `<aside class="sidebar">
      <div class="logo"><div class="logo-mark">O</div><div><b>Ozon 店铺辅助</b><span>管理系统 · LOCAL INTELLIGENCE</span></div></div>
      ${NAV.map(g => `<div class="nav-group">${g.group}</div>${g.items.map(it => `
        <button class="nav-item ${ACTIVE_NAV(state.page) === it.page ? 'active' : ''}" onclick="go('${it.page}')">
          ${icon(it.icon)}<span>${it.label}</span>${navBadge(it.page) ? `<i class="badge">${navBadge(it.page)}</i>` : ''}
        </button>`).join('')}`).join('')}
      <div class="sidebar-foot"><b>${state.ownerView ? '老板视角 · 汇总' : esc(currentShop().name)}</b><br>演示数据 · 脱敏样例<br>数据截至 2026-11-21 · 莫斯科 T-1</div>
    </aside>`;
  }

  function topbarHTML() {
    return `<header class="topbar">
      <div class="shop-switch"><span class="shop-dot" style="background:${state.ownerView ? 'var(--purple)' : (currentShop().status === '已连接' ? 'var(--green)' : 'var(--muted)')}"></span><select onchange="setShop(this.value)" style="border:0;background:transparent;outline:none;font-size:12.5px;font-weight:600;color:var(--ink);max-width:190px"><option value="__all__" ${state.ownerView ? 'selected' : ''}>老板视角 · 全部店铺</option>${D.shops.map(s => `<option value="${s.id}" ${!state.ownerView && state.shopId === s.id ? 'selected' : ''}>${esc(s.name)}${s.status === '未连接' ? '（未连接）' : ''}</option>`).join('')}</select>${state.ownerView ? '<span class="pill purple">汇总</span>' : ''}</div>
      <div class="top-search">${icon('search', 16)}<input id="topSearch" value="${esc(state.prodQuery)}" placeholder="搜索货号 / SKU / 商品名，回车直达 360" onkeydown="topSearchKey(event)"></div>
      <div class="top-actions">
        <span class="status-chip" id="syncChip"><span class="dot" style="background:${state.sync === 'sync' ? 'var(--orange)' : 'var(--green)'}"></span>${state.sync === 'sync' ? '同步中…' : '已同步 · 2 分钟前'}</span>
        <button class="btn sm ghost" onclick="openPrdIndex()">${icon('help', 14)} PRD 索引</button>
        <button class="btn sm prd-btn" onclick="togglePrd()">${state.prdOn ? '关闭批注' : 'PRD 批注'}</button>
        <button class="icon-btn" onclick="toggleTheme()" title="切换主题">${state.theme === 'dark' ? icon('sun', 16) : icon('moon', 16)}</button>
      </div>
    </header>`;
  }

  function pageHead(title, sub, actions, crumb) {
    return `<div class="breadcrumb">${crumb || 'Ozon 看板'}</div>
      <div class="page-head"><div><h1>${title}</h1><p>${sub}</p></div><div class="page-actions">${actions || ''}</div></div>`;
  }
  const prdPin = (page, n) => `<button class="prd-pin" onclick="openPrd('${page}',${n})" title="PRD 说明">${n}</button>`;
  const kpi = (k, v, s, tone, small) => `<div class="kpi ${tone || ''}"><div class="k">${k}</div><div class="v ${small ? 'sm' : ''}">${v}</div><div class="s">${s || ''}</div></div>`;
  const delta = (v, good) => `<span class="delta ${good === false ? 'bad' : ''}">${v}</span>`;

  function lineChart(labels, series, opts) {
    opts = opts || {};
    const W = 820, H = opts.height || 230, L = 44, R = 16, T = 16, B = 28;
    const iw = W - L - R, ih = H - T - B;
    const nPts = labels.length;
    let max = 1;
    series.forEach(s => s.values.forEach(v => { if (v != null && isFinite(v)) max = Math.max(max, v); }));
    max *= 1.16;
    const x = i => L + (nPts <= 1 ? iw / 2 : iw * i / (nPts - 1));
    const y = v => T + ih - (Math.max(0, v) / max) * ih;
    let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">`;
    for (let g = 0; g <= 4; g++) {
      const gy = T + ih * g / 4;
      out += `<line class="grid" x1="${L}" y1="${gy}" x2="${W - R}" y2="${gy}"/>`;
      out += `<text x="${L - 6}" y="${gy + 3}" text-anchor="end">${n(max * (1 - g / 4))}</text>`;
    }
    const step = Math.max(1, Math.ceil(nPts / 7));
    labels.forEach((lb, i) => { if (i % step && i !== nPts - 1) return; out += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${lb}</text>`; });
    series.forEach(s => {
      let d = '', started = false;
      s.values.forEach((v, i) => {
        if (v == null || !isFinite(v)) { started = false; return; }
        d += (started ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' ';
        started = true;
      });
      out += `<path class="line" d="${d}" stroke="${s.color || 'var(--blue)'}"/>`;
      s.values.forEach((v, i) => {
        if (v == null || !isFinite(v)) return;
        if (nPts <= 16 || i === nPts - 1) out += `<circle class="dot" cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="2.6" fill="${s.color || 'var(--blue)'}"/>`;
      });
    });
    const band = nPts <= 1 ? iw : iw / (nPts - 1);
    labels.forEach((lb, i) => {
      const tip = `<div class="tip-title">${esc(lb)}</div>` + series.map(s => {
        const v = s.values[i];
        return `<div class="tip-row"><i style="background:${s.color || 'var(--blue)'}"></i>${esc(s.name)}<b>${v == null || !isFinite(v) ? '—' : fmtSeries(s, v)}</b></div>`;
      }).join('');
      out += `<rect class="chart-hit" x="${(x(i) - band / 2).toFixed(1)}" y="${T}" width="${Math.max(6, band).toFixed(1)}" height="${ih}" data-tip="${esc(tip)}"/>`;
    });
    out += `</svg>`;
    return out;
  }

  function barsChart(labels, values, opts) {
    if (typeof opts === 'string') opts = { color: opts };
    opts = opts || {};
    const W = 820, H = 220, L = 40, R = 14, T = 14, B = 28;
    const iw = W - L - R, ih = H - T - B;
    const max = Math.max(...values, 1) * 1.15;
    const bw = Math.max(10, iw / values.length * 0.58);
    let out = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
    for (let g = 0; g <= 4; g++) {
      const gy = T + ih * g / 4;
      out += `<line class="grid" x1="${L}" y1="${gy}" x2="${W - R}" y2="${gy}"/><text x="${L - 6}" y="${gy + 3}" text-anchor="end">${n(max * (1 - g / 4))}</text>`;
    }
    values.forEach((v, i) => {
      const x = L + iw * (i + .5) / values.length;
      const h = (v / max) * ih;
      out += `<rect x="${x - bw / 2}" y="${T + ih - h}" width="${bw}" height="${h}" rx="3" fill="${opts.color || 'var(--blue)'}" opacity=".88"/>`;
      out += `<text x="${x}" y="${H - 8}" text-anchor="middle">${labels[i]}</text>`;
    });
    const band = iw / values.length;
    values.forEach((v, i) => {
      const tip = `<div class="tip-title">${esc(labels[i])}</div><div class="tip-row"><i style="background:${opts.color || 'var(--blue)'}"></i>${esc(opts.name || '数值')}<b>${opts.fmt === 'rub' ? rub(v) : n(v)}</b></div>`;
      out += `<rect class="chart-hit" x="${(L + band * i).toFixed(1)}" y="${T}" width="${band.toFixed(1)}" height="${ih}" data-tip="${esc(tip)}"/>`;
    });
    return out + `</svg>`;
  }

  function stackedBars(labels, series) {
    const W = 820, H = 235, L = 44, R = 14, T = 14, B = 30;
    const iw = W - L - R, ih = H - T - B;
    const totals = labels.map((_, i) => series.reduce((a, s) => a + (s.values[i] || 0), 0));
    const max = Math.max(...totals, 1) * 1.2;
    const bw = Math.max(12, iw / labels.length * 0.5);
    let out = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
    for (let g = 0; g <= 4; g++) {
      const gy = T + ih * g / 4;
      out += `<line class="grid" x1="${L}" y1="${gy}" x2="${W - R}" y2="${gy}"/><text x="${L - 6}" y="${gy + 3}" text-anchor="end">${n(max * (1 - g / 4))}</text>`;
    }
    labels.forEach((lb, i) => {
      let acc = 0;
      const cx = L + iw * (i + .5) / labels.length;
      series.forEach(s => {
        const v = s.values[i] || 0;
        const h = v / max * ih;
        out += `<rect x="${cx - bw / 2}" y="${T + ih - acc - h}" width="${bw}" height="${h}" fill="${s.color}" opacity=".9"/>`;
        acc += h;
      });
      out += `<text x="${cx}" y="${H - 8}" text-anchor="middle">${lb}</text>`;
    });
    const band = iw / labels.length;
    labels.forEach((lb, i) => {
      const tip = `<div class="tip-title">${esc(lb)}</div>` + series.map(s => `<div class="tip-row"><i style="background:${s.color}"></i>${esc(s.name)}<b>${n(s.values[i] || 0)}</b></div>`).join('') + `<div class="tip-row tip-total">合计<b>${n(totals[i])}</b></div>`;
      out += `<rect class="chart-hit" x="${(L + band * i).toFixed(1)}" y="${T}" width="${band.toFixed(1)}" height="${ih}" data-tip="${esc(tip)}"/>`;
    });
    return out + `</svg>`;
  }

  function overlayChart(labels, bars, lineValues, opts) {
    opts = opts || {};
    const W = 820, H = 240, L = 44, R = 46, T = 14, B = 30;
    const iw = W - L - R, ih = H - T - B;
    const maxBar = Math.max(...bars, 1) * 1.25;
    const maxLine = Math.max(...lineValues, 1) * 1.35;
    let out = `<svg class="chart" viewBox="0 0 ${W} ${H}">`;
    for (let g = 0; g <= 4; g++) {
      const gy = T + ih * g / 4;
      out += `<line class="grid" x1="${L}" y1="${gy}" x2="${W - R}" y2="${gy}"/>`;
      out += `<text x="${L - 6}" y="${gy + 3}" text-anchor="end">${n(maxBar * (1 - g / 4))}</text>`;
      out += `<text x="${W - R + 6}" y="${gy + 3}" text-anchor="start">${(maxLine * (1 - g / 4)).toFixed(1)}</text>`;
    }
    const bw = Math.max(12, iw / labels.length * 0.46);
    labels.forEach((lb, i) => {
      const x = L + iw * (i + .5) / labels.length;
      const h = bars[i] / maxBar * ih;
      out += `<rect x="${x - bw / 2}" y="${T + ih - h}" width="${bw}" height="${h}" rx="3" fill="var(--blue)" opacity=".28"/>`;
      out += `<text x="${x}" y="${H - 8}" text-anchor="middle">${lb}</text>`;
    });
    const x = i => L + (labels.length <= 1 ? iw / 2 : iw * i / (labels.length - 1));
    const y = v => T + ih - (v / maxLine) * ih;
    let d = '';
    lineValues.forEach((v, i) => { d += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' '; });
    out += `<path class="line" d="${d}" stroke="var(--green)"/>`;
    lineValues.forEach((v, i) => { out += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="2.6" fill="var(--green)" stroke="var(--card)"/>`; });
    const band = iw / labels.length;
    labels.forEach((lb, i) => {
      const tip = `<div class="tip-title">${esc(lb)}</div><div class="tip-row"><i style="background:var(--blue)"></i>${esc(opts.barName || '广告曝光')}<b>${n(bars[i])}</b></div><div class="tip-row"><i style="background:var(--green)"></i>${esc(opts.lineName || '自然订单')}<b>${n(lineValues[i])}</b></div>`;
      out += `<rect class="chart-hit" x="${(L + band * i).toFixed(1)}" y="${T}" width="${band.toFixed(1)}" height="${ih}" data-tip="${esc(tip)}"/>`;
    });
    return out + `</svg>`;
  }

  function sparkline(values, color) {
    const W = 78, H = 22, max = Math.max(...values, 1), min = Math.min(...values, 0);
    const x = i => 2 + (W - 4) * i / Math.max(1, values.length - 1);
    const y = v => H - 3 - (v - min) / Math.max(1, max - min) * (H - 6);
    let d = '';
    values.forEach((v, i) => { d += (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' '; });
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path d="${d}" fill="none" stroke="${color || 'var(--blue)'}" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  }

  const thumb = p => `<div class="thumb">${p.emoji || '📦'}</div>`;
  const billOf = p => ({ p1: 0.04, p2: 0.7, p3: 0.1, p4: 0.6, p5: 0.199, p6: 0.25 }[p.id] || '—');
  const stockBar = p => {
    const t = stockTotal(p);
    if (!t) return `<div class="stockbar"><span style="width:100%;background:var(--line);color:var(--muted)">0</span></div>`;
    const seg = [['rf', p.stock.rfbs], ['fb', p.stock.fbp], ['og', p.stock.ogl], ['fs', p.stock.fbs], ['fo', p.stock.fbo]].filter(x => x[1] > 0);
    return `<div class="stockbar">${seg.map(([c, v]) => `<span class="${c}" style="width:${v / t * 100}%">${v > 8 ? v : ''}</span>`).join('')}</div>`;
  };
  const daysCover = p => { const d = p.sales30 / 30; return d ? Math.round(stockTotal(p) / d) : Infinity; };
  const daysCoverText = p => { const d = daysCover(p); return isFinite(d) ? d + ' 天' : '—'; };
  function invDetail(p) {
    const t = stockTotal(p), daily = p.sales30 / 30, cover = daily ? t / daily : Infinity;
    if (t === 0) return { key: 'stockout', label: '断货', tone: 'bad', cover: 0, reason: '总可用库存 = 0' };
    if (isFinite(cover) && cover < state.invLowDays) return { key: 'low', label: '低库存', tone: 'warn', cover: cover, reason: `可售天数 ${cover.toFixed(1)} 天 < ${state.invLowDays} 天` };
    if (p.sales30 <= state.invSlowSales && t > state.invSlowStock) return { key: 'slow', label: '滞销', tone: 'gray', cover: cover, reason: `近 30 天销量 ≤ ${state.invSlowSales} 且总库存 > ${state.invSlowStock}` };
    return { key: 'healthy', label: '健康', tone: 'ok', cover: cover, reason: '不满足断货 / 低库存 / 滞销条件' };
  }
  const invStatus = p => { const d = invDetail(p); return [d.label, d.tone]; };
  const typeLabel = t => t === 'rfbs' ? 'rFBS' : t === 'fbp' ? 'FBP' : t === 'ogl' ? 'OGL' : t.toUpperCase();
  function warehouseRows(p) {
    if (p.warehouses && p.warehouses.length) return p.warehouses;
    return STOCK_TYPES.map(t => ({ type: typeLabel(t[0]), name: t[0] === 'rfbs' ? '深圳仓' : t[0] === 'fbp' ? '莫斯科 Partner 仓' : t[0] === 'ogl' ? '义乌 OGL 仓' : '—', available: p.stock[t[0]] || 0, reserved: 0 }));
  }
  const stockByType = p => STOCK_TYPES.map(t => `<span class="type-chip">${t[1]} <b>${p.stock[t[0]] || 0}</b></span>`).join('');
  const marginCell = p => {
    if (p.missingCost) return `<b class="warn">待补成本</b><div class="pmeta">去成本档案录入</div>`;
    const bm = bestMode(p);
    return `<b class="${bestMargin(p) < targetMarginOf(p) ? 'down' : 'up'}">${pct(bestMargin(p))}</b><div class="pmeta">${bm} 最优</div>`;
  };

  function filteredProducts() {
    let list = P.slice();
    const q = state.prodQuery.trim().toLowerCase();
    if (q) list = list.filter(p => (p.name + p.offer + p.sku).toLowerCase().includes(q));
    if (state.prodFilter === 'loss') list = list.filter(profitWarning);
    if (state.prodFilter === 'low') list = list.filter(p => invDetail(p).key !== 'healthy');
    if (state.prodFilter === 'promo') list = list.filter(p => p.promo);
    if (state.prodFilter === 'missing') list = list.filter(p => p.missingCost);
    return list;
  }

  function productRow(p) {
    const st = invDetail(p), risk = p.promo && p.promo.risk;
    return `<tr class="clickable" onclick="openProduct('${p.id}')">
      <td><div class="flex">${thumb(p)}<div><div class="pname">${esc(p.name)}</div><div class="pmeta">${esc(p.offer)} · SKU ${p.sku}</div></div></div></td>
      <td class="num">${rub(p.price)}<div class="pmeta">${cny(p.priceCny)}</div></td>
      <td class="num">${marginCell(p)}</td>
      <td><span class="pill ${p.missingCost ? 'gray' : 'info'}">${p.missingCost ? '待补成本' : bestMode(p)}</span></td>
      <td>${stockBar(p)}<div class="pmeta">${stockTotal(p)} 件 · 可售 ${daysCoverText(p)}</div></td>
      <td class="num">${pct(p.adOrders30 / Math.max(1, p.sales30) * 100)}</td>
      <td>${risk ? '<span class="pill bad"><span class="dot"></span>低于底价</span>' : (p.promo ? '<span class="pill ok">价格安全</span>' : '<span class="pill gray">未参加</span>')}</td>
      <td><span class="pill ${st.tone}">${st.label}</span></td>
      <td><button class="btn sm" onclick="event.stopPropagation();openCostArchive('${p.id}')">${p.missingCost ? '补成本' : '成本档案'}</button></td>
    </tr>`;
  }

  function pageDashboard() {
    const m = currentMetrics(), counts = warningCounts();
    const sel = state.dashProduct !== 'all' ? byId(state.dashProduct) : null;
    const revenue = sel ? sel.revenue30 : m.revenue;
    const orders = sel ? sel.sales30 : m.orders;
    const ad = sel ? sel.adSpend30 : m.ad;
    const organicShare = sel ? sel.organicOrders30 / Math.max(1, sel.sales30) * 100 : m.organic;
    const organic = Math.round(orders * organicShare / 100);
    const range = state.chartRange;
    const labels = D.trend30.labels.slice(-range);
    let revSeries = D.trend30.revenue.slice(-range);
    let adSeries = D.trend30.adSpend.slice(-range);
    if (sel) {
      const lastRev = D.trend30.revenue[D.trend30.revenue.length - 1] || 1;
      const lastAd = D.trend30.adSpend[D.trend30.adSpend.length - 1] || 1;
      revSeries = revSeries.map(v => Math.round(sel.revenue30 / 30 * v / lastRev));
      adSeries = adSeries.map(v => Math.round(sel.adSpend30 / 30 * v / lastAd));
    }
    const top = (sel ? [sel] : P).slice(0, 6);
    return `${pageHead('经营总览', '昨天赚了多少、哪里在漏钱、今天先处理什么。库存 / 利润 / 促销 KPI 点击可直接看 SKU 明细。',
      `<button class="btn sm" onclick="syncNow()">${icon('data', 13)} 同步</button><button class="btn sm primary" onclick="openWarningDetail('promo')">处理促销风险</button>`,
      `Ozon 辅助系统 / <b>经营总览</b>`)}
      ${D.meta && D.meta.real && D.meta.real.enabled ? `<div class="banner blue" style="margin-bottom:10px"><div class="b-ico">i</div><div><b>真实数据模式</b> · ${esc(D.meta.real.shop || '')} · ${esc(D.meta.real.at || '')} · 商品 ${D.meta.real.products || 0} · 订单 ${D.meta.real.orders || 0}${D.meta.notes && D.meta.notes.length ? ' · ' + D.meta.notes.map(esc).join('；') : ''}<button class="btn sm" style="margin-left:8px" onclick="go('settings')">管理 / 同步</button></div></div>` : ''}
      ${state.ownerView ? `<div class="banner purple" style="margin-bottom:10px"><div class="b-ico">◉</div><div><b>老板视角 · 全部店铺汇总</b>：KPI 为 ${D.shops.filter(s => s.status === '已连接').length} 个已连接店铺合计；商品明细仅展示当前店铺「${esc(currentShop().name)}」。<button class="btn sm" style="margin-left:8px" onclick="go('settings')">管理店铺</button></div></div>` : ''}
      <div class="banner red" style="margin-bottom:12px"><div class="b-ico">⚠</div><div><b>${counts.promo} 个商品的活动价低于保本价</b>，预计单件亏损最高 ₽15.5。保本价来自「商品成本档案」。<button class="btn sm" style="margin-left:8px" onclick="openWarningDetail('promo')">查看是哪些 SKU</button></div></div>
      <div class="grid g6">
        ${kpi('订单金额', rub(revenue), delta('+12.4%') + (sel ? ' 近 30 天' : ' 环比上周'), 'blue')}
        ${kpi('订单量', n(orders) + ' 件', delta('+8.1%') + (sel ? ' 近 30 天' : ' 环比上周'))}
        ${kpi('广告花费', rub(ad), '占订单金额 ' + pct(ad / Math.max(1, revenue) * 100))}
        ${kpi('自然订单占比', pct(organicShare), `${organic} / ${orders} 件`, 'green')}
        <div class="kpi red clickable" onclick="openWarningDetail('stock')"><div class="k">库存预警 <span class="kpi-arrow">→</span></div><div class="v">${counts.stock} SKU</div><div class="s">断货 / 低库存 / 滞销 · 点击看明细</div></div>
        <div class="kpi red clickable" onclick="openWarningDetail('profit')"><div class="k">利润预警 <span class="kpi-arrow">→</span></div><div class="v">${counts.profit} SKU</div><div class="s">低于目标利润率 · 点击看明细</div></div>
      </div>
      <div class="grid g4" style="margin-top:12px">
        <div class="kpi red clickable" onclick="openWarningDetail('promo')"><div class="k">促销风险 ${prdPin('dashboard', 1)}</div><div class="v">${counts.promo}</div><div class="s">低于保本价 · 点击看 SKU</div></div>
        <div class="kpi clickable" onclick="openWarningDetail('stock')"><div class="k">库存预警</div><div class="v">${counts.stock}</div><div class="s">${P.filter(p => invDetail(p).key === 'stockout').length} 断货 · ${P.filter(p => invDetail(p).key === 'low').length} 低库存 · ${P.filter(p => invDetail(p).key === 'slow').length} 滞销</div></div>
        <div class="kpi clickable" onclick="openWarningDetail('profit')"><div class="k">利润预警</div><div class="v">${counts.profit}</div><div class="s">低于目标利润率 15%</div></div>
        <div class="kpi green clickable" onclick="go('data')"><div class="k">同步状态</div><div class="v" style="font-size:18px">正常</div><div class="s">5 个模块 · 2 分钟前</div></div>
      </div>
      <div class="grid" style="grid-template-columns:1.7fr .9fr;margin-top:14px">
        <div class="card"><div class="card-head"><div><h3>近 ${range} 天趋势 ${prdPin('dashboard', 2)}</h3><div class="sub">${sel ? '当前商品：' + esc(sel.name) + ' · ' : ''}订单金额 / 广告花费 · 莫斯科 T-1</div></div><div class="chart-tools"><div class="chips">${rangeChips('chartRange', range)}</div><select onchange="setDashProduct(this.value)" title="商品筛选"><option value="all" ${!sel ? 'selected' : ''}>全部商品</option>${P.map(x => `<option value="${x.id}" ${sel && sel.id === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>
          <div class="card-body">${lineChart(labels, [{ name: '订单金额', color: 'var(--blue)', values: revSeries, fmt: 'rub' }, { name: '广告花费', color: 'var(--orange)', values: adSeries, fmt: 'rub' }], { height: 245 })}</div>
        </div>
        <div class="card"><div class="card-head"><div><h3>今天先处理</h3><div class="sub">按影响金额排序 · 可下钻</div></div></div>
          <div class="card-body">
            <div class="tl-item red clickable" onclick="openWarningDetail('promo')"><div class="t">促销 · 高</div><div class="b">狗冬季保暖鞋 M 活动价 ₽359，低于保本价 ₽399 <span class="up">看明细 →</span></div></div>
            <div class="tl-item red clickable" onclick="openWarningDetail('promo')"><div class="t">促销 · 高</div><div class="b">圣诞猫窝活动价 ₽2,490，低于保本价 ₽2,680 <span class="up">看明细 →</span></div></div>
            <div class="tl-item clickable" onclick="openWarningDetail('stock')"><div class="t">库存 · 中</div><div class="b">狗鞋 M / 猫窝 rFBS 库存为 0，FBP 仅剩 8 / 0 <span class="up">看仓库 →</span></div></div>
            <div class="tl-item clickable" onclick="openWarningDetail('profit')"><div class="t">利润 · 中</div><div class="b">狗窝最优利润率 10.8%，低于目标 15% <span class="up">看成本 →</span></div></div>
            <div class="divider"></div>
            <button class="btn primary" style="width:100%" onclick="openWarningDetail('all')">查看全部预警明细</button>
          </div>
        </div>
      </div>
      <div class="section-title"><h2>商品表现 Top 6 ${prdPin('dashboard', 3)}</h2><span class="cap">按最优利润率 / 库存风险综合排序 · 竞价物流取 FBP / OGL / rFBS 最优</span></div>
      ${state.ownerView ? `<div class="banner blue" style="margin-bottom:8px"><div class="b-ico">i</div><div>商品明细仅展示当前店铺「${esc(currentShop().name)}」；其他店铺只汇总 KPI，不混合商品行。</div></div>` : ''}
      <div class="card flush"><div class="table-wrap"><table><thead><tr><th>商品</th><th class="num">售价</th><th class="num">最优利润率</th><th>最优物流</th><th>库存</th><th class="num">广告占比</th><th>活动</th><th>状态</th><th></th></tr></thead><tbody>${top.map(productRow).join('')}</tbody></table></div></div>`;
  }

  function pageProducts() {
    const list = filteredProducts();
    return `${pageHead('商品', '统一管理 SKU 的利润、库存、活动与成本档案；成本不再依赖本地 Excel。',
      `<button class="btn sm" onclick="syncProducts()">从 Ozon 同步</button><button class="btn sm" onclick="openNewProduct()">＋ 新产品</button><button class="btn sm" onclick="exportProducts()">导出当前筛选</button><button class="btn sm primary" onclick="go('profit')">利润测算</button>`,
      `Ozon 辅助系统 / <b>商品</b>`)}
      ${productCards(list)}
      ${state.ownerView ? `<div class="banner purple" style="margin-bottom:10px"><div class="b-ico">◉</div><div><b>老板视角：</b>商品明细仅展示当前店铺「${esc(currentShop().name)}」，不会把多店铺 SKU 混在一张表里。</div></div>` : ''}
      <div class="toolbar">
        <input id="prodSearch" value="${esc(state.prodQuery)}" placeholder="搜索货号 / SKU / 商品名…" oninput="onProdSearch(this.value)">
        <div class="chips">${[['all', '全部'], ['loss', '利润预警'], ['low', '库存预警'], ['promo', '有活动'], ['missing', '待补成本']].map(([k, l]) => `<button class="chip ${state.prodFilter === k ? 'on' : ''}" onclick="setProdFilter('${k}')">${l}</button>`).join('')}</div>
        <span class="spacer"></span><span class="small muted" id="prodCount">${list.length} 个 SKU</span>
      </div>
      <div class="card flush"><div class="table-wrap"><table><thead><tr><th>商品</th><th class="num">售价</th><th class="num">最优利润率</th><th>最优物流</th><th>库存（rFBS / FBP / OGL）</th><th class="num">广告占比</th><th>活动</th><th>状态</th><th>成本</th></tr></thead><tbody id="prodRows">${list.map(productRow).join('') || `<tr><td colspan="9"><div class="empty">没有符合条件的商品。试试清空筛选，或新增一个产品并补录成本。</div></td></tr>`}</tbody></table></div></div>
      <div class="banner blue" style="margin-top:12px"><div class="b-ico">i</div><div><b>成本档案：</b>采购成本（rFBS / FBP / OGL）、国内运费 + 货代、广告占比、提现费率、其他费率、退货损失率、目标利润率都在商品内维护；保本价由这些参数计算，促销守护与利润测算共用同一份档案。缺成本时显示「待补成本」，不按 0 计算。</div></div>`;
  }

  function pageProduct360() {
    const p = byId(state.product), st = invDetail(p), risk = p.promo && p.promo.risk;
    const bm = p.missingCost ? null : bestMargin(p), bmode = bestMode(p);
    const trend = D.trend30.revenue.slice(-14).map(v => Math.round(p.revenue30 / 30 * v / D.trend30.revenue[D.trend30.revenue.length - 1]));
    return `${pageHead(esc(p.name), `${esc(p.offer)} · SKU ${p.sku} · ${D.meta && D.meta.real && D.meta.real.enabled ? '真实数据' : '演示数据'}`, `<button class="btn sm" onclick="openCostArchive('${p.id}')">成本档案 / 保本价</button><button class="btn sm" onclick="openWarehouse('${p.id}')">仓库明细</button><button class="btn sm" onclick="go('products')">返回列表</button><button class="btn sm primary" onclick="go('profit',{product:'${p.id}'})">利润测算</button>`, `Ozon 辅助系统 / 商品 / <b>商品 360</b>`)}
      <div class="card" style="margin-bottom:12px"><div class="p360-head">${thumb(p).replace('class="thumb"', 'class="p360-thumb"')}
        <div style="flex:1;min-width:0"><div class="flex between wrap"><div><h1 class="p360-title">${esc(p.name)}</h1><div class="p360-meta"><span>${esc(p.offer)}</span><span>SKU ${p.sku}</span><span class="pill ${st.tone}">${st.label}</span>${p.missingCost ? '<span class="pill warn">待补成本</span>' : ''}${risk ? '<span class="pill bad">活动价低于底价</span>' : ''}</div></div><div style="text-align:right"><div class="p360-price">${rub(p.price)}</div><div class="pmeta">${cny(p.priceCny)} · 建议零售价</div></div></div>
        <div class="grid g4" style="margin-top:14px">${kpi('总库存', n(stockTotal(p)) + ' 件', `rFBS ${p.stock.rfbs} · FBP ${p.stock.fbp} · OGL ${p.stock.ogl}`, '')}${kpi('近 30 天销量', n(p.sales30) + ' 件', rub(p.revenue30) + ' 销售额', '')}${kpi('广告占比', pct(p.adOrders30 / Math.max(1, p.sales30) * 100), `${p.adOrders30} 广告 / ${p.organicOrders30} 自然`, '')}${kpi('最优物流', p.missingCost ? '待补成本' : bmode, p.missingCost ? '成本档案未填写' : '利润率 ' + pct(bm), 'blue')}</div></div></div></div>
      <div class="p360-grid">
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>利润 ${prdPin('product360', 1)}</h3><span class="small muted">三物流方案 · 共用成本档案</span></div>
          ${p.missingCost ? `<div class="empty" style="padding:16px 0">成本档案未填写，利润率显示「待补成本」。</div><button class="btn sm primary" onclick="openCostArchive('${p.id}')">去补成本 →</button>` : ['rfbs', 'fbp', 'ogl'].map(m => `<div class="flex between" style="padding:6px 0;border-bottom:1px dashed var(--line)"><span class="small"><b>${m.toUpperCase()}</b> ${p.profit[m].zone}</span><span class="small"><b class="${p.best === m.toUpperCase() ? 'up' : ''}">${pct(p.profit[m].margin)}</b> · ${cny(p.profit[m].profit)}</span></div>`).join('')}
          <button class="btn sm" style="margin-top:10px" onclick="openCostArchive('${p.id}')">成本档案 / 保本价 →</button></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>流量结构 ${prdPin('product360', 2)}</h3><span class="small muted">近 30 天</span></div>
          <div class="flex between"><div><div class="big" style="font-size:26px;font-weight:750">${p.sales30}</div><div class="small muted">总订单</div></div><div style="text-align:right"><div class="small">广告 <b>${p.adOrders30}</b> · 自然 <b>${p.organicOrders30}</b></div><div class="small muted">广告占比 ${pct(p.adOrders30 / Math.max(1, p.sales30) * 100)}</div></div></div>
          <div class="progress" style="height:10px;margin-top:12px"><i style="width:${p.adOrders30 / Math.max(1, p.sales30) * 100}%"></i></div>
          <button class="btn sm" style="margin-top:10px" onclick="go('traffic',{product:'${p.id}'})">看流量结构 →</button></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>关键词与搜索量 ${prdPin('product360', 3)}</h3><span class="small muted">近 7 天</span></div>
          <div class="grid g3">${kpi('搜索人数', n(p.search.users7), '', '', true)}${kpi('订单', n(p.search.orders7), '', '', true)}${kpi('GMV', rub(p.search.gmv7), '', '', true)}</div>
          <div class="table-wrap" style="margin-top:8px"><table><thead><tr><th>关键词</th><th class="num">搜索人数</th><th class="num">排名</th></tr></thead><tbody>${keywordsFor(p).slice(0,3).map(k => `<tr><td class="small">${esc(k.q)}</td><td class="num">${n(k.users)}</td><td class="num">${k.pos == null ? '—' : k.pos}</td></tr>`).join('')}</tbody></table></div>
          <button class="btn sm" style="margin-top:8px" onclick="go('search',{product:'${p.id}'})">在搜索可见性中查看全部关键词 →</button></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>库存与仓库 ${prdPin('product360', 4)}</h3><span class="small muted">按物流类型 / 仓库</span></div>
          <div class="grid g3">${kpi('rFBS', n(p.stock.rfbs), '深圳仓', '', true)}${kpi('FBP', n(p.stock.fbp), '莫斯科 Partner', '', true)}${kpi('OGL', n(p.stock.ogl), '义乌 OGL 仓', '', true)}</div>
          <div class="small muted" style="margin-top:8px">可售 ${daysCoverText(p)} · ${st.label} · ${esc(st.reason)}</div>
          <button class="btn sm" style="margin-top:8px" onclick="openWarehouse('${p.id}')">仓库明细 →</button> <button class="btn sm" style="margin-top:8px" onclick="openStockRules()">判断标准</button></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>促销 ${prdPin('product360', 5)}</h3><span class="small muted">保本价来自成本档案</span></div>
          ${p.promo ? `<div class="flex between"><div><div class="small"><b>${esc(p.promo.name)}</b></div><div class="small muted">活动价 ${rub(p.promo.actionPrice)} · 保本价 ${rub(p.promo.floor)}</div></div><span class="pill ${p.promo.risk ? 'bad' : 'ok'}">${p.promo.risk ? '亏损风险' : '价格安全'}</span></div><div class="small ${p.promo.risk ? 'down' : 'up'}" style="margin-top:8px">${p.promo.risk ? `单件亏损约 ${rub(p.promo.loss)}` : '活动价高于底价'}</div>` : `<div class="empty" style="padding:12px 0">当前没有参加活动</div>`}
          <button class="btn sm" style="margin-top:8px" onclick="openCostArchive('${p.id}')">看成本档案 →</button></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>近 14 天销售额</h3><span class="small muted">悬停看每日数值</span></div>${lineChart(D.trend30.labels.slice(-14), [{ name: '销售额', color: 'var(--blue)', values: trend, fmt: 'rub' }], { height: 170 })}</div>
      </div>`;
  }

  function computePlan(p, mode, priceRub, adPct, fx) {
    const base = p.profit[mode];
    const priceCny = priceRub / (fx || 12.25);
    const commPct = base.comm / (p.priceCny || 1) * 100;
    const comm = priceCny * commPct / 100;
    const ad = priceCny * adPct / 100;
    const withdraw = priceCny * 0.012;
    const other = priceCny * 0.0383;
    const ret = priceCny * 0.037;
    const total = base.cost + base.domestic + comm + ad + withdraw + other + ret + base.freight;
    const profit = priceCny - total;
    return { ...base, priceCny, comm, ad, withdraw, other, ret, total, profit, margin: priceCny ? profit / priceCny * 100 : 0 };
  }


  function productCards(list) {
    return `<div class="section-title"><h2>商品卡片</h2><span class="cap">从 Ozon API 同步的商品信息 · 点击卡片进 360</span></div>
      <div class="grid g3" style="margin-bottom:12px">${list.map(p => {
        const st = invDetail(p);
        const bm = p.missingCost ? '待补成本' : bestMode(p) + ' · ' + pct(bestMargin(p));
        return `<div class="card pad" style="cursor:pointer" onclick="openProduct('${p.id}')">
          <div class="flex">${thumb(p)}<div style="min-width:0"><div class="pname">${esc(p.name)}</div><div class="pmeta">${esc(p.offer)} · SKU ${p.sku}</div></div></div>
          <div class="flex between" style="margin-top:10px"><b>${rub(p.price)}</b><span class="pill ${st.tone}">${st.label}</span></div>
          <div class="small muted" style="margin-top:5px">最优 ${bm} · 库存 ${stockTotal(p)} 件</div>
          <div class="flex" style="margin-top:8px;flex-wrap:wrap">
            <button class="btn sm" onclick="event.stopPropagation();openProduct('${p.id}')">360</button>
            <button class="btn sm" onclick="event.stopPropagation();go('search',{product:'${p.id}'})">关键词</button>
            <button class="btn sm" onclick="event.stopPropagation();openCostArchive('${p.id}')">成本</button>
          </div>
        </div>`;
      }).join('')}</div>`;
  }

  function pagePricing() {
    const p = byId(state.pricingProduct || 'p1');
    const cs = p.costSettings || {};
    const cost = Number(cs.costR != null ? cs.costR : p.profit.rfbs.cost) || 0;
    const domestic = Number(cs.domestic != null ? cs.domestic : p.profit.rfbs.domestic) || 0;
    const freight = Number(p.profit.rfbs.freight) || 0;
    const comm = Number((p.profit.rfbs.comm / (p.priceCny || 1) * 100).toFixed(1)) || 12;
    const ad = Number(cs.adPct != null ? cs.adPct : 10) || 10;
    const withdraw = Number(cs.withdraw != null ? cs.withdraw : 1.2) || 1.2;
    const other = Number(cs.other != null ? cs.other : 3.83) || 3.83;
    const ret = Number(cs.ret != null ? cs.ret : 3.7) || 3.7;
    const target = Number(cs.targetMargin != null ? cs.targetMargin : 20) || 20;
    return `${pageHead('定价计算器', '按成本、物流、佣金、广告、提现/退货与目标利润率，反推建议售价与保本价；参考 Menglar 定价计算器。',
      `<a class="btn sm" href="https://ozon.menglar.com/tools/" target="_blank" rel="noopener">参考 Menglar 定价计算器</a><button class="btn sm primary" onclick="usePricing()">用建议售价</button>`, `Ozon 辅助系统 / <b>定价计算器</b>`)}
      <div class="toolbar"><span class="small muted">商品</span><select onchange="setPricingProduct(this.value)" style="min-width:320px">${P.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><span class="spacer"></span><span class="pill info">公式：售价 = 固定成本 ÷（1 − 变动费率 − 目标利润率）</span></div>
      <div class="grid" style="grid-template-columns:1.05fr .95fr">
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>输入成本与费率 ${prdPin('pricing', 1)}</h3><span class="small muted">改动即时重算</span></div>
          <div class="param"><label>采购成本（¥）</label><input id="prCost" type="number" step="0.01" value="${cost.toFixed(2)}" oninput="recalcPricing()"></div>
          <div class="param"><label>国内运费 + 货代（¥）</label><input id="prDomestic" type="number" step="0.01" value="${domestic.toFixed(2)}" oninput="recalcPricing()"></div>
          <div class="param"><label>国外运费（¥，rFBS）</label><input id="prFreight" type="number" step="0.01" value="${freight.toFixed(2)}" oninput="recalcPricing()"></div>
          <div class="param"><label>佣金率（%）</label><input id="prComm" type="number" step="0.1" value="${comm}" oninput="recalcPricing()"></div>
          <div class="param"><label>广告占比（%）</label><input id="prAd" type="number" step="0.1" value="${ad}" oninput="recalcPricing()"></div>
          <div class="param"><label>提现费率（%）</label><input id="prWithdraw" type="number" step="0.1" value="${withdraw}" oninput="recalcPricing()"></div>
          <div class="param"><label>其他费率（%）</label><input id="prOther" type="number" step="0.1" value="${other}" oninput="recalcPricing()"></div>
          <div class="param"><label>退货损失率（%）</label><input id="prRet" type="number" step="0.1" value="${ret}" oninput="recalcPricing()"></div>
          <div class="param"><label>汇率（1 ¥ = ₽）</label><input id="prFx" type="number" step="0.01" value="12.25" oninput="recalcPricing()"></div>
          <div class="param"><label>目标利润率（%）</label><input id="prTarget" type="number" step="0.5" value="${target}" oninput="recalcPricing()"></div>
          <div class="small muted" style="margin-top:8px">固定成本 = 采购 + 国内运费 + 国外运费；变动费率 = 佣金 + 广告 + 提现 + 其他 + 退货。</div>
        </div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>测算结果</h3><span class="pill blue">rFBS 基准</span></div>
          <div class="grid g2">${kpi('保本价', '<span id="prBe">—</span>', '低于此价即亏损', 'red', true)}${kpi('建议售价', '<span id="prPrice">—</span>', '目标利润率下', 'blue', true)}</div>
          <div class="grid g2" style="margin-top:10px">${kpi('单件利润', '<span id="prProfit">—</span>', '人民币', 'green', true)}${kpi('目标利润率', '<span id="prMargin">—</span>', '', '', true)}</div>
          <div class="divider"></div>
          <div class="flex between small"><span class="muted">售价折人民币</span><b id="prCostCny">—</b></div>
          <div class="flex between small" style="margin-top:6px"><span class="muted">固定成本合计</span><b id="prFixed">—</b></div>
          <div class="flex between small" style="margin-top:6px"><span class="muted">变动费率合计</span><b id="prVar">—</b></div>
          <div class="banner orange" style="margin-top:12px"><div class="b-ico">!</div><div id="prNote">这是 rFBS 基准价；FBP/OGL 因运费与采购不同，建议在「利润测算」里对比三方案。</div></div>
          <button class="btn primary" style="width:100%;margin-top:10px" onclick="usePricing()">把建议售价带入商品 360</button>
        </div>
      </div>
      <div class="banner blue" style="margin-top:12px"><div class="b-ico">i</div><div><b>参考口径：</b>保本价 =（采购 + 国内运费 + 国外运费）÷（1 − 佣金率 − 广告占比 − 提现率 − 其他费率 − 退货率）× 汇率；建议售价再把目标利润率放进分母。实际佣金/运费以店铺与类目为准。</div></div>`;
  }

  function recalcPricing() {
    const cost = Number($('#prCost') && $('#prCost').value) || 0;
    const domestic = Number($('#prDomestic') && $('#prDomestic').value) || 0;
    const freight = Number($('#prFreight') && $('#prFreight').value) || 0;
    const comm = Number($('#prComm') && $('#prComm').value) || 0;
    const ad = Number($('#prAd') && $('#prAd').value) || 0;
    const withdraw = Number($('#prWithdraw') && $('#prWithdraw').value) || 0;
    const other = Number($('#prOther') && $('#prOther').value) || 0;
    const ret = Number($('#prRet') && $('#prRet').value) || 0;
    const fx = Number($('#prFx') && $('#prFx').value) || 12.25;
    const target = Number($('#prTarget') && $('#prTarget').value) || 0;
    const fixed = cost + domestic + freight;
    const varRate = (comm + ad + withdraw + other + ret) / 100;
    const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
    set('prFixed', cny(fixed));
    set('prVar', pct(varRate * 100));
    const denom = 1 - varRate;
    const denomTarget = denom - target / 100;
    if (denom <= 0 || denomTarget <= 0) {
      set('prBe', '—'); set('prPrice', '—'); set('prProfit', '—'); set('prMargin', '—'); set('prCostCny', '—');
      const n = $('#prNote'); if (n) n.textContent = '费率之和已经接近或超过 100%，无法反推售价；请检查佣金/广告/退货等参数。';
      return;
    }
    const beCny = fixed / denom;
    const priceCny = fixed / denomTarget;
    set('prBe', rub(beCny * fx));
    set('prPrice', rub(priceCny * fx));
    set('prProfit', cny(priceCny * target / 100));
    set('prMargin', pct(target));
    set('prCostCny', cny(priceCny));
    const n = $('#prNote');
    if (n) n.textContent = '按当前参数，rFBS 建议售价 ' + rub(priceCny * fx) + '；若活动价低于保本价 ' + rub(beCny * fx) + ' 就会亏损。';
  }

  window.__ozApplyCost = applyCostSettings;
  window.recalcPricing = recalcPricing;
  window.recalcProfit = recalcProfit;

  window.setPricingProduct = id => { state.pricingProduct = id; render(); };
  window.usePricing = () => toast('建议售价已记录（原型模拟）；真实落地会写入商品定价草稿');
  window.syncProducts = () => {
    if (window.realSync) { window.realSync('products'); return; }
    toast('已从 Ozon API 同步 55 个商品并生成商品卡片（本地开发版）');
    fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ module: 'products' }) }).catch(function () {});
  };

  function pageProfit() {
    const p = byId(state.profitProduct);
    if (state.simPrice == null || state.simPrice === undefined) state.simPrice = p.price;
    const price = state.simPrice, fx = state.fx, adPct = state.adPct;
    const plans = { rfbs: computePlan(p, 'rfbs', price, adPct, fx), fbp: computePlan(p, 'fbp', price, adPct, fx), ogl: computePlan(p, 'ogl', price, adPct, fx) };
    const best = Object.keys(plans).sort((a, b) => plans[b].margin - plans[a].margin)[0];
    const floor = p.promo ? p.promo.floor : null;
    return `${pageHead('利润测算', '同一 SKU 三物流方案并列。改参数、模拟活动价，实时看利润与保本价；保本价来自商品成本档案。',
      `<button class="btn sm" onclick="resetProfit()">重置参数</button><button class="btn sm" onclick="exportProfit()">导出测算</button>`, `Ozon 辅助系统 / <b>利润测算</b>`)}
      ${p.missingCost ? `<div class="banner orange" style="margin-bottom:10px"><div class="b-ico">!</div><div><b>这个商品还没有成本档案</b>，下面的测算不含采购 / 国内运费，利润率会虚高。请先补录成本。<button class="btn sm" style="margin-left:8px" onclick="openCostArchive('${p.id}')">去补成本</button></div></div>` : ''}
      <div class="toolbar"><span class="small muted">商品</span><select onchange="setProfitProduct(this.value)" style="min-width:300px">${P.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}${x.missingCost ? '（待补成本）' : ''}</option>`).join('')}</select><button class="btn sm" onclick="openCostArchive('${p.id}')">成本档案 / 保本价</button><span class="spacer"></span><span class="pill info">最优：${best.toUpperCase()} · ${pct(plans[best].margin)}</span></div>
      <div class="grid g3">
        ${['rfbs', 'fbp', 'ogl'].map(m => `<div class="plan ${m === best ? 'best' : ''}" id="plan-${m}"><span class="tag-best" id="best-${m}" style="display:${m === best ? 'inline-block' : 'none'}">推荐</span><h3>${m.toUpperCase()}</h3><div class="zone">${plans[m].zone} · 计费重 ${p.profit[m].bill || '—'} kg</div><div class="big" id="plan-${m}-profit">${cny(plans[m].profit)}</div><div class="margin ${plans[m].margin < 10 ? 'down' : 'up'}" id="plan-${m}-margin">${pct(plans[m].margin)} 利润率</div><div class="rows"><div class="r"><span>总成本</span><b id="plan-${m}-total">${cny(plans[m].total)}</b></div><div class="r"><span>国外运费</span><b>${cny(plans[m].freight)}</b></div><div class="r"><span>佣金</span><b id="plan-${m}-comm">${cny(plans[m].comm)}</b></div><div class="r"><span>广告费</span><b id="plan-${m}-ad">${cny(plans[m].ad)}</b></div></div></div>`).join('')}
      </div>
      <div class="grid" style="grid-template-columns:1.55fr .8fr;margin-top:12px">
        <div class="card"><div class="card-head"><div><h3>费用明细 ${prdPin('profit', 2)}</h3><div class="sub">按当前模拟售价 ${rub(price)} · 汇率 ${fx}</div></div><span class="pill ${price < (floor || 0) ? 'bad' : 'ok'}">${floor ? (price < floor ? `低于保本价 ${rub(floor - price)}` : '高于保本价') : '无活动价'}</span></div>
          <div class="card-body"><div class="table-wrap"><table><thead><tr><th>项目</th><th class="num">rFBS</th><th class="num">FBP</th><th class="num">OGL</th></tr></thead><tbody>
            <tr><td>售价（折人民币）</td>${['rfbs','fbp','ogl'].map(m => `<td class="num" id="fee-${m}-price">${cny(plans[m].priceCny)}</td>`).join('')}</tr>
            <tr><td>采购成本</td>${['rfbs','fbp','ogl'].map(m => `<td class="num">${p.missingCost ? '<span class="warn">待补</span>' : cny(plans[m].cost)}</td>`).join('')}</tr>
            <tr><td>国内运费 + 货代</td>${['rfbs','fbp','ogl'].map(m => `<td class="num">${p.missingCost ? '<span class="warn">待补</span>' : cny(plans[m].domestic)}</td>`).join('')}</tr>
            <tr><td>佣金</td>${['rfbs','fbp','ogl'].map(m => `<td class="num" id="fee-${m}-comm">${cny(plans[m].comm)}</td>`).join('')}</tr>
            <tr><td>广告费</td>${['rfbs','fbp','ogl'].map(m => `<td class="num" id="fee-${m}-ad">${cny(plans[m].ad)}</td>`).join('')}</tr>
            <tr><td>提现费</td>${['rfbs','fbp','ogl'].map(m => `<td class="num" id="fee-${m}-wd">${cny(plans[m].withdraw)}</td>`).join('')}</tr>
            <tr><td>其他费用</td>${['rfbs','fbp','ogl'].map(m => `<td class="num" id="fee-${m}-other">${cny(plans[m].other)}</td>`).join('')}</tr>
            <tr><td>退货损失</td>${['rfbs','fbp','ogl'].map(m => `<td class="num" id="fee-${m}-ret">${cny(plans[m].ret)}</td>`).join('')}</tr>
            <tr><td>国外运费</td>${['rfbs','fbp','ogl'].map(m => `<td class="num">${cny(plans[m].freight)}</td>`).join('')}</tr>
            <tr style="background:var(--bg)"><td><b>总成本</b></td>${['rfbs','fbp','ogl'].map(m => `<td class="num"><b id="fee-${m}-total">${cny(plans[m].total)}</b></td>`).join('')}</tr>
            <tr><td><b>利润 / 利润率</b></td>${['rfbs','fbp','ogl'].map(m => `<td class="num"><b id="fee-${m}-profit" class="${plans[m].profit < 0 ? 'down' : 'up'}">${cny(plans[m].profit)}</b><div class="pmeta" id="fee-${m}-margin">${pct(plans[m].margin)}</div></td>`).join('')}</tr>
          </tbody></table></div></div></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 6px"><h3>参数与模拟 ${prdPin('profit', 3)}</h3><span class="small muted">即时重算</span></div>
          <div class="param"><label>模拟售价（₽）</label><input id="simPrice" type="number" value="${price}" oninput="recalcProfit()"></div>
          <div class="param"><label>广告占比（%）</label><input id="adPct" type="number" value="${adPct}" oninput="recalcProfit()"></div>
          <div class="param"><label>汇率（1 ¥ = ₽）</label><input id="fx" type="number" step="0.01" value="${fx}" oninput="recalcProfit()"></div>
          <div class="param"><label>目标利润率（%）</label><input id="targetMargin" type="number" value="${p.costSettings ? p.costSettings.targetMargin : 15}" oninput="recalcProfit()"></div>
          <div class="small muted" style="margin-top:8px" id="profitNote">按 ${rub(price)} 模拟，低于保本价会标红。</div>
          <div class="divider"></div>
          <button class="btn" style="width:100%;margin-bottom:6px" onclick="openCostArchive('${p.id}')">编辑成本档案 / 保本价</button>
          <button class="btn primary" style="width:100%" onclick="toast('已保存本次测算参数（原型模拟）')">保存为方案</button>
          <button class="btn" style="width:100%;margin-top:6px" onclick="go('products')">回到商品列表</button>
        </div>
      </div>`;
  }

  function recalcProfit() {
    const p = byId(state.profitProduct);
    const price = Number($('#simPrice') && $('#simPrice').value) || p.price;
    const adPct = Number($('#adPct') && $('#adPct').value);
    const fx = Number($('#fx') && $('#fx').value) || 12.25;
    state.simPrice = price; state.adPct = adPct; state.fx = fx;
    const plans = { rfbs: computePlan(p, 'rfbs', price, adPct, fx), fbp: computePlan(p, 'fbp', price, adPct, fx), ogl: computePlan(p, 'ogl', price, adPct, fx) };
    const best = Object.keys(plans).sort((a, b) => plans[b].margin - plans[a].margin)[0];
    ['rfbs', 'fbp', 'ogl'].forEach(m => {
      const pl = plans[m];
      const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
      set(`plan-${m}-profit`, cny(pl.profit)); set(`plan-${m}-margin`, pct(pl.margin) + ' 利润率'); set(`plan-${m}-total`, cny(pl.total)); set(`plan-${m}-comm`, cny(pl.comm)); set(`plan-${m}-ad`, cny(pl.ad));
      set(`fee-${m}-price`, cny(pl.priceCny)); set(`fee-${m}-comm`, cny(pl.comm)); set(`fee-${m}-ad`, cny(pl.ad)); set(`fee-${m}-wd`, cny(pl.withdraw)); set(`fee-${m}-other`, cny(pl.other)); set(`fee-${m}-ret`, cny(pl.ret)); set(`fee-${m}-total`, cny(pl.total)); set(`fee-${m}-profit`, cny(pl.profit)); set(`fee-${m}-margin`, pct(pl.margin));
      const card = $('#plan-' + m); if (card) card.classList.toggle('best', m === best);
      const tag = $('#best-' + m); if (tag) tag.style.display = m === best ? 'inline-block' : 'none';
      const marginEl = $('#plan-' + m + '-margin'); if (marginEl) { marginEl.classList.toggle('down', pl.margin < 10); marginEl.classList.toggle('up', pl.margin >= 10); }
    });
    const floor = p.promo ? p.promo.floor : null;
    const note = $('#profitNote'); if (note) note.textContent = floor ? (price < floor ? `模拟价低于保本价 ${rub(floor - price)}，每单约亏 ${cny(plans[best].profit)}。` : `高于保本价 ${rub(price - floor)}。`) : '当前商品没有活动价，按普通售价模拟。';
  }

  function keywordsFor(p) {
    if (Array.isArray(p.keywords) && p.keywords.length) return p.keywords;
    if (p.id === 'p1') return D.keywords;
    const base = [
      p.search.top, 'ботинки для собак зимние', 'теплые сапожки для щенков', 'обувь для собак на липучке', 'товары для собак', 'подарок для собаки'
    ];
    return base.map((q, i) => ({ q, zh: i === 0 ? 'Top 搜索词' : ['冬季狗鞋', '幼犬保暖靴', '魔术贴狗鞋', '狗用品', '狗狗礼物'][i - 1] || '相关词', users: Math.round(p.search.users7 * [.42, .22, .13, .09, .08, .06][i]), orders: i === 0 ? p.search.orders7 : Math.round(p.search.orders7 * [1, .3, .2, .1, 0, 0][i]), gmv: i === 0 ? p.search.gmv7 : Math.round(p.search.gmv7 * [1, .25, .15, .1, 0, 0][i]), pos: p.search.topPos + i * 3, delta: [2, -1, 3, 0, 4, -2][i] || 0, spark: [1, 2, 2, 3, 4, 5, 6].map(x => x + i) }));
  }

  function searchTrend(p) {
    const base = p.search.users7 / 7;
    return Array.from({ length: 14 }, (_, i) => Math.round(base * (0.74 + i * 0.021 + (i % 3) * 0.035)));
  }

  function searchUsersRange(p, range) {
    const last7 = D.searchDaily.users.slice(-7).reduce((a, b) => a + b, 0);
    const factor = p.search.users7 / Math.max(1, last7);
    return D.searchDaily.users.slice(-range).map(v => Math.round(v * factor));
  }

  function pageSearch() {
    const p = byId(state.searchProduct), range = state.searchRange;
    const daily = searchUsersRange(p, range);
    const users = daily.reduce((a, b) => a + b, 0);
    const scale = range / 7;
    const orders = Math.round(p.search.orders7 * scale);
    const gmv = Math.round(p.search.gmv7 * scale);
    const factor = range / 7;
    let kws = keywordsFor(p).map(k => Object.assign({}, k, { users: Math.round(k.users * factor), orders: Math.round(k.orders * factor), gmv: Math.round(k.gmv * factor) }));
    kws = kws.sort((a, b) => state.kwSort === 'gmv' ? b.gmv - a.gmv : b.users - a.users);
    const deltaUsers = state.compare ? '+8.4%' : '—';
    return `${pageHead('搜索可见性', '按天看搜索人数、关键词与排名；支持按搜索量 / 金额排序、时间区间与历史导出。',
      `<button class="btn sm" onclick="openSearchHistory()">历史备份 / 导出</button><button class="btn sm" onclick="exportSearch()">导出当前关键词</button><button class="btn sm primary" onclick="syncNow()">立即同步</button>`, `Ozon 辅助系统 / <b>搜索可见性</b>`)}
      <div class="toolbar"><span class="small muted">商品</span><select onchange="setSearchProduct(this.value)" style="min-width:280px">${P.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><div class="chips">${rangeChips('searchRange', range)}</div><span class="spacer"></span><span class="small muted">数据日期</span><b class="small">${state.date}（T-2）</b><button class="btn sm" onclick="openPrd('search',2)">为什么是 T-2？</button></div>
      <div class="grid g6">
        ${kpi('搜索人数', n(users), delta(deltaUsers) + ' 近 ' + range + ' 天', 'blue')}
        ${kpi('搜索次数', n(Math.round(users * 1.32)), '人均 1.32 次')}
        ${kpi('曝光', n(Math.round(users * 4.1)), '搜索页展示')}
        ${kpi('点击', n(Math.round(users * 0.41)), '点击率 10.0%')}
        ${kpi('订单', n(orders), '≈ 估算（非 Premium）')}
        ${kpi('搜索归因 GMV', rub(gmv), '仅搜索词带入成交', 'green')}
      </div>
      <div class="grid" style="grid-template-columns:1.6fr .8fr;margin-top:12px">
        <div class="card"><div class="card-head"><div><h3>搜索人数趋势 ${prdPin('search', 1)}</h3><div class="sub">近 ${range} 天 · 日期边界 [from, to) · 悬停看每日数值</div></div><div class="chips"><button class="chip ${state.compare ? 'on' : ''}" onclick="toggleCompare()">对比前一日</button><button class="chip" onclick="openPrd('search',3)">历史库</button></div></div><div class="card-body">${lineChart(D.searchDaily.labels.slice(-range), [{ name: '搜索人数', color: 'var(--blue)', values: daily }], { height: 235 })}</div></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>区间对比</h3><span class="small muted">${state.compare ? '11-21 vs 11-20' : '已关闭'}</span></div>
          <div class="flex between" style="padding:6px 0;border-bottom:1px dashed var(--line)"><span class="small">搜索人数</span><b>${n(users)} <span class="up small">+8.4%</span></b></div>
          <div class="flex between" style="padding:6px 0;border-bottom:1px dashed var(--line)"><span class="small">订单</span><b>${orders} <span class="up small">+1</span></b></div>
          <div class="flex between" style="padding:6px 0;border-bottom:1px dashed var(--line)"><span class="small">GMV</span><b>${rub(gmv)} <span class="up small">+12.6%</span></b></div>
          <div class="flex between" style="padding:6px 0"><span class="small">Top 词排名</span><b>${p.search.topPos} <span class="up small">↑2</span></b></div>
          <div class="divider"></div>
          <div class="small muted">本地已留档 <b>37 天</b>（接入日起）。Ozon 后台只展示 7 天，历史无法从后台回补。</div>
          <div class="flex" style="gap:3px;margin-top:9px;flex-wrap:wrap">${Array.from({ length: 30 }, (_, i) => `<span title="${i < 7 ? '缺失' : '已留档'}" style="width:7px;height:7px;border-radius:2px;background:${i < 7 ? 'var(--line)' : 'var(--green)'};opacity:${i < 7 ? '.7' : '.75'}"></span>`).join('')}</div>
          <button class="btn sm" style="margin-top:9px" onclick="openSearchHistory()">历史备份 / 导出</button></div>
      </div>
      <div class="section-title"><h2>关键词明细 ${prdPin('search', 5)}</h2><div class="flex"><span class="cap">${state.kwSort === 'users' ? '按搜索量排序' : '按搜索归因金额排序'} · 点击行看历史</span><div class="chips"><button class="chip ${state.kwSort === 'users' ? 'on' : ''}" onclick="setKwSort('users')">按搜索量</button><button class="chip ${state.kwSort === 'gmv' ? 'on' : ''}" onclick="setKwSort('gmv')">按金额</button></div></div></div>
      <div class="card flush"><div class="table-wrap"><table><thead><tr><th>关键词</th><th class="num">搜索人数</th><th class="num">订单（估）</th><th class="num">搜索归因 GMV</th><th class="num">排名 <button class="rank-help" onclick="openRankHelp()" title="排名说明">?</button></th><th class="num">变化</th></tr></thead><tbody>
        ${kws.map(k => `<tr class="clickable" onclick='openKeyword(${JSON.stringify(k.q)})'><td><div class="pname">${esc(k.q)}</div><div class="pmeta">${esc(k.zh)}</div></td><td class="num">${n(k.users)}</td><td class="num">${k.orders ? '≈' + k.orders : '—'}</td><td class="num">${k.gmv ? rub(k.gmv) : '—'}</td><td class="num">${k.pos}</td><td class="num ${k.delta > 0 ? 'up' : k.delta < 0 ? 'down' : 'muted'}">${k.delta > 0 ? '↑' + k.delta : k.delta < 0 ? '↓' + Math.abs(k.delta) : '—'}</td></tr>`).join('')}
      </tbody></table></div></div>
      <div class="banner blue" style="margin-top:12px"><div class="b-ico">i</div><div><b>排名：</b>Ozon 搜索结果排名，数字越小越靠前；关键词级排名需 Premium，未开通显示 —。<b>订单 / GMV：</b>按所选时间区间等比放大，标 ≈ 为估算。历史数据来自本地留档，支持导出 CSV。</div></div>`;
  }

  function trafficSeries(p, range) {
    const i0 = 30 - range;
    const ad0 = D.traffic30.ad.slice(i0), org0 = D.traffic30.organic.slice(i0), imp0 = D.traffic30.impressions.slice(i0);
    const adSum = ad0.reduce((a, b) => a + b, 0) || 1;
    const orgSum = org0.reduce((a, b) => a + b, 0) || 1;
    const impSum = imp0.reduce((a, b) => a + b, 0) || 1;
    return {
      labels: D.traffic30.labels.slice(i0),
      ad: ad0.map(v => Math.max(0, Math.round(v * p.adOrders30 / adSum))),
      organic: org0.map(v => Math.max(0, Math.round(v * p.organicOrders30 / orgSum))),
      impressions: imp0.map(v => Math.round(v * p.adImpressions30 / impSum))
    };
  }

  function pageTraffic() {
    const p = byId(state.trafficProduct), range = state.trafficRange, t = trafficSeries(p, range);
    const total = p.adOrders30 + p.organicOrders30;
    return `${pageHead('流量结构', '单商品看清广告订单与自然订单；叠加观察广告曝光与自然订单，但相关不等于因果。',
      `<button class="btn sm" onclick="exportTraffic()">导出</button><button class="btn sm primary" onclick="openPrd('traffic',1)">看口径</button>`, `Ozon 辅助系统 / <b>流量结构</b>`)}
      <div class="toolbar"><span class="small muted">商品</span><select onchange="setTrafficProduct(this.value)" style="min-width:280px">${P.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><div class="chips">${rangeChips('trafficRange', range)}</div><span class="spacer"></span><span class="small muted">图表近 ${range} 天 · KPI 近 30 天 · 莫斯科 T-1</span></div>
      <div class="grid g5">
        ${kpi('总订单', n(total), '广告 + 自然 · 近 30 天', 'blue')}
        ${kpi('广告订单', n(p.adOrders30), '占比 ' + pct(p.adOrders30 / Math.max(1, total) * 100))}
        ${kpi('自然订单', n(p.organicOrders30), '占比 ' + pct(p.organicOrders30 / Math.max(1, total) * 100), 'green')}
        ${kpi('广告销售额', rub(p.adRevenue30), '平台归因')}
        ${kpi('自然销售额', rub(p.revenue30 - p.adRevenue30), '总 - 广告', 'green')}
      </div>
      <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:12px">
        <div class="card"><div class="card-head"><div><h3>订单构成 ${prdPin('traffic', 1)}</h3><div class="sub">近 ${range} 天 · 按天堆叠 · 悬停看数值</div></div><div class="legend" style="padding:0"><span><i style="background:var(--blue)"></i>广告</span><span><i style="background:var(--green)"></i>自然</span></div></div><div class="card-body">${stackedBars(t.labels, [{ name: '广告', color: 'var(--blue)', values: t.ad }, { name: '自然', color: 'var(--green)', values: t.organic }])}</div></div>
        <div class="card"><div class="card-head"><div><h3>广告曝光 vs 自然订单 ${prdPin('traffic', 2)}</h3><div class="sub">柱：广告曝光（左轴） · 线：自然订单（右轴） · 悬停看数值</div></div><span class="pill warn">相关 ≠ 因果</span></div><div class="card-body">${overlayChart(t.labels, t.impressions, t.organic, { barName: '广告曝光', lineName: '自然订单' })}</div></div>
      </div>
      <div class="section-title"><h2>商品对比 ${prdPin('traffic', 3)}</h2><span class="cap">总 / 广告 / 自然 / 最优利润率与最优物流</span></div>
      <div class="card flush"><div class="table-wrap"><table><thead><tr><th>商品</th><th class="num">总订单</th><th class="num">广告</th><th class="num">自然</th><th class="num">广告占比</th><th class="num">最优利润率</th><th>最优物流</th><th class="num">ACOS</th></tr></thead><tbody>${P.map(x => `<tr class="clickable" onclick="openProduct('${x.id}')"><td><div class="flex">${thumb(x)}<div><div class="pname">${esc(x.name)}</div><div class="pmeta">${esc(x.offer)}</div></div></div></td><td class="num">${x.sales30}</td><td class="num">${x.adOrders30}</td><td class="num">${x.organicOrders30}</td><td class="num">${pct(x.adOrders30 / Math.max(1, x.sales30) * 100)}</td><td class="num ${bestMargin(x) != null && bestMargin(x) < targetMarginOf(x) ? 'down' : ''}">${x.missingCost ? '<span class="warn">待补成本</span>' : pct(bestMargin(x))}</td><td>${x.missingCost ? '—' : '<span class="pill info">' + bestMode(x) + '</span>'}</td><td class="num">${pct(x.adSpend30 / Math.max(1, x.adRevenue30) * 100)}</td></tr>`).join('')}</tbody></table></div></div>`;
  }

  function inventoryList() {
    const q = state.invQuery.trim().toLowerCase();
    return P.filter(p => {
      if (q && !(p.name + p.offer + p.sku).toLowerCase().includes(q)) return false;
      if (state.invFilter === 'rfbs') return p.stock.rfbs > 0;
      if (state.invFilter === 'fbp') return p.stock.fbp > 0;
      if (state.invFilter === 'ogl') return p.stock.ogl > 0;
      if (state.invFilter === 'fbs') return p.stock.fbs > 0;
      if (state.invFilter === 'fbo') return p.stock.fbo > 0;
      if (state.invFilter === 'low') return invDetail(p).key === 'low';
      if (state.invFilter === 'slow') return invDetail(p).key === 'slow';
      if (state.invFilter === 'stockout') return invDetail(p).key === 'stockout';
      return true;
    });
  }

  function warehouseName(p, type) {
    const w = warehouseRows(p).find(x => x.type === type);
    return w ? w.name : '—';
  }

  function inventoryRowsHTML(list) {
    return list.map(p => {
      const st = invDetail(p);
      return `<tr>
        <td><div class="flex">${thumb(p)}<div><div class="pname">${esc(p.name)}</div><div class="pmeta">${esc(p.offer)} · ${p.sku}</div></div></div></td>
        <td class="num">${p.stock.rfbs}<div class="pmeta">占用 0 · ${esc(warehouseName(p, 'rFBS'))}</div></td>
        <td class="num">${p.stock.fbp}<div class="pmeta">占用 0 · ${esc(warehouseName(p, 'FBP'))}</div></td>
        <td class="num">${p.stock.ogl}<div class="pmeta">占用 0 · ${esc(warehouseName(p, 'OGL'))}</div></td>
        <td class="num">${p.stock.fbs} / ${p.stock.fbo}<div class="pmeta">FBS / FBO</div></td>
        <td class="num"><b>${stockTotal(p)}</b></td>
        <td>${stockBar(p)}</td>
        <td class="num">${daysCoverText(p)}</td>
        <td><span class="pill ${st.tone}" title="${esc(st.reason)}">${st.label}</span><div class="pmeta">${esc(st.reason)}</div></td>
        <td><button class="btn sm" onclick="openWarehouse('${p.id}')">仓库明细</button><button class="btn sm" style="margin-left:4px" onclick="openReplenish('${p.id}')">补货</button></td>
      </tr>`;
    }).join('') || `<tr><td colspan="10"><div class="empty">没有符合条件的库存。试试切换类型，或清空搜索。</div></td></tr>`;
  }

  function pageInventory() {
    const list = inventoryList();
    const sum = k => P.reduce((a, p) => a + (p.stock[k] || 0), 0);
    const low = P.filter(p => invDetail(p).key === 'low').length;
    const out = P.filter(p => invDetail(p).key === 'stockout').length;
    const slow = P.filter(p => invDetail(p).key === 'slow').length;
    return `${pageHead('库存中心', '按 SKU 查 rFBS / FBP / OGL 库存，并下钻到每个仓库；断货、低库存、滞销提前发现。',
      `<button class="btn sm" onclick="openStockRules()">判断标准</button><button class="btn sm" onclick="exportInventory()">导出库存</button><button class="btn sm primary" onclick="openReplenish('p1')">补货建议</button>`, `Ozon 辅助系统 / <b>库存中心</b>`)}
      <div class="grid g6">
        ${kpi('rFBS 可用', n(sum('rfbs')), '深圳仓 · 跨境', 'blue')}
        ${kpi('FBP 可用', n(sum('fbp')), '莫斯科 Partner 仓', 'green')}
        ${kpi('OGL 可用', n(sum('ogl')), '义乌 OGL 仓', '')}
        ${kpi('低库存', n(low), '可售 < 14 天', 'red')}
        ${kpi('断货', n(out), '总可用 = 0', 'red')}
        ${kpi('滞销', n(slow), '30 天 ≤ 1 且库存 > 50', '')}
      </div>
      <div class="toolbar" style="margin-top:12px"><input id="invSearch" value="${esc(state.invQuery)}" placeholder="输入货号 / SKU / 商品名…" oninput="onInvSearch(this.value)"><div class="chips">${[['all', '全部'], ['rfbs', 'rFBS'], ['fbp', 'FBP'], ['ogl', 'OGL'], ['fbs', 'FBS'], ['fbo', 'FBO'], ['low', '低库存'], ['slow', '滞销'], ['stockout', '断货']].map(([k, l]) => `<button class="chip ${state.invFilter === k ? 'on' : ''}" onclick="setInvFilter('${k}')">${l}</button>`).join('')}</div><span class="spacer"></span><span class="small muted" id="invCount">${list.length} 个 SKU</span></div>
      <div class="card flush"><div class="table-wrap"><table><thead><tr><th>商品</th><th class="num">rFBS 可用 / 占用</th><th class="num">FBP 可用 / 占用</th><th class="num">OGL 可用 / 占用</th><th class="num">FBS / FBO</th><th class="num">总库存</th><th>库存构成</th><th class="num">可售天数</th><th>状态</th><th>操作</th></tr></thead><tbody id="invRows">${inventoryRowsHTML(list)}</tbody></table></div></div>
      <div class="banner orange" style="margin-top:12px"><div class="b-ico">⚠</div><div><b>库存状态判断标准（页面直接可见）：</b>断货 = 总可用 0 · 低库存 = 可售天数 < 14 天 · 滞销 = 近 30 天销量 ≤ 1 且库存 > 50 · 健康 = 其他。<br><b>可售天数 = 总可用 ÷（近 30 天销量 ÷ 30）</b>，其中总可用 = rFBS + FBP + OGL + FBS + FBO。 <button class="btn sm" onclick="openStockRules()">查看完整规则</button></div></div>
      <div class="banner blue" style="margin-top:10px"><div class="b-ico">i</div><div><b>仓库口径：</b>rFBS 来自深圳仓，FBP 来自莫斯科 Partner 仓，OGL 来自义乌 OGL 仓；FBS / FBO 当前店铺未使用（0）。每个 SKU 的「仓库明细」列出各仓库可用 / 占用 / 名称，补货建议也按仓库拆分。</div></div>`;
  }

  function pagePromo() {
    const risky = P.filter(p => p.promo && p.promo.risk);
    const list = state.promoOnlyRisk ? risky : P.filter(p => p.promo);
    return `${pageHead('促销守护', '平台自动拉活动时，先知道「哪个商品、什么价、亏多少」；V1 只读 + 告警，V2 再开放写操作。',
      `<button class="btn sm" onclick="openPrd('promo',1)">口径</button><button class="btn sm" onclick="go('products')">商品成本档案</button><button class="btn sm" onclick="openPromoFormula()">保本价公式</button><button class="btn sm primary" onclick="syncNow()">刷新活动</button>`, `Ozon 辅助系统 / <b>促销守护</b>`)}
      <div class="banner red"><div class="b-ico">⚠</div><div><b>${risky.length} 个商品的活动价低于保本价</b>，预计单件亏损最高 ₽15.5。保本价来自「商品成本档案」，改成本 / 目标利润率后本页即时重算。平台仍可能强制活动，本页做的是「发现 + 底价校验 + 处理」，不承诺完全阻止。<button class="btn sm" style="margin-left:8px" onclick="go('products')">去设置保本价</button></div></div>
      <div class="grid g4" style="margin-top:12px">
        ${kpi('进行中活动', '4', '平台大促 2 · 类目 2', 'blue')}
        ${kpi('我的商品', '18', '参与活动 SKU')}
        ${kpi('风险商品', n(risky.length), '低于保本价', 'red')}
        ${kpi('预计亏损', rub(risky.reduce((a, p) => a + p.promo.loss, 0)), '按单件亏损估算', 'red')}
      </div>
      <div class="section-title"><h2>活动 ${prdPin('promo', 2)}</h2><span class="cap">进行中 / 未开始 · 点击看活动内商品</span></div>
      <div class="grid g3">${D.activities.map(a => `<div class="promo-card ${a.risk ? 'risk' : ''}" onclick="openActivity('${a.id}')" style="cursor:pointer"><div class="flex between"><div class="flex"><span class="pill ${a.status === '进行中' ? 'ok' : 'gray'}">${a.status}</span><span class="small muted">${a.type}</span></div><span class="small ${a.risk ? 'down' : 'muted'}">${a.risk ? a.risk + ' 个风险' : '安全'}</span></div><h4 style="margin-top:8px">${esc(a.name)}</h4><div class="promo-meta"><span>${a.start} ~ ${a.end}</span><span>折扣 ${a.discount}%</span><span>我的 ${a.mine} 个</span></div><div class="progress"><i style="width:${Math.min(100, a.mine / 6 * 100)}%;background:${a.risk ? 'var(--red)' : 'var(--blue)'}"></i></div><div class="small muted">${esc(a.note)}</div></div>`).join('')}</div>
      <div class="section-title"><h2>底价守护 ${prdPin('promo', 3)}</h2><div class="flex"><button class="chip ${state.promoOnlyRisk ? 'on' : ''}" onclick="togglePromoRisk()">只看风险</button><span class="cap">保本价来自利润测算</span></div></div>
      <div class="card flush"><div class="table-wrap"><table><thead><tr><th>商品</th><th>活动</th><th class="num">活动价</th><th class="num">保本价</th><th class="num">差额</th><th class="num">单件亏损</th><th>风险</th><th></th></tr></thead><tbody>
        ${list.map(p => { const pr = p.promo; if (!pr) return ''; const gap = pr.actionPrice - pr.floor; return `<tr><td><div class="flex">${thumb(p)}<div><div class="pname">${esc(p.name)}</div><div class="pmeta">${esc(p.offer)}</div></div></div></td><td class="small">${esc(pr.name)}<div class="pmeta">${pr.date}</div></td><td class="num">${rub(pr.actionPrice)}</td><td class="num">${rub(pr.floor)}</td><td class="num ${gap < 0 ? 'down' : 'up'}">${gap < 0 ? '-' : '+'}${rub(Math.abs(gap))}</td><td class="num ${gap < 0 ? 'down' : ''}">${pr.loss ? rub(pr.loss) : '—'}</td><td><span class="pill ${pr.risk ? 'bad' : 'ok'}">${pr.risk ? '高' : '安全'}</span></td><td><button class="btn sm ${pr.risk ? 'danger' : ''}" onclick="exitPromo('${p.id}')">${pr.risk ? '退出活动' : '查看'}</button></td></tr>`; }).join('')}
      </tbody></table></div></div>
      <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:14px">
        <div class="card"><div class="card-head"><h3>变动日志 ${prdPin('promo', 4)}</h3><span class="small muted">近 7 天</span></div><div class="card-body"><div class="timeline">
          <div class="tl-item red"><div class="t">今天 09:12</div><div class="b">狗冬季保暖鞋 M 被加入「冬季宠物服饰大促」，活动价 ₽359</div></div>
          <div class="tl-item red"><div class="t">昨天 18:40</div><div class="b">圣诞猫窝被加入「新年家居节」，活动价 ₽2,490</div></div>
          <div class="tl-item"><div class="t">11-18 10:05</div><div class="b">狗窝 90×45 加入「宠物暖冬」，活动价 ₽899</div></div>
          <div class="tl-item"><div class="t">11-17 16:22</div><div class="b">宠物自动饮水器活动价调整为 ₽419（高于底价）</div></div>
        </div></div></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>处理建议</h3><span class="small muted">V1 只读</span></div><div class="small" style="line-height:1.8">1. 先处理单件亏损最大的圣诞猫窝（₽15.5/单）。<br>2. 狗鞋 M 的 rFBS 已断货，退出活动可同时止损。<br>3. 狗窝利润率仅 6.6%，建议活动结束后调价或换 FBP。<br>4. 退出活动 / 改最低价将在 V2 开放，需二次确认并留痕。</div><button class="btn primary" style="width:100%;margin-top:10px" onclick="openPrd('promo',5)">看 V2 操作设计</button></div>
      </div>`;
  }

  function pageData() {
    const modules = [
      ['价格', '2 分钟前', 'ok', '1,284 条', '每 6 小时'],
      ['关键词', '12 分钟前', 'ok', '37 天', '每天 09:00'],
      ['广告日报', '1 小时前', 'ok', '30 天', '每天 08:30'],
      ['库存', '2 分钟前', 'ok', '55 SKU', '每 2 小时'],
      ['活动', '5 分钟前', 'warn', '4 个进行中', '每 30 分钟']
    ];
    return `${pageHead('数据中心', '数据不出本地、打开即用；知道每个模块新不新、能不能恢复。',
      `<button class="btn sm" onclick="backupNow()">立即备份</button><button class="btn sm primary" onclick="syncNow()">全量同步</button>`, `Ozon 辅助系统 / <b>数据中心</b>`)}
      <div class="grid g4">${kpi('本地占用', '186 MB', '快照 + 原始 + 索引', 'blue')}${kpi('快照数量', '12', '最近 12 个版本')}${kpi('保留天数', '365 天', '可切换 180 / 永久')}${kpi('最近备份', '今天 08:00', '自动每日备份', 'green')}</div>
      <div class="grid g5" style="margin-top:12px">${modules.map(m => `<div class="data-card"><div class="data-icon" style="background:${m[2] === 'ok' ? 'var(--green-bg)' : 'var(--orange-bg)'};color:${m[2] === 'ok' ? 'var(--green)' : 'var(--orange)'}">${m[2] === 'ok' ? '✓' : '!'}</div><div><div class="small"><b>${m[0]}</b></div><div class="pmeta">${m[1]} · ${m[3]}</div><div class="tiny muted">${m[4]}</div></div></div>`).join('')}</div>
      <div class="grid" style="grid-template-columns:1.3fr .8fr;margin-top:14px">
        <div class="card"><div class="card-head"><div><h3>模块健康 ${prdPin('data', 2)}</h3><div class="sub">最后同步 / 缺口 / 处理</div></div></div><div class="card-body"><div class="table-wrap"><table><thead><tr><th>模块</th><th>最后同步</th><th>状态</th><th class="num">数据量</th><th>缺口</th><th></th></tr></thead><tbody>${modules.map(m => `<tr><td><b>${m[0]}</b></td><td class="small">${m[1]}</td><td><span class="pill ${m[2] === 'ok' ? 'ok' : 'warn'}">${m[2] === 'ok' ? '正常' : '延迟'}</span></td><td class="num">${m[3]}</td><td class="small">${m[2] === 'ok' ? '—' : '活动接口慢'}</td><td><button class="btn sm" onclick="syncNow()">重试</button></td></tr>`).join('')}</tbody></table></div></div></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>保留与备份 ${prdPin('data', 3)}</h3></div>
          <div class="param"><label>关键词保留</label><select style="border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card)"><option>180 天</option><option selected>365 天</option><option>永久</option></select></div>
          <div class="param"><label>价格快照保留</label><select style="border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card)"><option>180 天</option><option selected>365 天</option><option>永久</option></select></div>
          <div class="param"><label>自动备份</label><select style="border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card)"><option selected>每天 08:00</option><option>每 12 小时</option><option>关闭</option></select></div>
          <div class="divider"></div><button class="btn" style="width:100%" onclick="backupNow()">下载备份（含脱敏数据）</button><button class="btn" style="width:100%;margin-top:6px" onclick="clearCache()">清理缓存（保留原始数据）</button><button class="btn" style="width:100%;margin-top:6px" onclick="exportAll()">导出全量 Excel</button><div class="small muted" style="margin-top:9px">断网时可读上次快照；首屏不依赖 Ozon API。</div>
        </div>
      </div>`;
  }

  function pageOrders() {
    const q = state.orderQuery.trim().toLowerCase();
    const list = D.orders.filter(o => !q || (o.no + o.offer + o.name).toLowerCase().includes(q));
    return `${pageHead('历史订单', '保留现有订单查询，并与商品 360 / 利润联动。',
      `<button class="btn sm" onclick="exportOrders()">导出</button>`, `Ozon 辅助系统 / <b>历史订单</b>`)}
      <div class="toolbar"><input value="${esc(state.orderQuery)}" placeholder="订单号 / 货号 / SKU / 商品名" oninput="onOrderSearch(this.value)" style="min-width:300px"><button class="btn sm">近 7 天</button><button class="btn sm">近 30 天</button><span class="spacer"></span><span class="small muted">${list.length} 行</span></div>
      <div class="grid g4">${kpi('订单数', n(list.length), '当前筛选', 'blue')}${kpi('商品件数', n(list.reduce((a,o)=>a+Number(o.qty||0),0)), '')}${kpi('金额合计', rub(list.reduce((a,o)=>a+Number(o.amount||0),0)), '')}${kpi('明细行', n(list.length), '')}</div>
      <div class="card flush" style="margin-top:12px"><div class="table-wrap"><table><thead><tr><th>时间</th><th>订单号</th><th>商品</th><th class="num">数量</th><th class="num">金额</th><th>状态</th><th>来源</th></tr></thead><tbody>${list.map(o => `<tr class="clickable" onclick="openProductByOffer('${o.offer}')"><td class="small">${o.t}</td><td class="mono small">${o.no}</td><td><div class="pname">${esc(o.name)}</div><div class="pmeta">${esc(o.offer)}</div></td><td class="num">${o.qty}</td><td class="num">${rub(o.amount)}</td><td><span class="pill ${o.status === '已送达' ? 'ok' : o.status === '运输中' ? 'info' : 'warn'}">${o.status}</span></td><td>${esc(o.src || 'FBS')}</td></tr>`).join('')}</tbody></table></div></div>`;
  }

  function pageSettings() {
    const all = D.shopMetrics.all, connected = D.shops.filter(s => s.status === '已连接').length;
    const mask = s => s.clientId && s.clientId !== '—' ? String(s.clientId).slice(0, 3) + '••••' : '—';
    return `${pageHead('设置', '多店铺管理：保存多个店铺、查看连接状态、随时切换；老板视角汇总多店 KPI。密钥只存本地，不回显、不导出。',
      `<button class="btn sm primary" onclick="openShopEditor('__new__')">＋ 添加店铺</button>`, `Ozon 辅助系统 / <b>设置</b>`)}
      <div class="grid g4">
        ${kpi('店铺数', n(D.shops.length), '本地保存', 'blue')}
        ${kpi('已连接', n(connected), '可直接切店', 'green')}
        ${kpi('当前店铺', esc(currentShop().name), state.ownerView ? '老板视角汇总中' : '单店上下文', '')}
        ${kpi('老板视角', state.ownerView ? '已开启' : '已关闭', '总览多店汇总 KPI', state.ownerView ? 'green' : '', true)}
      </div>
      <div class="card pad" style="margin-top:12px">
        <div class="flex between wrap">
          <div><h3 style="margin:0">老板视角 · 多店铺汇总</h3><div class="small muted" style="margin-top:3px">开启后总览 KPI 使用全部已连接店铺合计；商品明细仍只展示当前店铺，不混合多店 SKU。</div></div>
          <label class="switch"><input type="checkbox" ${state.ownerView ? 'checked' : ''} onchange="toggleOwnerView(this.checked)"><span></span></label>
        </div>
        <div class="grid g4" style="margin-top:12px">
          ${kpi('汇总订单金额', rub(all.revenue), `${connected} 家已连接店铺`, 'blue', true)}
          ${kpi('汇总订单量', n(all.orders) + ' 件', '多店合计', '', true)}
          ${kpi('汇总广告花费', rub(all.ad), '占订单金额 ' + pct(all.ad / all.revenue * 100), '', true)}
          ${kpi('汇总风险', `${all.low} 库存 / ${all.profit} 利润 / ${all.promo} 促销`, '点总览预警卡看明细', 'red', true)}
        </div>
      </div>
      <div class="section-title"><h2>店铺列表</h2><div class="flex"><span class="cap">每个店铺独立凭证与数据目录</span><button class="btn sm" onclick="openShopEditor('__new__')">＋ 添加</button></div></div>
      <div class="shop-grid">
        ${D.shops.map(s => {
          const cur = !state.ownerView && state.shopId === s.id;
          const sm = D.shopMetrics[s.id] || { revenue: 0, orders: 0, ad: 0, organic: 0, low: 0, profit: 0, promo: 0, adShare: 0 };
          return `<div class="shop-card ${cur ? 'current' : ''}">
            <div class="flex between"><div class="flex"><span class="shop-logo">${esc(s.name.slice(0, 1))}</span><div><b>${esc(s.name)}</b><div class="pmeta">Client-Id ${esc(mask(s))} · ${esc(s.last)}</div></div></div><span class="pill ${s.status === '已连接' ? 'ok' : 'gray'}">${s.status}</span></div>
            <div class="shop-stats"><span>订单金额 <b>${rub(sm.revenue)}</b></span><span>订单量 <b>${n(sm.orders)}</b></span><span>广告占比 <b>${pct(sm.adShare)}</b></span></div>
            <div class="flex" style="margin-top:10px;flex-wrap:wrap">
              <button class="btn sm ${cur ? '' : 'primary'}" ${cur ? 'disabled' : ''} onclick="switchShop('${s.id}')">${cur ? '当前店铺' : '切换到该店'}</button>
              <button class="btn sm" onclick="openShopEditor('${s.id}')">编辑</button>
              <button class="btn sm danger" onclick="deleteShop('${s.id}')">删除</button>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="grid g2" style="margin-top:14px">
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>告警</h3><span class="small muted">站内 + 可选外部</span></div>${[['促销低于保本价', true], ['库存断货/低库存', true], ['利润低于目标', true], ['同步失败', true], ['每日经营摘要', false]].map(([l, on]) => `<div class="flex between" style="padding:8px 0;border-bottom:1px dashed var(--line)"><span class="small">${l}</span><span class="pill ${on ? 'ok' : 'gray'}">${on ? '开启' : '关闭'}</span></div>`).join('')}<div class="param" style="margin-top:8px"><label>外部渠道</label><select style="border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card)"><option>仅站内</option><option>企业微信</option><option>邮件</option></select></div></div>
        <div class="card pad"><div class="card-head" style="padding:0 0 8px"><h3>口径与主题</h3></div><div class="param"><label>日期口径</label><select style="border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card)"><option selected>莫斯科 T-1</option><option>中国 T-1</option><option>加权估算</option></select></div><div class="param"><label>主题</label><select onchange="setTheme(this.value)" style="border:1px solid var(--line);border-radius:8px;padding:6px;background:var(--card)"><option value="light" ${state.theme === 'light' ? 'selected' : ''}>浅色</option><option value="dark" ${state.theme === 'dark' ? 'selected' : ''}>深色</option></select></div><div class="small muted" style="margin-top:8px">口径切换会影响全站日期和广告归属，切换前会提示。凭证只存本地，日志脱敏。</div></div>
      </div>
      <div class="card pad" style="margin-top:12px" id="realDataCard">
        <div class="card-head" style="padding:0 0 8px"><h3>真实数据接入</h3><span class="pill ${window.realIsBusy && window.realIsBusy() ? 'warn' : 'info'}">${window.realIsBusy && window.realIsBusy() ? '同步中' : 'Ozon API'}</span></div>
        <div class="small muted">导入本机的 <code>shops.json</code>（或含 clientId / apiKey 的 config.json），通过现有 /proxy Worker 拉取真实商品、库存、订单、活动和关键词。密钥只保存在当前浏览器，不回显、不写入仓库。</div>
        <div class="toolbar" style="margin-top:10px;flex-wrap:wrap">
          <input id="realShopFile" type="file" accept=".json,application/json" onchange="realImportFile(this)">
          <button class="btn sm primary" onclick="realSync('all')">拉取真实数据</button>
          <button class="btn sm" onclick="realClear()">清除并回到演示</button>
        </div>
        ${window.realIsBusy && window.realIsBusy() ? `<div class="banner blue" style="margin-top:8px"><div class="b-ico">…</div><div>${esc(window.realBusyText())}</div></div>` : ''}
        <div id="realStatus">${window.realStatusHTML ? window.realStatusHTML() : ''}</div>
      </div>
      <div class="card pad" style="margin-top:12px"><div class="card-head" style="padding:0 0 8px"><h3>关于原型</h3></div><div class="small" style="line-height:1.9">这是「原型兼 PRD」演示版：数据为脱敏样例，交互可点击，但不连接真实 Ozon API。多店铺、老板视角、成本档案均为演示数据，真实落地需按店铺独立凭证与本地数据库。<br><br>PRD 批注：点击顶部「PRD 批注」，页面会出现编号；点击编号查看页面目标、板块、交互、口径与验收。</div><button class="btn" style="margin-top:10px" onclick="openPrdIndex()">打开 PRD 索引</button></div>`;
  }

  function pageHTML() {
    switch (state.page) {
      case 'dashboard': return pageDashboard();
      case 'products': return pageProducts();
      case 'product360': return pageProduct360();
      case 'profit': return pageProfit();
      case 'pricing': return pagePricing();
      case 'search': return pageSearch();
      case 'traffic': return pageTraffic();
      case 'inventory': return pageInventory();
      case 'promo': return pagePromo();
      case 'data': return pageData();
      case 'orders': return pageOrders();
      case 'settings': return pageSettings();
      default: return pageDashboard();
    }
  }

  function render() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.body.classList.toggle('prd-on', state.prdOn);
    $('#sidebar').innerHTML = navHTML();
    $('#topbar').innerHTML = topbarHTML();
    $('#view').innerHTML = pageHTML();
    if (state.page === 'profit') recalcProfit();
    if (state.page === 'pricing') recalcPricing();
  }

  function go(page, opts) {
    opts = opts || {};
    if (page === 'product360' && opts.product) state.product = opts.product;
    if (page === 'profit' && opts.product) { state.profitProduct = opts.product; state.simPrice = byId(opts.product).price; state.adPct = 10; }
    if (page === 'search' && opts.product) state.searchProduct = opts.product;
    if (page === 'traffic' && opts.product) state.trafficProduct = opts.product;
    state.page = page;
    render();
    try {
      const q = new URLSearchParams();
      q.set('page', page);
      if (page === 'product360') q.set('product', state.product);
      if (page === 'profit') q.set('product', state.profitProduct);
      if (page === 'search') q.set('product', state.searchProduct);
      if (page === 'traffic') q.set('product', state.trafficProduct);
      history.replaceState(null, '', location.pathname + '?' + q.toString());
    } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.go = go;
  window.__ozRender = render;
  window.openProduct = id => go('product360', { product: id });
  window.openProductByOffer = offer => { const p = byOffer(offer); if (p) go('product360', { product: p.id }); };
  window.setShop = v => {
    if (v === '__all__') { state.ownerView = true; toast('已切到老板视角 · 全部店铺汇总'); }
    else { const s = D.shops.find(x => x.id === v); if (!s) return; state.ownerView = false; state.shopId = v; toast('已切换到 ' + s.name); }
    render();
  };
  window.setDate = v => { state.date = v; toast('数据日期：' + v); };
  window.setProfitProduct = id => { state.profitProduct = id; state.simPrice = byId(id).price; state.adPct = 10; render(); };
  window.setSearchProduct = id => { state.searchProduct = id; render(); };
  window.setTrafficProduct = id => { state.trafficProduct = id; render(); };
  window.setProdFilter = f => { state.prodFilter = f; render(); };
  window.onProdSearch = v => { state.prodQuery = v; const list = filteredProducts(); const tb = $('#prodRows'); if (tb) tb.innerHTML = list.map(productRow).join('') || `<tr><td colspan="9"><div class="empty">没有符合条件的商品。试试清空筛选，或新增一个产品并补录成本。</div></td></tr>`; const c = $('#prodCount'); if (c) c.textContent = list.length + ' 个 SKU'; };
  window.topSearchKey = e => { if (e.key === 'Enter') { state.prodQuery = e.target.value; go('products'); } };
  window.toggleTheme = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('ozon-proto-theme', state.theme); render(); };
  window.setTheme = v => { state.theme = v; render(); };
  window.togglePrd = () => { state.prdOn = !state.prdOn; document.body.classList.toggle('prd-on', state.prdOn); render(); if (state.prdOn) toast('PRD 批注已开启：点击页面上的蓝色数字查看说明'); };
  window.toggleCompare = () => { state.compare = !state.compare; render(); };
  window.togglePromoRisk = () => { state.promoOnlyRisk = !state.promoOnlyRisk; render(); };
  window.onInvSearch = v => { state.invQuery = v; renderInvRows(); };
  window.setInvFilter = f => { state.invFilter = f; render(); };
  function renderInvRows() {
    const list = inventoryList();
    const tb = $('#invRows'); if (tb) tb.innerHTML = inventoryRowsHTML(list);
    const c = $('#invCount'); if (c) c.textContent = list.length + ' 个 SKU';
  }
  window.onOrderSearch = v => { state.orderQuery = v; render(); };

  /* ---------- 第二轮：预警下钻 / 成本档案 / 仓库 / 多店铺 ---------- */
  function warningRows(kind) {
    const rows = [];
    const cross = (state.ownerView || state.shopId === 'shop2') ? D.crossShopWarnings.shop2[kind] : [];
    if (state.shopId === 'shop1' || state.ownerView) {
      if (kind === 'stock') {
        P.forEach(p => {
          const d = invDetail(p);
          if (d.key === 'healthy') return;
          rows.push({ p, name: p.name, sku: p.sku, offer: p.offer, shop: shopName('shop1'), type: d.label, reason: d.reason, value: `rFBS ${p.stock.rfbs} · FBP ${p.stock.fbp} · OGL ${p.stock.ogl} · 总 ${stockTotal(p)}` });
        });
      } else if (kind === 'profit') {
        P.filter(profitWarning).forEach(p => {
          rows.push({ p, name: p.name, sku: p.sku, offer: p.offer, shop: shopName('shop1'), type: '利润预警', reason: `最优利润率 ${pct(bestMargin(p))} < 目标 ${targetMarginOf(p)}%`, value: `${bestMode(p)} 利润率 ${pct(bestMargin(p))} · 单件利润 ${cny(bestMode(p) === 'FBP' ? p.profit.fbp.profit : bestMode(p) === 'OGL' ? p.profit.ogl.profit : p.profit.rfbs.profit)}` });
        });
      } else if (kind === 'promo') {
        P.filter(p => p.promo && p.promo.risk).forEach(p => {
          rows.push({ p, name: p.name, sku: p.sku, offer: p.offer, shop: shopName('shop1'), type: '促销风险', reason: `活动价低于成本档案保本价 ${rub(p.promo.floor - p.promo.actionPrice)}`, value: `活动价 ${rub(p.promo.actionPrice)} / 保本价 ${rub(p.promo.floor)}` });
        });
      }
    }
    if (state.shopId === 'shop2' && !state.ownerView) return cross.slice();
    return rows.concat(cross);
  }

  function warningRowsHTML(kind) {
    const rows = warningRows(kind);
    if (!rows.length) return `<div class="empty">当前没有这类预警。</div>`;
    return `<div class="table-wrap"><table><thead><tr><th>店铺 / 商品</th><th>预警类型</th><th>判定原因</th><th>当前值</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td><div class="pname">${esc(r.name)}</div><div class="pmeta">${esc(r.shop)} · SKU ${esc(r.sku)}</div></td><td><span class="pill ${kind === 'stock' ? 'warn' : 'bad'}">${esc(r.type)}</span></td><td class="small">${esc(r.reason)}</td><td class="small"><b>${esc(r.value)}</b></td><td>${r.p ? `<button class="btn sm" onclick="closeModal();openProduct('${r.p.id}')">商品 360 →</button>` : '<span class="pill gray">仅汇总</span>'}</td></tr>`).join('')}</tbody></table></div>`;
  }

  window.openWarningDetail = kind => {
    const all = kind === 'all';
    const kinds = all ? ['stock', 'profit', 'promo'] : [kind];
    const meta = { stock: ['库存预警', '断货 / 低库存 / 滞销'], profit: ['利润预警', '最优利润率低于目标利润率'], promo: ['促销风险', '活动价低于成本档案保本价'] };
    const body = kinds.map(k => `<div class="prd-sec" style="margin-bottom:14px"><h4>${meta[k][0]} · ${meta[k][1]}</h4>${warningRowsHTML(k)}</div>`).join('');
    modal(all ? '全部预警明细' : `${meta[kind][0]} · SKU 明细`, `<div class="banner blue" style="margin-bottom:10px"><div class="b-ico">i</div><div>所有预警均可解释到具体 SKU 与判定原因；库存预警按 rFBS / FBP / OGL 展示，利润预警按最优物流利润率，促销风险按最新成本档案保本价。</div></div>${body}`, `<button class="btn" onclick="closeModal()">关闭</button>`, 'wide');
  };

  function calcFloor(p, cs, mode) {
    const base = p.profit[modeKey(mode)] || p.profit.rfbs;
    const priceCny = p.priceCny || 1;
    const commPct = base.comm / priceCny * 100;
    const cost = modeKey(mode) === 'fbp' ? Number(cs.costF) : modeKey(mode) === 'ogl' ? Number(cs.costO) : Number(cs.costR);
    const rates = commPct + Number(cs.adPct || 0) + Number(cs.withdraw || 0) + Number(cs.other || 0) + Number(cs.ret || 0) + Number(cs.targetMargin || 0);
    if (rates >= 95) return null;
    return Math.round((cost + Number(cs.domestic || 0) + (base.freight || 0)) / (1 - rates / 100) * state.fx);
  }

  function applyCostSettings(p, cs) {
    const priceCny = p.priceCny || 1;
    ['rfbs', 'fbp', 'ogl'].forEach(mode => {
      const base = p.profit[mode];
      const cost = mode === 'fbp' ? Number(cs.costF) : mode === 'ogl' ? Number(cs.costO) : Number(cs.costR);
      const domestic = Number(cs.domestic || 0);
      const commPct = base.comm / priceCny * 100;
      const comm = priceCny * commPct / 100;
      const ad = priceCny * Number(cs.adPct || 0) / 100;
      const withdraw = priceCny * Number(cs.withdraw || 0) / 100;
      const other = priceCny * Number(cs.other || 0) / 100;
      const ret = priceCny * Number(cs.ret || 0) / 100;
      const total = cost + domestic + comm + ad + withdraw + other + ret + (base.freight || 0);
      base.cost = cost; base.domestic = domestic; base.comm = comm; base.ad = ad; base.withdraw = withdraw; base.other = other; base.ret = ret; base.total = total;
      base.profit = priceCny - total; base.margin = priceCny ? base.profit / priceCny * 100 : 0;
      p['margin' + mode.charAt(0).toUpperCase() + mode.slice(1)] = base.margin;
    });
    p.costSettings = { costR: Number(cs.costR), costF: Number(cs.costF), costO: Number(cs.costO), domestic: Number(cs.domestic), adPct: Number(cs.adPct), withdraw: Number(cs.withdraw), other: Number(cs.other), ret: Number(cs.ret), targetMargin: Number(cs.targetMargin) };
    p.missingCost = false;
    p.best = bestMode(p);
    const autoFloor = calcFloor(p, p.costSettings, p.best);
    p.floor = autoFloor;
    if (p.promo) {
      p.promo.floor = autoFloor;
      p.promo.risk = p.promo.actionPrice < autoFloor;
      p.promo.loss = Math.max(0, autoFloor - p.promo.actionPrice);
    }
  }

  function readCostForm() {
    const v = id => { const el = $('#' + id); return el ? Number(el.value) : 0; };
    return { costR: v('cs-costR'), costF: v('cs-costF'), costO: v('cs-costO'), domestic: v('cs-domestic'), adPct: v('cs-adPct'), withdraw: v('cs-withdraw'), other: v('cs-other'), ret: v('cs-ret'), targetMargin: v('cs-targetMargin') };
  }

  window.previewCostFloor = id => {
    const p = byId(id), cs = readCostForm();
    const mode = p.missingCost ? 'rfbs' : modeKey(p.best);
    const floor = calcFloor(p, cs, mode);
    const el = $('#costPreview');
    if (el) el.innerHTML = `<b>按当前输入计算：</b>保本价约 <b class="up">${floor == null ? '—' : rub(floor)}</b>（${mode.toUpperCase()}，含目标利润率 ${Number(cs.targetMargin || 0)}%）。保存后会同步到促销守护与利润测算。`;
  };

  window.openCostArchive = id => {
    const p = byId(id); if (!p) return;
    const cs = Object.assign({ costR: 0, costF: 0, costO: 0, domestic: 0, adPct: 10, withdraw: 1.2, other: 3.83, ret: 3.7, targetMargin: 15 }, p.costSettings || {});
    const mode = p.missingCost ? 'rfbs' : modeKey(p.best);
    const floor = calcFloor(p, cs, mode);
    modal(`成本档案 / 保本价 · ${esc(p.name)}`, `
      <div class="banner blue"><div class="b-ico">i</div><div>这里的采购成本、国内运费、广告占比、提现 / 其他 / 退货费率、目标利润率保存后，商品 360、利润测算、促销守护共用同一份数据；<b>不再依赖本地 Excel</b>。缺成本时显示「待补成本」，不按 0 计算。</div></div>
      <div class="form-grid" style="margin-top:12px">
        <label>采购成本 rFBS（¥）<input id="cs-costR" type="number" step="0.01" value="${cs.costR}" oninput="previewCostFloor('${p.id}')"></label>
        <label>采购成本 FBP（¥）<input id="cs-costF" type="number" step="0.01" value="${cs.costF}" oninput="previewCostFloor('${p.id}')"></label>
        <label>采购成本 OGL（¥）<input id="cs-costO" type="number" step="0.01" value="${cs.costO}" oninput="previewCostFloor('${p.id}')"></label>
        <label>国内运费 + 货代（¥）<input id="cs-domestic" type="number" step="0.01" value="${cs.domestic}" oninput="previewCostFloor('${p.id}')"></label>
        <label>广告占比（%）<input id="cs-adPct" type="number" step="0.1" value="${cs.adPct}" oninput="previewCostFloor('${p.id}')"></label>
        <label>提现费率（%）<input id="cs-withdraw" type="number" step="0.01" value="${cs.withdraw}" oninput="previewCostFloor('${p.id}')"></label>
        <label>其他费率（%）<input id="cs-other" type="number" step="0.01" value="${cs.other}" oninput="previewCostFloor('${p.id}')"></label>
        <label>退货损失率（%）<input id="cs-ret" type="number" step="0.01" value="${cs.ret}" oninput="previewCostFloor('${p.id}')"></label>
        <label>目标利润率（%）<input id="cs-targetMargin" type="number" step="0.1" value="${cs.targetMargin}" oninput="previewCostFloor('${p.id}')"></label>
        <label>重量（kg）<input id="cs-weight" type="number" step="0.01" value="${p.weight || ''}" placeholder="选填"></label>
        <label>尺寸（cm）<input id="cs-dims" value="${esc(p.dims || '')}" placeholder="如 30×20×10"></label>
        <label>手动覆盖保本价（₽，留空=自动）<input id="cs-floor" type="number" value="${p.promo ? p.promo.floor : (p.floor || '')}" placeholder="自动计算"></label>
      </div>
      <div class="cost-formula"><b>保本价公式：</b>（采购成本 + 国内运费 + 国外运费）÷（1 − 佣金率 − 广告占比 − 提现率 − 其他费率 − 退货率 − 目标利润率）× 汇率 ${state.fx}<br><span class="muted">国外运费沿用当前物流方案；佣金率按该 SKU 当前佣金 / 售价估算。计算为原型演示，真实落地以成本中心为准。</span></div>
      <div class="banner green" id="costPreview" style="margin-top:10px"><b>按当前输入计算：</b>保本价约 <b class="up">${floor == null ? '—' : rub(floor)}</b>（${mode.toUpperCase()}，含目标利润率 ${Number(cs.targetMargin || 0)}%）。保存后会同步到促销守护与利润测算。</div>
      ${p.promo ? `<div class="small muted" style="margin-top:8px">当前活动价 ${rub(p.promo.actionPrice)}，保存后自动重判风险；也可直接手动覆盖保本价。</div>` : ''}
    `, `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="saveCostArchive('${p.id}')">保存成本档案</button>`, 'wide');
  };

  window.saveCostArchive = id => {
    const p = byId(id), cs = readCostForm();
    const nums = [cs.costR, cs.costF, cs.costO, cs.domestic, cs.adPct, cs.withdraw, cs.other, cs.ret, cs.targetMargin];
    if (nums.some(v => !isFinite(v) || v < 0)) { toast('请填写有效的非负数字'); return; }
    applyCostSettings(p, cs);
    p.weight = ($('#cs-weight') || {}).value || p.weight;
    p.dims = ($('#cs-dims') || {}).value || p.dims;
    const override = Number(($('#cs-floor') || {}).value);
    if (override > 0) {
      p.floor = override;
      if (p.promo) { p.promo.floor = override; p.promo.risk = p.promo.actionPrice < override; p.promo.loss = Math.max(0, override - p.promo.actionPrice); }
    }
    if (!window.__BOOTSTRAP__) {
      try {
        const ov = JSON.parse(localStorage.getItem('ozon-cost-overrides') || '{}');
        ov[id] = { costSettings: p.costSettings, floor: p.floor, promo: p.promo, weight: p.weight, dims: p.dims };
        localStorage.setItem('ozon-cost-overrides', JSON.stringify(ov));
      } catch (e) {}
    }
    fetch('/api/cost', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: id, costSettings: p.costSettings, floor: p.floor, promo: p.promo, weight: p.weight, dims: p.dims }) }).catch(function () {});
    closeModal();
    render();
    toast('成本档案已保存；保本价与促销风险已更新');
  };

  window.openNewProduct = () => {
    modal('新增商品', `<div class="banner blue"><div class="b-ico">+</div><div>先创建商品主数据，下一步录入成本档案。新商品缺成本时会显示「待补成本」，不会用 0 计算利润率。</div></div>
      <div class="form-grid" style="margin-top:12px">
        <label>商品名称<input id="np-name" placeholder="例如：狗冬季保暖鞋 · 棕 M"></label>
        <label>货号（Offer ID）<input id="np-offer" placeholder="ozon#3345503681_M"></label>
        <label>SKU<input id="np-sku" placeholder="5924461437"></label>
        <label>售价（₽）<input id="np-price" type="number" step="1" placeholder="449"></label>
        <label>重量（kg）<input id="np-weight" type="number" step="0.01" placeholder="0.25"></label>
        <label>尺寸（cm）<input id="np-dims" placeholder="30×20×10"></label>
      </div>
      <div class="small muted" style="margin-top:10px">创建后会自动打开「成本档案」，可继续填写采购成本、国内运费、广告占比、目标利润率。</div>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="createProduct()">创建并设置成本</button>`, 'wide');
  };

  window.createProduct = () => {
    const v = id => { const el = $('#' + id); return el ? el.value.trim() : ''; };
    const name = v('np-name'), offer = v('np-offer'), sku = v('np-sku'), price = Number(v('np-price'));
    if (!name || !offer || !sku || !(price > 0)) { toast('请填写名称、货号、SKU 和有效售价'); return; }
    const id = 'p' + Date.now();
    const zero = () => ({ total: 0, profit: 0, margin: 0, zone: '—', cost: 0, domestic: 0, comm: 0, ad: 0, withdraw: 0, other: 0, ret: 0, freight: 0 });
    const np = {
      id, offer, sku, emoji: '📦', name, price, priceCny: price / state.fx,
      stock: { rfbs: 0, fbs: 0, fbp: 0, fbo: 0, ogl: 0 },
      sales30: 0, revenue30: 0, adSpend30: 0, adOrders30: 0, organicOrders30: 0,
      adImpressions30: 0, adClicks30: 0, organicClicks30: 0, adRevenue30: 0,
      marginRfbs: 0, marginFbp: 0, marginOgl: 0, best: 'rFBS',
      profit: { rfbs: zero(), fbp: zero(), ogl: zero() },
      promo: null, search: { users7: 0, orders7: 0, gmv7: 0, top: '—', topUsers: 0, topOrders: 0, topGmv: 0, topPos: 0 },
      warehouses: STOCK_TYPES.map(t => ({ type: t[1], name: '待绑定仓库', available: 0, reserved: 0 })),
      costSettings: null, missingCost: true, floor: null, weight: v('np-weight'), dims: v('np-dims')
    };
    P.push(np); D.products.push(np);
    if (!window.__BOOTSTRAP__) {
      try {
        const extra = JSON.parse(localStorage.getItem('ozon-extra-products') || '[]');
        extra.push(np);
        localStorage.setItem('ozon-extra-products', JSON.stringify(extra));
      } catch (e) {}
    }
    fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(np) }).catch(function () {});
    closeModal();
    state.product = id; state.profitProduct = id;
    go('product360', { product: id });
    toast('商品已创建，请补录成本档案');
    setTimeout(() => openCostArchive(id), 320);
  };

  window.openWarehouse = id => {
    const p = byId(id); if (!p) return;
    const rows = warehouseRows(p);
    const total = rows.reduce((a, w) => a + Number(w.available || 0), 0);
    modal(`仓库明细 · ${esc(p.name)}`, `<div class="small muted" style="margin-bottom:8px">按物流类型 / 仓库拆分；总可用 = 各仓 available 之和 = ${n(total)} 件。</div>
      <div class="table-wrap"><table><thead><tr><th>类型</th><th>仓库</th><th class="num">可用</th><th class="num">占用</th><th class="num">合计</th></tr></thead><tbody>${rows.map(w => `<tr><td><span class="pill info">${esc(w.type)}</span></td><td>${esc(w.name)}</td><td class="num"><b>${n(w.available)}</b></td><td class="num">${n(w.reserved)}</td><td class="num">${n((w.available || 0) + (w.reserved || 0))}</td></tr>`).join('')}<tr style="background:var(--bg)"><td colspan="2"><b>合计</b></td><td class="num"><b>${n(total)}</b></td><td class="num">0</td><td class="num"><b>${n(total)}</b></td></tr></tbody></table></div>
      <div class="banner blue" style="margin-top:10px"><div class="b-ico">i</div><div>rFBS 走深圳仓、FBP 走莫斯科 Partner 仓、OGL 走义乌 OGL 仓；FBS / FBO 当前店铺未使用。补货建议按仓库 / 类型拆分。</div></div>`,
      `<button class="btn" onclick="closeModal()">关闭</button><button class="btn primary" onclick="closeModal();openReplenish('${p.id}')">按仓库补货建议</button>`, 'wide');
  };

  window.openStockRules = () => {
    modal('库存状态判断标准', `<div class="banner orange"><div class="b-ico">⚠</div><div>所有阈值在页面可见，且可在这里调整；保存后总览、库存中心、商品 360 的状态同步重算。</div></div>
      <div class="table-wrap" style="margin-top:10px"><table><thead><tr><th>状态</th><th>判定条件</th><th>当前阈值</th></tr></thead><tbody>
        <tr><td><span class="pill bad">断货</span></td><td>总可用库存 = 0</td><td>固定 0</td></tr>
        <tr><td><span class="pill warn">低库存</span></td><td>可售天数 &lt; 阈值</td><td>&lt; ${state.invLowDays} 天</td></tr>
        <tr><td><span class="pill gray">滞销</span></td><td>近 30 天销量 ≤ 阈值 且 库存 &gt; 阈值</td><td>≤ ${state.invSlowSales} 且 &gt; ${state.invSlowStock}</td></tr>
        <tr><td><span class="pill ok">健康</span></td><td>不满足以上条件</td><td>—</td></tr>
      </tbody></table></div>
      <div class="cost-formula" style="margin-top:10px"><b>可售天数 = 总可用 ÷（近 30 天销量 ÷ 30）</b><br>总可用 = rFBS + FBP + OGL + FBS + FBO 各仓 available 之和；占用单独展示，不计入可售。</div>
      <div class="form-grid" style="margin-top:10px">
        <label>低库存阈值（天）<input id="ruleLowDays" type="number" value="${state.invLowDays}"></label>
        <label>滞销库存阈值（件）<input id="ruleSlowStock" type="number" value="${state.invSlowStock}"></label>
        <label>滞销销量阈值（30 天）<input id="ruleSlowSales" type="number" value="${state.invSlowSales}"></label>
      </div>`, `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="saveStockRules()">保存阈值</button>`, 'wide');
  };

  window.saveStockRules = () => {
    const a = Number(($('#ruleLowDays') || {}).value), b = Number(($('#ruleSlowStock') || {}).value), c = Number(($('#ruleSlowSales') || {}).value);
    if (!(a > 0) || !(b > 0) || !(c >= 0)) { toast('请填写有效的正数阈值'); return; }
    state.invLowDays = a; state.invSlowStock = b; state.invSlowSales = c;
    closeModal(); render(); toast('库存判断阈值已更新');
  };

  function currentSearchKeywords() {
    const p = byId(state.searchProduct), factor = state.searchRange / 7;
    const list = keywordsFor(p).map(k => Object.assign({}, k, { users: Math.round(k.users * factor), orders: Math.round(k.orders * factor), gmv: Math.round(k.gmv * factor) }));
    return list.sort((a, b) => state.kwSort === 'gmv' ? b.gmv - a.gmv : b.users - a.users);
  }

  window.openSearchHistory = () => {
    const p = byId(state.searchProduct), users = searchUsersRange(p, 14);
    const rows = users.map((v, i) => ({ date: D.searchDaily.labels[D.searchDaily.labels.length - 14 + i], users: v, orders: Math.round(v * 0.0032), gmv: Math.round(v * 1.3) }));
    modal(`搜索历史备份 · ${esc(p.name)}`, `<div class="banner blue"><div class="b-ico">i</div><div>Ozon 后台只保留 7 天；本系统从接入日起本地留档（演示 37 天，前 7 天标记缺失）。可导出 CSV 做长期备份。</div></div>
      <div class="table-wrap" style="margin-top:10px"><table><thead><tr><th>日期</th><th class="num">搜索人数</th><th class="num">订单（估）</th><th class="num">搜索归因 GMV</th><th>状态</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r.date}</td><td class="num">${n(r.users)}</td><td class="num">≈${r.orders}</td><td class="num">${rub(r.gmv)}</td><td><span class="pill ${i < 3 ? 'gray' : 'ok'}">${i < 3 ? '演示缺失' : '已留档'}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="small muted" style="margin-top:8px">排名为 Ozon 搜索排名；关键词级排名需 Premium，未开通显示 —。历史导出为本地快照，不包含密钥。</div>`,
      `<button class="btn" onclick="exportSearchHistory()">导出历史 CSV</button><button class="btn primary" onclick="closeModal()">关闭</button>`, 'wide');
  };

  window.exportSearchHistory = () => {
    const p = byId(state.searchProduct), users = searchUsersRange(p, 14);
    const rows = users.map((v, i) => [D.searchDaily.labels[D.searchDaily.labels.length - 14 + i], v, Math.round(v * 0.0032), Math.round(v * 1.3), i < 3 ? '演示缺失' : '已留档']);
    downloadCSV('ozon_search_history.csv', [['日期', '搜索人数', '订单估', '搜索归因GMV', '状态'], ...rows]);
  };

  window.openRankHelp = () => {
    modal('排名是什么意思？', `<div class="small" style="line-height:1.9"><b>排名</b>是 Ozon 搜索结果中的自然搜索位次，数字越小越靠前（1 = 第一条）。<br><br><b>关键词级排名</b>需要 Ozon Premium；未开通时显示 —，不会用 0 假装。<br><br>本页的「变化」是所选时间区间内最新一天相对前一天的位次变化：↑2 表示前进 2 名，↓1 表示后退 1 名。<br><br>趋势 sparkline 已移除，只保留「变化」，避免把噪声当趋势。</div>`, '<button class="btn primary" onclick="closeModal()">知道了</button>');
  };

  window.openPromoFormula = () => {
    modal('保本价公式与来源', `<div class="banner blue"><div class="b-ico">i</div><div>促销守护的保本价不是拍脑袋：它来自每个商品的「成本档案」，改成本或目标利润率后会即时重算。</div></div>
      <div class="cost-formula" style="margin-top:10px"><b>保本价 =（采购成本 + 国内运费 + 国外运费）÷（1 − 佣金率 − 广告占比 − 提现率 − 其他费率 − 退货率 − 目标利润率）× 汇率</b><br><span class="muted">国外运费按 rFBS / FBP / OGL 当前方案；佣金率按 SKU 当前佣金 / 售价估算。含目标利润率的「目标保本价」；若只看不亏，可把目标利润率填 0。</span></div>
      <div class="small" style="margin-top:10px">促销风险判定：活动价 &lt; 成本档案保本价 → 风险；活动价 ≥ 保本价 → 安全。可在商品 360 或商品列表的「成本档案」里修改。</div>`,
      `<button class="btn" onclick="closeModal();go('products')">去商品成本档案</button><button class="btn primary" onclick="closeModal()">关闭</button>`, 'wide');
  };

  window.toggleOwnerView = v => { state.ownerView = !!v; render(); toast(state.ownerView ? '已开启老板视角：总览显示多店汇总 KPI' : '已关闭老板视角：回到单店上下文'); };
  window.switchShop = id => { const s = D.shops.find(x => x.id === id); if (!s) return; state.ownerView = false; state.shopId = id; render(); toast('已切换到 ' + s.name); };

  function persistShops() {
    const clean = D.shops.map(s => ({ id: s.id, name: s.name, clientId: s.clientId, status: s.status, last: s.last, perf: s.perf }));
    try { localStorage.setItem('ozon-proto-shops', JSON.stringify(clean)); } catch (e) {}
    fetch('/api/shops', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ shops: clean, shopMetrics: D.shopMetrics }) }).catch(function () {});
  }
  function loadShops() {
    if (window.__BOOTSTRAP__) return;
    try {
      const raw = localStorage.getItem('ozon-proto-shops');
      if (!raw) return;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr) || !arr.length) return;
      D.shops.length = 0;
      arr.forEach(s => {
        D.shops.push(s);
        if (!D.shopMetrics[s.id]) D.shopMetrics[s.id] = { revenue: 0, orders: 0, ad: 0, organic: 0, low: 0, profit: 0, promo: 0, adShare: 0 };
      });
    } catch (e) {}
  }

  window.openShopEditor = id => {
    const isNew = id === '__new__';
    const s = isNew ? { name: '', clientId: '', status: '未连接', last: '—' } : D.shops.find(x => x.id === id);
    if (!s) return;
    modal(isNew ? '添加店铺' : '编辑店铺 · ' + esc(s.name), `<div class="banner blue"><div class="b-ico">i</div><div>密钥只存本地，页面不回显、不导出。原型只编辑店铺名 / Client-Id / 连接状态，真实凭证由本地设置保存。</div></div>
      <div class="form-grid" style="margin-top:12px">
        <label>店铺名称<input id="shop-name" value="${esc(s.name)}" placeholder="例如：宠物用品店"></label>
        <label>Seller Client-Id<input id="shop-client" value="${esc(s.clientId === '—' ? '' : s.clientId)}" placeholder="5356807"></label>
        <label>连接状态<select id="shop-status"><option ${s.status === '已连接' ? 'selected' : ''}>已连接</option><option ${s.status === '未连接' ? 'selected' : ''}>未连接</option></select></label>
      </div>`, `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="saveShop('${isNew ? '__new__' : id}')">${isNew ? '添加店铺' : '保存'}</button>`);
  };

  window.saveShop = id => {
    const name = ($('#shop-name') || {}).value.trim(), client = ($('#shop-client') || {}).value.trim(), status = ($('#shop-status') || {}).value || '未连接';
    if (!name) { toast('请填写店铺名称'); return; }
    if (id === '__new__') {
      const nid = 'shop' + Date.now();
      D.shops.push({ id: nid, name, clientId: client || '—', status, last: '刚刚', perf: status === '已连接' });
      D.shopMetrics[nid] = { revenue: 0, orders: 0, ad: 0, organic: 0, low: 0, profit: 0, promo: 0, adShare: 0 };
      state.ownerView = false; state.shopId = nid;
    } else {
      const s = D.shops.find(x => x.id === id); if (!s) return;
      s.name = name; s.clientId = client || '—'; s.status = status; s.perf = status === '已连接';
    }
    persistShops(); closeModal(); render(); toast(id === '__new__' ? '店铺已添加并切换' : '店铺已保存');
  };

  window.deleteShop = id => {
    if (D.shops.length <= 1) { toast('至少保留一个店铺'); return; }
    const s = D.shops.find(x => x.id === id); if (!s) return;
    modal('删除店铺 · ' + esc(s.name), `<div class="banner red"><div class="b-ico">⚠</div><div>删除后该店铺的本地目录与演示数据不再展示；不会删除其他店铺。原型只做前端演示。</div></div>`, `<button class="btn" onclick="closeModal()">取消</button><button class="btn danger" onclick="confirmDeleteShop('${id}')">确认删除</button>`);
  };

  window.confirmDeleteShop = id => {
    const idx = D.shops.findIndex(x => x.id === id); if (idx < 0) return;
    D.shops.splice(idx, 1); delete D.shopMetrics[id];
    if (state.shopId === id) state.shopId = D.shops[0].id;
    if (!D.shops.length) { D.shops.push({ id: 'shop1', name: '默认店铺', clientId: '—', status: '未连接', last: '—', perf: false }); state.shopId = 'shop1'; }
    persistShops(); closeModal(); render(); toast('店铺已删除');
  };

  window.setRange = (key, val) => { state[key] = Number(val); render(); };
  window.setDashProduct = v => { state.dashProduct = v; render(); };
  window.setKwSort = v => { state.kwSort = v; render(); };


  function modal(title, body, foot, cls) {
    $('#modal').className = 'modal open' + (cls ? ' ' + cls : '');
    $('#modal').innerHTML = `<div class="modal-head"><h3>${title}</h3><button class="x" onclick="closeModal()">✕</button></div><div class="modal-body">${body}</div><div class="modal-foot">${foot || '<button class="btn" onclick="closeModal()">关闭</button>'}</div>`;
    $('#overlay').classList.add('open');
  }
  window.modal = modal;
  window.closeModal = () => { $('#modal').className = 'modal'; $('#modal').innerHTML = ''; $('#overlay').classList.remove('open'); };
  window.closeAll = () => { closeModal(); closePrd(); };

  window.openReplenish = id => {
    const p = byId(id), d = p.sales30 / 30, cover = daysCover(p), target = 30;
    const rows = warehouseRows(p);
    const total = rows.reduce((a, w) => a + Number(w.available || 0), 0);
    const bodyRows = rows.map(w => {
      const share = total ? (w.available || 0) / total : 0;
      const need = Math.max(0, Math.ceil(d * target * (share || (w.type === 'rFBS' ? 1 : 0)) - (w.available || 0)));
      return `<tr><td><span class="pill info">${esc(w.type)}</span></td><td>${esc(w.name)}</td><td class="num">${n(w.available)}</td><td class="num">${pct(share * 100)}</td><td class="num"><b>${n(need)}</b></td></tr>`;
    }).join('');
    const need = Math.max(0, Math.ceil(d * target - total));
    modal(`补货建议 · ${esc(p.name)}`, `<div class="grid g3">${kpi('日均销量', d.toFixed(2), '近 30 天', '', true)}${kpi('可售天数', daysCoverText(p), '按当前库存', '', true)}${kpi('建议补货', n(need), '目标 30 天', 'blue', true)}</div>
      <div class="divider"></div>
      <div class="table-wrap"><table><thead><tr><th>库存类型</th><th>仓库</th><th class="num">可用</th><th class="num">库存占比</th><th class="num">建议补货</th></tr></thead><tbody>${bodyRows}</tbody></table></div>
      <div class="small" style="line-height:1.9;margin-top:10px"><b>计算：</b>目标 30 天 × 日均 ${d.toFixed(2)} - 总可用 ${total} - 在途 0 = <b>${need}</b> 件；各仓建议按库存占比分摊。<br><b>注意：</b>在途库存未接入；大促期间日均会放大，建议按 45 天再算一版。</div>`,
      `<button class="btn" onclick="closeModal()">取消</button><button class="btn primary" onclick="closeModal();toast('补货建议已导出（原型模拟）')">导出建议</button>`, 'wide');
  };
  window.openKeyword = q => {
    const p = byId(state.searchProduct), k = keywordsFor(p).find(x => x.q === q) || keywordsFor(p)[0];
    modal(`关键词历史 · ${esc(k.q)}`, `<div class="small muted">${esc(k.zh)} · 近 7 天</div><div class="divider"></div><div class="grid g3">${kpi('搜索人数', n(k.users), '', '', true)}${kpi('订单（估）', '≈' + k.orders, '', '', true)}${kpi('排名', k.pos, '', '', true)}</div><div style="margin-top:12px">${lineChart(['11-15','11-16','11-17','11-18','11-19','11-20','11-21'], [{ name: '搜索人数', color: 'var(--blue)', values: k.spark.map(v => v * 37) }], { height: 180 })}</div><div class="banner blue" style="margin-top:10px"><div class="b-ico">i</div><div>排名为区间内最新一天；关键词级排名需 Premium，未开通显示 —。历史来自本地留档，Ozon 后台只保留 7 天。</div></div>`);
  };
  window.openActivity = id => {
    const a = D.activities.find(x => x.id === id); if (!a) return;
    const list = P.filter(p => p.promo && p.promo.name === a.name);
    modal(`活动 · ${esc(a.name)}`, `<div class="grid g4">${kpi('类型', a.type, '', '', true)}${kpi('周期', a.start + ' ~ ' + a.end, '', '', true)}${kpi('折扣', a.discount + '%', '', '', true)}${kpi('我的商品', a.mine + ' 个', '', '', true)}</div><div class="divider"></div>${list.length ? `<div class="table-wrap"><table><thead><tr><th>商品</th><th class="num">活动价</th><th class="num">保本价</th><th>风险</th></tr></thead><tbody>${list.map(p => `<tr><td>${esc(p.name)}</td><td class="num">${rub(p.promo.actionPrice)}</td><td class="num">${rub(p.promo.floor)}</td><td><span class="pill ${p.promo.risk ? 'bad' : 'ok'}">${p.promo.risk ? '亏损' : '安全'}</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">这个活动里还没有我的商品</div>'}<div class="banner orange" style="margin-top:10px"><div class="b-ico">!</div><div>平台可能自动把商品加入活动；本页只读，V2 开放退出/改最低价。</div></div>`);
  };
  window.exitPromo = id => {
    const p = byId(id), pr = p.promo;
    modal(`退出活动确认 · ${esc(p.name)}`, `<div class="banner red"><div class="b-ico">⚠</div><div>这个操作会直接结束商品在当前活动的曝光，可能影响短期销量。V1 原型只做确认流程，不执行写操作。</div></div><div class="divider"></div><div class="small" style="line-height:1.9"><b>活动：</b>${esc(pr.name)}<br><b>活动价：</b>${rub(pr.actionPrice)} · <b>保本价：</b>${rub(pr.floor)}<br><b>单件亏损：</b>${rub(pr.loss)}<br><b>退出后：</b>恢复原价 ${rub(p.price)}，预计最优利润率 ${pct(bestMargin(p))}（${bestMode(p)}）</div>`, `<button class="btn" onclick="closeModal()">取消</button><button class="btn danger" onclick="closeModal();toast('V2 将开放写操作；本原型不执行（原型模拟）')">确认退出（V2 开放）</button>`);
  };
  window.openPrd = (page, sec) => {
    const p = D.prd[page]; if (!p) return;
    $('#prdTitle').textContent = p.title;
    $('#prdSub').textContent = p.version + ' · ' + p.goal;
    $('#prdBody').innerHTML = `
      <div class="prd-sec"><h4>页面目标</h4><p>${p.goal}</p></div>
      <div class="prd-sec"><h4>板块说明</h4>${p.modules.map((m, i) => `<div class="prd-mod"><b>${i + 1}. ${m[0]}</b><p>${m[1]}</p><p style="color:var(--blue)">验收：${m[2]}</p></div>`).join('')}</div>
      <div class="prd-sec"><h4>关键交互</h4><ul>${p.interactions.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="prd-sec"><h4>数据与口径</h4><ul>${p.data.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="prd-sec"><h4>验收标准</h4><ul>${p.acceptance.map(x => `<li>${x}</li>`).join('')}</ul></div>
      ${p.pitfalls ? `<div class="prd-sec"><h4>风险 / 注意</h4><ul>${p.pitfalls.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      ${D.prdV2 && D.prdV2[page] ? `<div class="prd-sec"><h4>第二轮迭代（V2 · 2026-11-24）</h4><ul>${D.prdV2[page].map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      <div class="prd-sec"><h4>对应功能</h4><p class="small muted">${page === 'dashboard' ? 'F-01 / F-02 / F-27' : page === 'profit' ? 'F-04 / F-05 / F-06' : page === 'search' ? 'F-08 / F-09 / F-10 / F-11' : page === 'traffic' ? 'F-18 / F-19' : page === 'inventory' ? 'F-20 / F-21 / F-22' : page === 'promo' ? 'F-12 / F-13 / F-14 / F-15' : page === 'data' ? 'F-23 / F-24 / F-25 / F-26' : page === 'products' ? 'F-02 / F-07' : page === 'product360' ? 'F-03' : page === 'pricing' ? 'F-04 / F-06 / 定价计算器' : 'F-28 / F-01'}</p></div>`;
    $('#prdDrawer').classList.add('open'); $('#overlay').classList.add('open'); state.prdPage = page;
    if (sec) { const body = $('#prdBody'); const target = body.querySelectorAll('.prd-sec')[Math.min(sec, 5)]; if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  window.closePrd = () => { $('#prdDrawer').classList.remove('open'); $('#overlay').classList.remove('open'); state.prdPage = null; };
  window.openPrdIndex = () => {
    const pages = ['dashboard','products','product360','profit','pricing','search','traffic','inventory','promo','data','orders','settings'];
    modal('PRD 索引 · 页面地图', `<div class="small muted" style="margin-bottom:10px">点击进入页面并打开对应 PRD；开发批次见功能表。</div>${pages.map(k => { const p = D.prd[k]; return `<div class="prd-mod" style="cursor:pointer" onclick="closeModal();go('${k}');setTimeout(function(){openPrd('${k}')},220)"><b>${p.title}<span class="prd-tag">${p.version}</span></b><p>${p.goal}</p></div>`; }).join('')}`, `<button class="btn" onclick="window.print()">打印 PRD</button><button class="btn primary" onclick="closeModal()">关闭</button>`);
  };
  window.syncNow = () => {
    if (window.realSync) { window.realSync('all'); return; }
    state.sync = 'sync'; render(); toast('同步任务已开始：价格 / 关键词 / 广告 / 库存 / 活动（原型模拟）');
    setTimeout(() => { state.sync = 'ok'; render(); toast('同步完成：5 个模块已更新（原型模拟）'); }, 1600);
  };
  window.backupNow = () => toast('备份已生成：data/backup_2026-11-21.zip（原型模拟）');
  window.clearCache = () => toast('缓存已清理，原始数据保留（原型模拟）');
  window.exportAll = () => toast('已导出全量 Excel（原型模拟）');
  window.saveSettings = () => toast('设置已保存（原型模拟）');

  function downloadCSV(name, rows) {
    const csv = '\ufeff' + rows.map(r => r.map(c => `"${String(c == null ? '' : c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href);
    toast('已导出 ' + name);
  }
  window.exportProducts = () => downloadCSV('ozon_products.csv', [['商品', '货号', 'SKU', '售价₽', '最优利润率', '最优物流', 'rFBS库存', 'FBP库存', 'OGL库存', '成本状态'], ...filteredProducts().map(p => [p.name, p.offer, p.sku, p.price, p.missingCost ? '待补成本' : bestMargin(p).toFixed(1) + '%', p.missingCost ? '—' : bestMode(p), p.stock.rfbs, p.stock.fbp, p.stock.ogl, p.missingCost ? '待补成本' : '已录入'])]);
  window.exportInventory = () => downloadCSV('ozon_inventory.csv', [['商品', '货号', 'rFBS', 'FBP', 'OGL', 'FBS', 'FBO', 'rFBS仓', 'FBP仓', 'OGL仓', '总库存', '可售天数', '状态', '判定原因'], ...P.map(p => { const d = invDetail(p); return [p.name, p.offer, p.stock.rfbs, p.stock.fbp, p.stock.ogl, p.stock.fbs, p.stock.fbo, warehouseName(p, 'rFBS'), warehouseName(p, 'FBP'), warehouseName(p, 'OGL'), stockTotal(p), daysCoverText(p), d.label, d.reason]; })]);
  window.exportSearch = () => downloadCSV('ozon_keywords.csv', [['关键词', '中文', '搜索人数', '订单估', '搜索归因GMV', '排名', '变化'], ...currentSearchKeywords().map(k => [k.q, k.zh, k.users, k.orders, k.gmv, k.pos, k.delta > 0 ? '↑' + k.delta : k.delta < 0 ? '↓' + Math.abs(k.delta) : '—'])]);
  window.exportTraffic = () => downloadCSV('ozon_traffic.csv', [['商品', '总订单', '广告', '自然', '广告占比', '最优利润率', '最优物流'], ...P.map(p => [p.name, p.sales30, p.adOrders30, p.organicOrders30, (p.adOrders30 / Math.max(1, p.sales30) * 100).toFixed(1) + '%', p.missingCost ? '待补成本' : bestMargin(p).toFixed(1) + '%', p.missingCost ? '—' : bestMode(p)])]);
  window.exportProfit = () => {
    const p = byId(state.profitProduct), price = state.simPrice || p.price;
    const plans = { rfbs: computePlan(p, 'rfbs', price, state.adPct, state.fx), fbp: computePlan(p, 'fbp', price, state.adPct, state.fx), ogl: computePlan(p, 'ogl', price, state.adPct, state.fx) };
    downloadCSV('ozon_profit.csv', [['商品', '方案', '售价₽', '总成本¥', '利润¥', '利润率', '保本价₽'], ...['rfbs', 'fbp', 'ogl'].map(m => [p.name, m.toUpperCase(), price, plans[m].total.toFixed(2), plans[m].profit.toFixed(2), plans[m].margin.toFixed(1) + '%', p.missingCost ? '待补成本' : (p.floor || p.promo && p.promo.floor || '')])]);
  };
  window.exportOrders = () => downloadCSV('ozon_orders.csv', [['时间', '订单号', '货号', '商品', '数量', '金额', '状态'], ...D.orders.map(o => [o.t, o.no, o.offer, o.name, o.qty, o.amount, o.status])]);

  let toastTimer;
  window.toast = msg => {
    const t = $('#toast'); if (!t) return; t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  function initChartTip() {
    const tip = document.createElement('div');
    tip.id = 'chartTip'; tip.className = 'chart-tip';
    document.body.appendChild(tip);
    document.addEventListener('mousemove', e => {
      const el = e.target && e.target.closest ? e.target.closest('.chart-hit') : null;
      if (!el) { tip.classList.remove('show'); return; }
      const html = el.getAttribute('data-tip');
      if (!html) { tip.classList.remove('show'); return; }
      tip.innerHTML = html; tip.classList.add('show');
      const pad = 14, r = tip.getBoundingClientRect();
      let x = e.clientX + pad, y = e.clientY + pad;
      if (x + r.width > window.innerWidth - 8) x = e.clientX - r.width - pad;
      if (y + r.height > window.innerHeight - 8) y = e.clientY - r.height - pad;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    });
    document.addEventListener('mouseleave', () => tip.classList.remove('show'));
  }

  function init() {
    const saved = localStorage.getItem('ozon-proto-theme'); if (saved) state.theme = saved;
    loadShops();
    if (!D.shops.find(s => s.id === state.shopId)) state.shopId = D.shops[0] ? D.shops[0].id : 'shop1';
    // 静态托管（无 /api/bootstrap）时，用浏览器 localStorage 恢复成本档案与新增商品
    if (!window.__BOOTSTRAP__) {
      try {
        const ov = JSON.parse(localStorage.getItem('ozon-cost-overrides') || '{}');
        Object.keys(ov).forEach(function (id) {
          const p = byId(id); const o = ov[id];
          if (!p || !o || !o.costSettings) return;
          applyCostSettings(p, o.costSettings);
          if (o.floor) {
            p.floor = o.floor;
            if (p.promo) {
              p.promo.floor = o.floor;
              p.promo.risk = p.promo.actionPrice < o.floor;
              p.promo.loss = Math.max(0, o.floor - p.promo.actionPrice);
            }
          }
          if (o.weight) p.weight = o.weight;
          if (o.dims) p.dims = o.dims;
        });
        const extra = JSON.parse(localStorage.getItem('ozon-extra-products') || '[]');
        extra.forEach(function (np) { if (np && np.id && !byId(np.id)) { P.push(np); D.products.push(np); } });
      } catch (e) {}
    }

    // 启动时把已保存的成本档案重新应用到利润/保本价，避免只显示输入框而利润率还是旧值
    P.forEach(function (p) {
      if (!p.costSettings) return;
      const savedFloor = p.floor;
      applyCostSettings(p, p.costSettings);
      if (savedFloor) {
        p.floor = savedFloor;
        if (p.promo) {
          p.promo.floor = savedFloor;
          p.promo.risk = p.promo.actionPrice < savedFloor;
          p.promo.loss = Math.max(0, savedFloor - p.promo.actionPrice);
        }
      }
    });
    initChartTip();
    try {
      const params = new URLSearchParams(location.search);
      const page = params.get('page');
      if (page && D.prd[page]) state.page = page;
      const prod = params.get('product');
      if (prod && byId(prod)) {
        state.product = prod; state.profitProduct = prod; state.searchProduct = prod; state.trafficProduct = prod;
      }
      const shop = params.get('shop');
      if (shop && D.shops.find(s => s.id === shop)) { state.shopId = shop; state.ownerView = false; }
      if (params.get('owner') === '1') state.ownerView = true;
      if (state.page === 'profit') state.simPrice = byId(state.profitProduct).price;
    } catch (e) {}
    render();
    $('#overlay').addEventListener('click', () => { closeModal(); closePrd(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closePrd(); } });
    window.__OZON_PROTO_READY = true;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
