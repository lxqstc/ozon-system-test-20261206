/* Ozon 真实数据接入（静态测试站）
 * 凭据只保存在当前浏览器 localStorage；API 请求经现有 Cloudflare Worker /proxy 转发。
 * 不把任何密钥写入页面、仓库或日志。
 */
(function () {
  'use strict';
  const PROXY = 'https://ozon-dashboard-120.pages.dev';
  const LS_SHOPS = 'ozon-real-shops';
  const LS_SNAP = 'ozon-real-snapshot';
  const LS_META = 'ozon-real-meta';
  const FX = 12.25;
  const STOCK_LABELS = { rfbs: 'rFBS', fbs: 'FBS', fbp: 'FBP', fbo: 'FBO', ogl: 'OGL' };
  let busy = '';
  let lastError = '';
  let lastMeta = null;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pad = n => String(n).padStart(2, '0');
  function todayCN() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function shiftDay(day, n) {
    const t = new Date(day + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10);
  }
  function mmdd(day) { return String(day || '').slice(5, 10) || '—'; }
  function dateText(v) {
    const s = String(v || '');
    if (!s) return '';
    return s.slice(5, 10) + ' ' + s.slice(11, 16);
  }
  function errText(j, r) {
    const d = j && j.data;
    if (d && typeof d === 'object') return d.message || d.error || (d.message && d.message.text) || '';
    if (j && j.error) return j.error;
    return 'HTTP ' + (r && r.status);
  }
  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }
  function writeJson(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); return true; } catch (e) { return false; }
  }
  function loadCreds() {
    const a = readJson(LS_SHOPS);
    return Array.isArray(a) ? a.filter(x => x && x.sellerClientId && x.sellerApiKey) : [];
  }
  function mask(v) { const s = String(v || ''); return s ? s.slice(0, 3) + '••••' : '—'; }
  function setStatus(extra) {
    const el = document.getElementById('realStatus');
    if (el) el.innerHTML = (extra ? '<div class="small" style="margin-bottom:6px">' + extra + '</div>' : '') + statusHTML();
  }
  function statusHTML() {
    const creds = loadCreds();
    const meta = readJson(LS_META) || lastMeta;
    if (!creds.length) {
      return '<div class="small muted">尚未导入店铺 API。导入 <code>shops.json</code> 后，密钥只保存在当前浏览器；换电脑需要重新导入。</div>';
    }
    const s = creds[0];
    const live = meta && meta.at ? ' · 最近同步 ' + meta.at : '';
    const stockLive = meta && meta.real && meta.real.stockAt ? '<div class="small muted" style="margin-top:4px">库存同步：' + esc(meta.real.stockAt) + '</div>' : '';
    return '<div class="banner blue"><div class="b-ico">i</div><div><b>已导入：' + esc(s.name || '默认店铺') + '</b> · Client-Id ' + esc(mask(s.sellerClientId)) + ' · 密钥只在本机浏览器' + esc(live) + '</div></div>' + stockLive +
      (meta && meta.notes && meta.notes.length ? '<div class="small muted" style="margin-top:6px">' + meta.notes.map(esc).join('；') + '</div>' : '');
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg) { try { if (window.toast) window.toast(msg); } catch (e) {} }

  async function proxy(base, payload, timeoutMs) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs || 60000);
    try {
      const r = await fetch(PROXY + base, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      const text = await r.text();
      let j = null;
      try { j = JSON.parse(text); } catch (e) {}
      if (!j) throw new Error('代理返回非 JSON（HTTP ' + r.status + '）');
      if (!r.ok) throw new Error(j.error || ('代理 HTTP ' + r.status));
      if (j.status && Number(j.status) >= 400) throw new Error(errText(j, r) || ('Ozon HTTP ' + j.status));
      return j.data;
    } catch (e) {
      if (e && e.name === 'AbortError') throw new Error('请求超时');
      throw e;
    } finally { clearTimeout(timer); }
  }
  function seller(shop, path, body, method) {
    return proxy('/proxy/seller', {
      clientId: shop.sellerClientId, apiKey: shop.sellerApiKey,
      path, method: method || 'POST', body: body || {}
    });
  }
  function sellerRetry(shop, path, body, tries) {
    return (async () => {
      let last;
      for (let i = 0; i < (tries || 3); i++) {
        try { return await seller(shop, path, body); }
        catch (e) {
          last = e;
          if (!/rate limit|too many|429/i.test(String(e.message || ''))) throw e;
          await sleep(1200 * (i + 1));
        }
      }
      throw last;
    })();
  }

  async function fetchProducts(shop) {
    const offers = [];
    for (let offset = 0; offset < 2000; offset += 100) {
      const d = await seller(shop, '/v3/product/list', { filter: {}, limit: 100, offset });
      const res = (d && d.result) || d || {};
      const arr = res.items || [];
      arr.forEach(x => { if (x.offer_id) offers.push(x.offer_id); });
      if (arr.length < 100) break;
      await sleep(120);
    }
    const uniq = Array.from(new Set(offers));
    const info = {};
    const stocks = {};
    for (let i = 0; i < uniq.length; i += 50) {
      const chunk = uniq.slice(i, i + 50);
      const d = await seller(shop, '/v3/product/info/list', { offer_id: chunk, product_id: [], sku: [] });
      (d.items || []).forEach(it => { if (it.offer_id) info[it.offer_id] = it; });
      try {
        const sd = await seller(shop, '/v4/product/info/stocks', { filter: { offer_id: chunk, product_id: [], visibility: 'ALL' }, limit: 100, cursor: '' });
        (sd.items || []).forEach(it => { if (it.offer_id) stocks[it.offer_id] = it.stocks || []; });
      } catch (e) { /* 库存单独失败时，下面用 info.stocks 兜底 */ }
      await sleep(150);
    }
    const zero = () => ({ total: 0, profit: 0, margin: 0, zone: '—', cost: 0, domestic: 0, comm: 0, ad: 0, withdraw: 0, other: 0, ret: 0, freight: 0 });
    return uniq.map((offer, idx) => {
      const it = info[offer] || {};
      const raw = stocks[offer] || (it.stocks && it.stocks.stocks) || [];
      const st = { rfbs: 0, fbs: 0, fbp: 0, fbo: 0, ogl: 0 };
      const wh = [];
      raw.forEach(s => {
        const t = String(s.type || s.source || '').toLowerCase();
        const key = t.indexOf('rfbs') >= 0 ? 'rfbs' : t.indexOf('fbp') >= 0 ? 'fbp' : t.indexOf('fbo') >= 0 ? 'fbo' : t.indexOf('fbs') >= 0 ? 'fbs' : '';
        if (!key) return;
        const present = Number(s.present || 0);
        const reserved = Number(s.reserved || 0);
        st[key] += present;
        wh.push({ type: STOCK_LABELS[key], name: s.warehouse_name || s.warehouse || (s.warehouse_ids && s.warehouse_ids.join(', ')) || '—', available: present, reserved });
      });
      const basePrice = Number(it.price || 0);
      const currency = String(it.currency_code || 'CNY').toUpperCase();
      const priceCny = currency === 'RUB' ? basePrice / FX : basePrice;
      const priceRub = currency === 'RUB' ? basePrice : basePrice * FX;
      const comm = priceCny * 0.12;
      const zeroPlan = () => { const z = zero(); z.comm = comm; z.total = comm; z.profit = priceCny - comm; z.margin = priceCny ? (priceCny - comm) / priceCny * 100 : 0; return z; };
      const id = 'r' + String(it.id || it.sku || idx + 1).replace(/[^0-9a-zA-Z_]/g, '_');
      const rawImg = Array.isArray(it.primary_image) ? it.primary_image[0] : (typeof it.primary_image === 'string' ? it.primary_image : '');
      const img = rawImg ? String(rawImg).replace('//ir.ozone.ru/', '//cdn1.ozone.ru/') : '';
      const localImg = img ? ('images/' + String(it.id || it.sku || (idx + 1)) + '.jpg') : '';
      const statusObj = it.statuses || {};
      const statusCode = String(statusObj.status || '').toLowerCase();
      const archived = !!it.is_archived;
      const onsale = !archived && /^(price_sent|sold|on_sale|delivered|in_stock)/.test(statusCode);
      const p = {
        id, productId: it.id || '', offer, sku: String(it.sku || ''),
        emoji: '📦', image: localImg, imageAlt: img, name: it.name || offer,
        status: statusObj.status_name || statusCode,
        saleStatus: archived ? 'archived' : (onsale ? 'onsale' : 'preparing'),
        archived,
        price: Math.round(priceRub * 100) / 100,
        priceCny: Math.round(priceCny * 100) / 100,
        stock: st, sales30: 0, revenue30: 0,
        adSpend30: 0, adOrders30: 0, organicOrders30: 0,
        adImpressions30: 0, adClicks30: 0, organicClicks30: 0, adRevenue30: 0,
        marginRfbs: 0, marginFbp: 0, marginOgl: 0, best: 'rFBS',
        profit: { rfbs: zeroPlan(), fbp: zeroPlan(), ogl: zeroPlan() },
        promo: null,
        search: { users7: 0, orders7: 0, gmv7: 0, top: '—', topUsers: 0, topOrders: 0, topGmv: 0, topPos: 0 },
        warehouses: wh, costSettings: null, missingCost: true, floor: null,
        weight: it.volume_weight || 0, dims: ''
      };
      return p;
    });
  }

  function mapStatus(s) {
    const x = String(s || '').toLowerCase();
    if (x === 'delivered') return '已送达';
    if (x === 'cancelled' || x === 'canceled') return '已取消';
    if (x === 'in_transit' || x === 'shipped' || x === 'delivering') return '运输中';
    if (x === 'awaiting_packaging' || x === 'awaiting_packaging' || x === 'awaiting_packaging') return '等待打包';
    if (x === 'awaiting_deliver') return '等待发货';
    if (x === 'arbitration' || x === 'client_arbitration') return '仲裁中';
    return x || '处理中';
  }
  function normOrder(po, src) {
    const out = [];
    const fp = (po.financial_data && po.financial_data.products) || [];
    const date = po.in_process_at || po.created_at || '';
    (po.products || []).forEach(pr => {
      const f = fp.find(x => String(x.product_id) === String(pr.sku)) || null;
      let amount = f && f.customer_price ? Number(f.customer_price.amount) : 0;
      if (!amount && pr.price) {
        const cur = String(pr.price.currency || '').toUpperCase();
        amount = Number(pr.price.amount) * (cur === 'CNY' ? FX : 1);
      }
      out.push({
        t: dateText(date), no: po.posting_number || '', order: po.order_number || '',
        offer: pr.offer_id || '', name: pr.name || '', qty: Number(pr.quantity || 1),
        amount: Math.round(amount * 100) / 100, status: mapStatus(po.status), src,
        _date: String(date).slice(0, 10)
      });
    });
    return out;
  }
  async function fetchOrders(shop, fromDay, toDay) {
    const rows = [];
    const since = fromDay + 'T00:00:00Z', to = toDay + 'T23:59:59Z';
    let cursor = '';
    for (let page = 0; page < 12; page++) {
      let d;
      try { d = await seller(shop, '/v4/posting/fbs/list', { dir: 'DESC', filter: { since, to }, limit: 100, cursor, with: { analytics_data: false, financial_data: true } }); }
      catch (e) { break; }
      (d.postings || []).forEach(po => rows.push.apply(rows, normOrder(po, 'FBS')));
      if (!d.has_next || !d.cursor) break;
      cursor = d.cursor; await sleep(120);
    }
    for (let page = 0; page < 12; page++) {
      let d;
      try { d = await seller(shop, '/v3/posting/fbo/list', { dir: 'DESC', filter: { since, to }, limit: 100, offset: page * 100, with: { analytics_data: false, financial_data: true } }); }
      catch (e) { break; }
      (d.postings || []).forEach(po => rows.push.apply(rows, normOrder(po, 'FBO')));
      if (!d.has_next || !(d.postings || []).length) break;
      await sleep(120);
    }
    return rows;
  }
  async function fetchKeywords(shop, products, day) {
    const top = products.slice().sort((a, b) => b.sales30 - a.sales30).slice(0, 4);
    let fetched = 0;
    for (const p of top) {
      if (!p.sku) continue;
      try {
        const d = await sellerRetry(shop, '/v1/analytics/product-queries/details', {
          date_from: day + 'T00:00:00Z', date_to: shiftDay(day, 1) + 'T00:00:00Z',
          skus: [String(p.sku)], limit_by_sku: 15, page_size: 100
        }, 4);
        const items = (d.queries || []).map(q => ({
          q: q.query || '', zh: q.query || '', users: Number(q.unique_search_users || 0),
          orders: Number(q.order_count || 0), gmv: Number(q.gmv || 0),
          pos: q.position == null ? '—' : q.position, delta: 0, spark: [],
          views: Number(q.unique_view_users || 0)
        })).filter(x => x.q);
        p.keywords = items;
        const sum = items.reduce((a, x) => ({ u: a.u + x.users, o: a.o + x.orders, g: a.g + x.gmv }), { u: 0, o: 0, g: 0 });
        p.search = { users7: sum.u, orders7: sum.o, gmv7: sum.g, top: items[0] ? items[0].q : '—', topUsers: items[0] ? items[0].users : 0, topOrders: items[0] ? items[0].orders : 0, topGmv: items[0] ? items[0].gmv : 0, topPos: items[0] && typeof items[0].pos === 'number' ? items[0].pos : 0 };
        fetched++;
      } catch (e) { p.keywords = []; }
      await sleep(1500);
    }
    return fetched;
  }
  async function fetchActions(shop, products) {
    const d = await seller(shop, '/v1/actions', {}, 'GET');
    const arr = Array.isArray(d.result) ? d.result : ((d.result && d.result.actions) || d.actions || d.items || []);
    const out = [];
    for (const a of arr.slice(0, 30)) {
      let prods = [];
      try {
        const pd = await seller(shop, '/v1/actions/products', { action_id: a.id });
        prods = ((pd.result || {}).products || pd.products || []);
      } catch (e) {}
      const rows = prods.map(ap => {
        const p = products.find(x => String(x.productId) === String(ap.id)) || {};
        return {
          id: ap.id, offer: p.offer || '', name: p.name || ('商品 #' + ap.id),
          price: Number(ap.price || 0), actionPrice: Number(ap.action_price || 0),
          maxActionPrice: Number(ap.max_action_price || 0)
        };
      });
      // 活动最高限价由 Ozon 后台设置；这里只展示，不再计算保本价 / 亏损提醒
      if (a.is_participating) {
        rows.forEach(r => {
          const p = products.find(x => String(x.productId) === String(r.id));
          if (p && !p.promo) p.promo = {
            name: a.title || '平台活动', actionPrice: r.actionPrice,
            maxActionPrice: r.maxActionPrice, floor: null, risk: false, loss: 0,
            date: mmdd(a.date_start) + ' ~ ' + mmdd(a.date_end)
          };
        });
      }
      out.push({
        id: 'a' + a.id, name: a.title || '未命名活动', type: a.action_type || '平台活动',
        start: mmdd(a.date_start), end: mmdd(a.date_end), discount: Number(a.discount_value || 0),
        mine: prods.length || Number(a.participating_products_count || 0), risk: 0,
        products: rows,
        status: a.is_participating ? '进行中' : '未开始',
        note: rows.length ? 'Ozon 活动最高限价已由后台设置' : '平台活动'
      });
      await sleep(120);
    }
    return out;
  }

  function buildTrend(orders) {
    const labels = [], revenue = [], orderQty = [], adSpend = [], organic = [];
    const start = shiftDay(todayCN(), -29);
    const map = {};
    orders.forEach(o => {
      if (o.status === '已取消') return;
      const d = o._date || '';
      if (!d) return;
      if (!map[d]) map[d] = { revenue: 0, qty: 0 };
      map[d].revenue += Number(o.amount || 0);
      map[d].qty += Number(o.qty || 0);
    });
    for (let i = 0; i < 30; i++) {
      const day = shiftDay(start, i);
      labels.push(mmdd(day));
      const m = map[day] || { revenue: 0, qty: 0 };
      revenue.push(Math.round(m.revenue));
      orderQty.push(m.qty);
      adSpend.push(0);
      organic.push(m.qty);
    }
    return { labels, revenue, adSpend, orders: orderQty, organicOrders: organic };
  }
  function buildMetrics(products, orders, activities) {
    const valid = orders.filter(o => o.status !== '已取消');
    const revenue = valid.reduce((a, o) => a + Number(o.amount || 0), 0);
    const qty = valid.reduce((a, o) => a + Number(o.qty || 0), 0);
    return {
      revenue: Math.round(revenue * 100) / 100, orders: qty, ad: 0, organic: 100,
      low: products.filter(p => !p.stock.rfbs && !p.stock.fbp && !p.stock.ogl && !p.stock.fbs && !p.stock.fbo).length,
      profit: products.filter(p => p.missingCost).length,
      promo: activities.reduce((a, x) => a + Number(x.risk || 0), 0), adShare: 0
    };
  }

  function applyData(products, orders, activities, keywordsForSnapshot, meta) {
    const D = window.DATA;
    if (!D) return;
    const replace = (key, arr) => {
      if (!Array.isArray(D[key])) D[key] = [];
      D[key].length = 0;
      (arr || []).forEach(x => D[key].push(x));
    };
    const productList = products || [];
    const orderList = orders || [];
    const activityList = activities || [];
    replace('products', productList);
    // 真实快照恢复后，重新应用用户保存的成本档案（否则刷新会被快照覆盖成待补成本）
    try {
      const ov = readJson('ozon-cost-overrides') || {};
      productList.forEach(p => {
        const o = ov[p.id];
        if (!o || !o.costSettings || !window.__ozApplyCost) return;
        window.__ozApplyCost(p, o.costSettings);
        if (o.weight) p.weight = o.weight;
        if (o.dims) p.dims = o.dims;
      });
    } catch (e) {}
    // 旧快照里是 Ozon 远程主图：统一改成站内镜像图，加载更快更稳；缺文件时 onerror 再回退 Ozon
    productList.forEach(p => {
      if (p.productId && p.image && !String(p.image).startsWith('images/')) {
        if (!p.imageAlt) p.imageAlt = p.image;
        p.image = 'images/' + String(p.productId) + '.jpg';
      }
    });
    replace('orders', orderList);
    replace('activities', activityList);
    replace('keywords', keywordsForSnapshot || []);
    const shops = loadCreds().map((s, i) => ({
      id: i === 0 ? 'shop1' : 'shop' + (i + 1),
      name: s.name || '默认店铺',
      clientId: s.sellerClientId ? String(s.sellerClientId).slice(0, 3) + '••••' : '—',
      status: '已连接', last: '刚刚', perf: !!s.perfClientId
    }));
    replace('shops', shops.length ? shops : [{ id: 'shop1', name: '默认店铺', clientId: '—', status: '未连接', last: '—', perf: false }]);
    const metrics = buildMetrics(productList, orderList, activityList);
    D.shopMetrics = { shop1: metrics, all: metrics };
    const trend30 = buildTrend(orderList);
    D.trend30 = trend30;
    D.trend = {
      labels: trend30.labels.slice(-14), revenue: trend30.revenue.slice(-14),
      adSpend: trend30.adSpend.slice(-14), orders: trend30.orders.slice(-14),
      adImpressions: trend30.labels.slice(-14).map(() => 0), organicOrders: trend30.organicOrders.slice(-14)
    };
    D.traffic30 = { labels: trend30.labels, ad: trend30.orders.map(() => 0), organic: trend30.orders.slice(), impressions: trend30.orders.map(() => 0) };
    D.trafficDaily = { labels: trend30.labels.slice(-7), ad: trend30.orders.slice(-7).map(() => 0), organic: trend30.orders.slice(-7), impressions: trend30.orders.slice(-7).map(() => 0) };
    const searchLabels = trend30.labels.slice();
    const users = searchLabels.map(() => 0);
    if (users.length) users[users.length - 1] = productList.reduce((a, p) => a + Number((p.search && p.search.users7) || 0), 0);
    D.searchDaily = { labels: searchLabels, users };
    D.meta = Object.assign({}, D.meta || {}, meta || {});
    D.meta.real = Object.assign({}, meta && meta.real ? meta.real : {}, { enabled: true });
    try {
      const badge = document.getElementById('envBadge');
      if (badge) badge.textContent = '云端测试版 · 真实数据';
    } catch (e) {}
  }

  async function realSync(mode) {
    const creds = loadCreds();
    if (!creds.length) { setStatus('<span class="down">请先在设置页导入 shops.json</span>'); toast('请先导入店铺 API'); return; }
    if (busy) { toast('正在同步，请稍候…'); return; }
    const shop = creds[0];
    busy = '正在连接 Ozon API…'; lastError = '';
    if (window.__ozRender) window.__ozRender();
    try {
      const today = todayCN();
      const fromDay = shiftDay(today, -29);
      const day2 = shiftDay(today, -2);
      busy = '正在拉取商品、价格与库存…'; if (window.__ozRender) window.__ozRender();
      const products = await fetchProducts(shop);
      if (!products.length) throw new Error('没有拉到商品，请检查店铺 API 权限');
      busy = '正在拉取近 30 天订单…'; if (window.__ozRender) window.__ozRender();
      let orders = [];
      try { orders = await fetchOrders(shop, fromDay, today); } catch (e) { lastError = '订单接口：' + e.message; }
      const sales = {};
      orders.forEach(o => {
        if (o.status === '已取消') return;
        if (!sales[o.offer]) sales[o.offer] = { qty: 0, amount: 0 };
        sales[o.offer].qty += Number(o.qty || 0);
        sales[o.offer].amount += Number(o.amount || 0);
      });
      products.forEach(p => {
        const s = sales[p.offer] || { qty: 0, amount: 0 };
        p.sales30 = s.qty; p.revenue30 = Math.round(s.amount * 100) / 100;
        p.organicOrders30 = s.qty; p.adOrders30 = 0; p.adRevenue30 = 0;
      });
      busy = '正在拉取活动…'; if (window.__ozRender) window.__ozRender();
      let activities = [];
      try { activities = await fetchActions(shop, products); } catch (e) { lastError = (lastError ? lastError + '；' : '') + '活动接口：' + e.message; }
      busy = '正在拉取关键词（T-2，最多 4 个 SKU）…'; if (window.__ozRender) window.__ozRender();
      let kwCount = 0;
      try { kwCount = await fetchKeywords(shop, products, day2); } catch (e) { lastError = (lastError ? lastError + '；' : '') + '关键词接口：' + e.message; }
      const kw = (products.find(p => p.keywords && p.keywords.length) || {}).keywords || [];
      const notes = [];
      if (lastError) notes.push(lastError);
      notes.push('广告商品级归因未接入，广告订单/曝光显示为 0');
      if (!kwCount) notes.push('关键词 T-2 无数据或需 Premium');
      const meta = {
        real: {
          enabled: true, at: new Date().toLocaleString('zh-CN', { hour12: false }), stockAt: new Date().toLocaleString('zh-CN', { hour12: false }),
          stockDay: todayCN(), shop: shop.name || '默认店铺', products: products.length, orders: orders.length, keywords: kwCount
        },
        notes
      };
      applyData(products, orders, activities, kw, meta);
      lastMeta = meta;
      writeJson(LS_META, meta);
      const snap = {
        products: window.DATA.products, orders: window.DATA.orders, activities: window.DATA.activities,
        keywords: window.DATA.keywords, shops: window.DATA.shops, shopMetrics: window.DATA.shopMetrics,
        trend: window.DATA.trend, trend30: window.DATA.trend30, trafficDaily: window.DATA.trafficDaily,
        traffic30: window.DATA.traffic30, searchDaily: window.DATA.searchDaily, meta: window.DATA.meta
      };
      if (!writeJson(LS_SNAP, snap)) notes.push('数据量较大，部分历史未写入浏览器缓存');
      busy = '';
      toast('真实数据已加载：' + products.length + ' 商品 / ' + orders.length + ' 订单 / ' + activities.length + ' 活动');
      if (window.__ozRender) window.__ozRender();
    } catch (e) {
      busy = ''; lastError = e.message || String(e);
      toast('真实数据同步失败：' + lastError);
      setStatus('<span class="down">同步失败：' + esc(lastError) + '</span>');
    }
  }

  function applySnapshot() {
    const snap = readJson(LS_SNAP);
    if (!snap || !Array.isArray(snap.products) || !snap.products.length) return;
    const meta = readJson(LS_META) || snap.meta || null;
    applyData(snap.products, snap.orders, snap.activities, snap.keywords, meta || {});
    lastMeta = meta;
    if (window.__ozRender) window.__ozRender();
  }

  async function refreshStock() {
    const creds = loadCreds();
    if (!creds.length) { toast('请先导入店铺 API'); return; }
    if (busy) { toast('正在同步，请稍候…'); return; }
    const shop = creds[0];
    busy = '正在同步今日库存…'; lastError = '';
    if (window.__ozRender) window.__ozRender();
    try {
      const fresh = await fetchProducts(shop);
      const byOffer = {};
      fresh.forEach(x => { byOffer[x.offer] = x; });
      let updated = 0;
      const products = (window.DATA && window.DATA.products) || [];
      products.forEach(p => {
        const f = byOffer[p.offer];
        if (!f) return;
        p.stock = f.stock; p.warehouses = f.warehouses;
        p.price = f.price; p.priceCny = f.priceCny;
        p.image = f.image || p.image; p.imageAlt = f.imageAlt || p.imageAlt; p.status = f.status;
        p.saleStatus = f.saleStatus; p.archived = f.archived;
        updated++;
      });
      const stamp = new Date().toLocaleString('zh-CN', { hour12: false });
      const meta = readJson(LS_META) || { real: {}, notes: [] };
      meta.real = Object.assign({}, meta.real || {}, { stockAt: stamp, stockDay: todayCN() });
      lastMeta = meta;
      writeJson(LS_META, meta);
      const snap = {
        products: window.DATA.products, orders: window.DATA.orders, activities: window.DATA.activities,
        keywords: window.DATA.keywords, shops: window.DATA.shops, shopMetrics: window.DATA.shopMetrics,
        trend: window.DATA.trend, trend30: window.DATA.trend30, trafficDaily: window.DATA.trafficDaily,
        traffic30: window.DATA.traffic30, searchDaily: window.DATA.searchDaily, meta: meta
      };
      writeJson(LS_SNAP, snap);
      window.DATA.meta = Object.assign({}, window.DATA.meta || {}, meta);
      busy = '';
      toast('今日库存已刷新：' + updated + ' 个 SKU');
      if (window.__ozRender) window.__ozRender();
    } catch (e) {
      busy = ''; lastError = e.message || String(e);
      toast('库存刷新失败：' + lastError);
      if (window.__ozRender) window.__ozRender();
    }
  }
  window.realRefreshStock = refreshStock;

  function realImportFile(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const raw = JSON.parse(String(reader.result || ''));
        let arr = [];
        if (Array.isArray(raw)) arr = raw;
        else if (raw && Array.isArray(raw.shops)) arr = raw.shops;
        else if (raw && (raw.sellerClientId || raw.clientId)) arr = [raw];
        const creds = arr.map((x, i) => ({
          id: x.id || ('shop' + (i + 1)),
          name: x.name || x.shopName || '默认店铺',
          sellerClientId: String(x.sellerClientId || x.clientId || ''),
          sellerApiKey: String(x.sellerApiKey || x.apiKey || ''),
          perfClientId: String(x.perfClientId || x.performanceClientId || ''),
          perfSecret: String(x.perfSecret || x.performanceClientSecret || '')
        })).filter(x => x.sellerClientId && x.sellerApiKey);
        if (!creds.length) throw new Error('没有找到 Seller Client-Id / Api-Key');
        writeJson(LS_SHOPS, creds);
        try { localStorage.removeItem(LS_SNAP); localStorage.removeItem(LS_META); } catch (e) {}
        toast('店铺 API 已导入（' + creds.length + ' 家），开始拉取真实数据…');
        setStatus();
        setTimeout(() => realSync('all'), 100);
      } catch (e) { toast('导入失败：' + e.message); }
    };
    reader.readAsText(file, 'utf-8');
    input.value = '';
  }
  function realClear() {
    try { localStorage.removeItem(LS_SHOPS); localStorage.removeItem(LS_SNAP); localStorage.removeItem(LS_META); } catch (e) {}
    toast('已清除真实数据凭据，刷新后回到演示数据');
    setTimeout(() => location.reload(), 600);
  }

  window.realSync = realSync;
  window.realImportFile = realImportFile;
  window.realClear = realClear;
  window.realStatusHTML = statusHTML;
  window.realIsBusy = () => busy;
  window.realBusyText = () => busy;

  // 页面初始化完成后再恢复上次真实数据快照
  (function boot() {
    if (!window.__OZON_PROTO_READY) { setTimeout(boot, 100); return; }
    applySnapshot();
    // 每天首次打开时自动拉一次库存（静态站没有后台定时器，用打开页面触发）
    try {
      const meta = readJson(LS_META) || {};
      if (window.DATA && window.DATA.meta && window.DATA.meta.real && window.DATA.meta.real.enabled && loadCreds().length) {
        // 旧快照没有主图/在销状态：自动全量拉一次；否则按天刷新库存
        const needFull = (window.DATA.products || []).some(p => p.image === undefined || p.saleStatus === undefined);
        if (needFull) setTimeout(() => realSync('all'), 900);
        else if (!meta.stockDay || meta.stockDay !== todayCN()) setTimeout(refreshStock, 900);
      }
    } catch (e) {}
  })();
})();
