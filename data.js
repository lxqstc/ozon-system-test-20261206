/* Ozon 看板原型 · 演示数据（脱敏，非实时） */
(function () {
  const products = [
    {
      id: 'p1', offer: 'ozon#3345503681_M', sku: '5924461437', emoji: '🐕',
      name: '狗冬季保暖鞋 · 魔术贴防滑底 · 4只装 · 棕 M',
      price: 449, priceCny: 36.63, stock: { rfbs: 0, fbs: 0, fbp: 8, fbo: 0 },
      sales30: 27, revenue30: 11751, adSpend30: 1180, adOrders30: 9, organicOrders30: 18,
      adImpressions30: 18400, adClicks30: 1380, organicClicks30: 2210, adRevenue30: 4041,
      marginRfbs: 16.9, marginFbp: 26.84, marginOgl: 18.54, best: 'FBP',
      profit: {
        rfbs: { total: 30.44, profit: 6.19, margin: 16.9, zone: 'ExtraSmall', cost: 12.69, domestic: 2, comm: 4.40, ad: 3.66, withdraw: 0.44, other: 1.40, ret: 1.36, freight: 4.49 },
        fbp: { total: 26.80, profit: 9.83, margin: 26.84, zone: 'ExtraSmall', cost: 11.42, domestic: 0, comm: 4.03, ad: 3.66, withdraw: 0.44, other: 1.40, ret: 1.36, freight: 4.49 },
        ogl: { total: 29.84, profit: 6.79, margin: 18.54, zone: 'ExtraSmall', cost: 12.69, domestic: 2, comm: 4.40, ad: 3.66, withdraw: 0.44, other: 1.40, ret: 1.36, freight: 3.89 }
      },
      promo: { name: '冬季宠物服饰大促', actionPrice: 359, floor: 399, risk: true, loss: 3.2, date: '11-15 ~ 11-25' },
      search: { users7: 1842, orders7: 6, gmv7: 2394, top: 'ботинки для собак мелких пород', topUsers: 1240, topOrders: 4, topGmv: 1796, topPos: 8 }
    },
    {
      id: 'p2', offer: 'ozon#5511568698', sku: '5761866690', emoji: '🐈',
      name: '圣诞猫窝 · 毛毡双层猫抓板 · 圣诞树造型',
      price: 3109, priceCny: 253.77, stock: { rfbs: 0, fbs: 0, fbp: 0, fbo: 0 },
      sales30: 13, revenue30: 38578, adSpend30: 3120, adOrders30: 4, organicOrders30: 9,
      adImpressions30: 22600, adClicks30: 960, organicClicks30: 1480, adRevenue30: 12360,
      marginRfbs: 15.39, marginFbp: 18.7, marginOgl: 13.1, best: 'FBP',
      profit: {
        rfbs: { total: 214.71, profit: 39.06, margin: 15.39, zone: 'Small', cost: 92, domestic: 2, comm: 35.53, ad: 25.38, withdraw: 3.05, other: 9.72, ret: 9.39, freight: 37.64 },
        fbp: { total: 206.20, profit: 47.57, margin: 18.7, zone: 'Small', cost: 82.8, domestic: 0, comm: 33.0, ad: 25.38, withdraw: 3.05, other: 9.72, ret: 9.39, freight: 37.64 },
        ogl: { total: 220.50, profit: 33.27, margin: 13.1, zone: 'Small', cost: 92, domestic: 2, comm: 35.53, ad: 25.38, withdraw: 3.05, other: 9.72, ret: 9.39, freight: 43.43 }
      },
      promo: { name: '新年家居节', actionPrice: 2490, floor: 2680, risk: true, loss: 15.5, date: '12-01 ~ 12-15' },
      search: { users7: 920, orders7: 3, gmv7: 7470, top: 'домик для кошки', topUsers: 610, topOrders: 2, topGmv: 4980, topPos: 12 }
    },
    {
      id: 'p3', offer: 'ozon#4716766248_M_02', sku: '5796879380', emoji: '🧦',
      name: '狗脚套袜 · 针织保暖防脏 · 4只装 · 棕豹纹 M',
      price: 331, priceCny: 27, stock: { rfbs: 195, fbs: 0, fbp: 20, fbo: 0 },
      sales30: 6, revenue30: 2036, adSpend30: 210, adOrders30: 2, organicOrders30: 4,
      adImpressions30: 6800, adClicks30: 420, organicClicks30: 690, adRevenue30: 662,
      marginRfbs: 25.04, marginFbp: 34.85, marginOgl: 28.04, best: 'FBP',
      profit: {
        rfbs: { total: 20.24, profit: 6.76, margin: 25.04, zone: 'ExtraSmall', cost: 3.77, domestic: 2, comm: 3.24, ad: 2.70, withdraw: 0.32, other: 1.03, ret: 1.00, freight: 6.18 },
        fbp: { total: 17.59, profit: 9.41, margin: 34.85, zone: 'ExtraSmall', cost: 3.39, domestic: 0, comm: 2.97, ad: 2.70, withdraw: 0.32, other: 1.03, ret: 1.00, freight: 6.18 },
        ogl: { total: 19.43, profit: 7.57, margin: 28.04, zone: 'ExtraSmall', cost: 3.77, domestic: 2, comm: 3.24, ad: 2.70, withdraw: 0.32, other: 1.03, ret: 1.00, freight: 5.37 }
      },
      promo: null,
      search: { users7: 640, orders7: 2, gmv7: 662, top: 'носочки для собак', topUsers: 420, topOrders: 1, topGmv: 331, topPos: 15 }
    },
    {
      id: 'p4', offer: 'ozon#3886224021_темно-серый_03', sku: '5461626079', emoji: '🏠',
      name: '狗窝 90×45cm · 加厚绒面 · 中大型犬',
      price: 1041, priceCny: 85, stock: { rfbs: 197, fbs: 0, fbp: 0, fbo: 0 },
      sales30: 6, revenue30: 6250, adSpend30: 760, adOrders30: 2, organicOrders30: 4,
      adImpressions30: 9200, adClicks30: 510, organicClicks30: 820, adRevenue30: 2082,
      marginRfbs: 6.56, marginFbp: 10.8, marginOgl: 2.8, best: 'FBP',
      profit: {
        rfbs: { total: 79.42, profit: 5.58, margin: 6.56, zone: 'Budget', cost: 14, domestic: 2, comm: 10.20, ad: 8.50, withdraw: 1.02, other: 3.26, ret: 3.15, freight: 37.29 },
        fbp: { total: 75.80, profit: 9.20, margin: 10.8, zone: 'Budget', cost: 12.6, domestic: 0, comm: 9.35, ad: 8.50, withdraw: 1.02, other: 3.26, ret: 3.15, freight: 37.92 },
        ogl: { total: 82.60, profit: 2.40, margin: 2.8, zone: 'Budget', cost: 14, domestic: 2, comm: 10.20, ad: 8.50, withdraw: 1.02, other: 3.26, ret: 3.15, freight: 40.47 }
      },
      promo: { name: '宠物暖冬', actionPrice: 899, floor: 930, risk: true, loss: 2.6, date: '11-18 ~ 11-30' },
      search: { users7: 380, orders7: 1, gmv7: 1041, top: 'лежанка для собак', topUsers: 260, topOrders: 1, topGmv: 1041, topPos: 18 }
    },
    {
      id: 'p5', offer: 'ozon#5761349346_XL', sku: '6168594637', emoji: '🧥',
      name: '中大型犬棉披风 · 防水反光 · 黑色 XL',
      price: 1050, priceCny: 85.7, stock: { rfbs: 20, fbs: 0, fbp: 0, fbo: 0 },
      sales30: 1, revenue30: 1128, adSpend30: 86, adOrders30: 1, organicOrders30: 0,
      adImpressions30: 2100, adClicks30: 96, organicClicks30: 0, adRevenue30: 1128,
      marginRfbs: 13.3, marginFbp: 16.9, marginOgl: 10.1, best: 'FBP',
      profit: {
        rfbs: { total: 74.30, profit: 11.40, margin: 13.3, zone: 'ExtraSmall', cost: 35.5, domestic: 2, comm: 10.28, ad: 8.57, withdraw: 1.03, other: 3.28, ret: 3.17, freight: 10.09 },
        fbp: { total: 71.20, profit: 14.50, margin: 16.9, zone: 'ExtraSmall', cost: 32.0, domestic: 0, comm: 9.63, ad: 8.57, withdraw: 1.03, other: 3.28, ret: 3.17, freight: 10.52 },
        ogl: { total: 77.00, profit: 8.70, margin: 10.1, zone: 'ExtraSmall', cost: 35.5, domestic: 2, comm: 10.28, ad: 8.57, withdraw: 1.03, other: 3.28, ret: 3.17, freight: 11.67 }
      },
      promo: null,
      search: { users7: 120, orders7: 1, gmv7: 1050, top: 'куртка для собак', topUsers: 90, topOrders: 1, topGmv: 1050, topPos: 22 }
    },
    {
      id: 'p6', offer: 'ozon#6108408807_Розовый_01', sku: '6238254083', emoji: '💧',
      name: '宠物自动饮水器 · 高度可调 · 粉色（不含瓶）',
      price: 445, priceCny: 36.35, stock: { rfbs: 199, fbs: 0, fbp: 0, fbo: 0 },
      sales30: 1, revenue30: 448, adSpend30: 54, adOrders30: 1, organicOrders30: 0,
      adImpressions30: 1600, adClicks30: 72, organicClicks30: 0, adRevenue30: 448,
      marginRfbs: 12.05, marginFbp: 18.6, marginOgl: 9.8, best: 'FBP',
      profit: {
        rfbs: { total: 31.97, profit: 4.38, margin: 12.05, zone: 'ExtraSmall', cost: 8.4, domestic: 2, comm: 4.36, ad: 3.64, withdraw: 0.44, other: 1.39, ret: 1.34, freight: 10.40 },
        fbp: { total: 29.60, profit: 6.75, margin: 18.6, zone: 'ExtraSmall', cost: 7.56, domestic: 0, comm: 4.00, ad: 3.64, withdraw: 0.44, other: 1.39, ret: 1.34, freight: 11.23 },
        ogl: { total: 32.80, profit: 3.55, margin: 9.8, zone: 'ExtraSmall', cost: 8.4, domestic: 2, comm: 4.36, ad: 3.64, withdraw: 0.44, other: 1.39, ret: 1.34, freight: 11.23 }
      },
      promo: { name: '宠物用品周', actionPrice: 419, floor: 405, risk: false, loss: 0, date: '11-20 ~ 11-27' },
      search: { users7: 210, orders7: 1, gmv7: 445, top: 'поилка для кошек', topUsers: 150, topOrders: 1, topGmv: 445, topPos: 20 }
    }
  ];

  const activities = [
    { id: 'a1', name: '冬季宠物服饰大促', type: '平台大促', start: '11-15', end: '11-25', discount: 20, mine: 3, risk: 2, status: '进行中', note: '活动价低于保本价 2 个商品' },
    { id: 'a2', name: '黑五预热', type: '平台大促', start: '11-20', end: '11-27', discount: 25, mine: 2, risk: 1, status: '进行中', note: '1 个商品接近底价' },
    { id: 'a3', name: '宠物暖冬', type: '类目活动', start: '11-18', end: '11-30', discount: 15, mine: 2, risk: 1, status: '进行中', note: '1 个商品低于保本价' },
    { id: 'a4', name: '新年家居节', type: '平台大促', start: '12-01', end: '12-15', discount: 18, mine: 1, risk: 1, status: '未开始', note: '已自动加入 1 个商品' },
    { id: 'a5', name: '宠物用品周', type: '类目活动', start: '11-20', end: '11-27', discount: 10, mine: 1, risk: 0, status: '进行中', note: '价格安全' }
  ];

  const keywords = [
    { q: 'ботинки для собак мелких пород', zh: '小型犬狗鞋', users: 1240, orders: 4, gmv: 1796, pos: 8, delta: 2, spark: [8, 9, 8, 10, 9, 11, 12] },
    { q: 'ботинки для собак зимние', zh: '冬季狗鞋', users: 860, orders: 3, gmv: 1347, pos: 11, delta: -1, spark: [10, 10, 11, 10, 12, 11, 11] },
    { q: 'обувь для собак на липучке', zh: '魔术贴狗鞋', users: 520, orders: 2, gmv: 898, pos: 14, delta: 3, spark: [16, 15, 15, 14, 14, 13, 14] },
    { q: 'теплые сапожки для щенков', zh: '幼犬保暖靴', users: 410, orders: 1, gmv: 449, pos: 17, delta: 0, spark: [18, 18, 17, 17, 17, 17, 17] },
    { q: 'собачья обувь 4 шт', zh: '狗鞋 4 只装', users: 300, orders: 1, gmv: 449, pos: 21, delta: 5, spark: [26, 25, 24, 23, 22, 21, 21] },
    { q: 'нескользящая подошва для собак', zh: '防滑狗鞋底', users: 220, orders: 1, gmv: 449, pos: 24, delta: -2, spark: [21, 22, 22, 23, 23, 24, 24] },
    { q: 'зимняя обувь для мелких пород', zh: '小型犬冬鞋', users: 180, orders: 0, gmv: 0, pos: 28, delta: 1, spark: [30, 29, 29, 28, 28, 28, 28] },
    { q: 'ботинки для собак коричневые', zh: '棕色狗鞋', users: 150, orders: 0, gmv: 0, pos: 31, delta: 4, spark: [35, 34, 34, 33, 32, 31, 31] }
  ];

  const trend = {
    labels: ['11-08', '11-09', '11-10', '11-11', '11-12', '11-13', '11-14', '11-15', '11-16', '11-17', '11-18', '11-19', '11-20', '11-21'],
    revenue: [3820, 4120, 3980, 4560, 4310, 4780, 5120, 4890, 5300, 5610, 5480, 6020, 6410, 6842],
    adSpend: [520, 560, 540, 610, 590, 640, 700, 680, 720, 760, 740, 810, 860, 920],
    orders: [18, 19, 18, 21, 20, 22, 24, 23, 25, 26, 26, 28, 30, 32],
    adImpressions: [8200, 8600, 8400, 9100, 8900, 9400, 10100, 9800, 10400, 10800, 10600, 11400, 12100, 12800],
    organicOrders: [12, 12, 12, 14, 13, 15, 16, 15, 17, 18, 18, 19, 21, 22]
  };

  const trafficDaily = {
    labels: ['11-15', '11-16', '11-17', '11-18', '11-19', '11-20', '11-21'],
    ad: [1, 2, 1, 2, 1, 1, 1],
    organic: [2, 2, 3, 3, 3, 3, 2],
    impressions: [2100, 2300, 2600, 2700, 2500, 2800, 3400]
  };

  /* 30 天演示序列：供时间区间筛选使用（近 7 / 近 14 / 近 30） */
  const trend30 = {
    labels: ['10-23','10-24','10-25','10-26','10-27','10-28','10-29','10-30','10-31','11-01','11-02','11-03','11-04','11-05','11-06','11-07','11-08','11-09','11-10','11-11','11-12','11-13','11-14','11-15','11-16','11-17','11-18','11-19','11-20','11-21'],
    revenue: [2410,2580,2490,2720,2830,2660,2950,3010,2880,3120,3250,3080,3380,3490,3340,3620,3820,4120,3980,4560,4310,4780,5120,4890,5300,5610,5480,6020,6410,6842],
    adSpend: [330,355,340,370,390,360,405,415,395,430,450,420,470,485,460,500,520,560,540,610,590,640,700,680,720,760,740,810,860,920],
    orders: [11,12,11,13,13,12,14,14,13,15,15,14,16,17,16,17,18,19,18,21,20,22,24,23,25,26,26,28,30,32],
    organicOrders: [8,8,8,9,9,8,10,10,9,11,11,10,12,12,11,12,12,12,12,14,13,15,16,15,17,18,18,19,21,22]
  };

  const traffic30 = {
    labels: ['10-23','10-24','10-25','10-26','10-27','10-28','10-29','10-30','10-31','11-01','11-02','11-03','11-04','11-05','11-06','11-07','11-08','11-09','11-10','11-11','11-12','11-13','11-14','11-15','11-16','11-17','11-18','11-19','11-20','11-21'],
    ad: [0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,0,1,0,1,1],
    organic: [0,1,1,1,0,1,1,0,1,1,1,0,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,0,1],
    impressions: [1900,2050,1980,2200,2150,2080,2300,2250,2180,2400,2350,2280,2500,2450,2380,2600,2550,2480,2700,2650,2580,2800,2750,2680,2900,2850,2780,3000,3100,3400]
  };

  const searchDaily = {
    labels: ['10-23','10-24','10-25','10-26','10-27','10-28','10-29','10-30','10-31','11-01','11-02','11-03','11-04','11-05','11-06','11-07','11-08','11-09','11-10','11-11','11-12','11-13','11-14','11-15','11-16','11-17','11-18','11-19','11-20','11-21'],
    users: [212,228,205,236,219,242,231,255,248,226,260,253,238,268,259,244,272,266,251,280,274,258,286,279,264,292,286,270,298,305]
  };

  const orders = [
    { t: '11-21 18:42', no: '53820194-0012', offer: 'ozon#3345503681_M', name: '狗冬季保暖鞋 · 棕 M', qty: 1, amount: 449, status: '运输中' },
    { t: '11-21 16:08', no: '53820194-0011', offer: 'ozon#4716766248_M_02', name: '狗脚套袜 · 棕豹纹 M', qty: 2, amount: 662, status: '等待打包' },
    { t: '11-21 13:26', no: '53820194-0010', offer: 'ozon#5511568698', name: '圣诞猫窝 · 圣诞树造型', qty: 1, amount: 3109, status: '已送达' },
    { t: '11-21 11:02', no: '53820194-0009', offer: 'ozon#3886224021_темно-серый_03', name: '狗窝 90×45cm', qty: 1, amount: 1041, status: '等待发货' },
    { t: '11-20 21:35', no: '53820194-0008', offer: 'ozon#6108408807_Розовый_01', name: '宠物自动饮水器 · 粉', qty: 1, amount: 445, status: '已送达' }
  ];

  /* 多店铺 + 仓库 + 可编辑成本档案（原型演示用） */
  const oglStock = { p1: 0, p2: 0, p3: 30, p4: 15, p5: 10, p6: 25 };
  const warehouseMap = {
    p1: [['rFBS', '深圳仓', 0, 0], ['FBP', '莫斯科 Partner 仓', 8, 0], ['OGL', '义乌 OGL 仓', 0, 0]],
    p2: [['rFBS', '深圳仓', 0, 0], ['FBP', '莫斯科 Partner 仓', 0, 0], ['OGL', '义乌 OGL 仓', 0, 0]],
    p3: [['rFBS', '深圳仓', 195, 0], ['FBP', '莫斯科 Partner 仓', 20, 0], ['OGL', '义乌 OGL 仓', 30, 0]],
    p4: [['rFBS', '深圳仓', 197, 0], ['FBP', '莫斯科 Partner 仓', 0, 0], ['OGL', '义乌 OGL 仓', 15, 0]],
    p5: [['rFBS', '深圳仓', 20, 0], ['FBP', '莫斯科 Partner 仓', 0, 0], ['OGL', '义乌 OGL 仓', 10, 0]],
    p6: [['rFBS', '深圳仓', 199, 0], ['FBP', '莫斯科 Partner 仓', 0, 0], ['OGL', '义乌 OGL 仓', 25, 0]]
  };
  products.forEach(p => {
    p.stock.ogl = oglStock[p.id] || 0;
    p.warehouses = (warehouseMap[p.id] || []).map(function (w) {
      return { type: w[0], name: w[1], available: w[2], reserved: w[3] };
    });
    p.costSettings = {
      costR: p.profit.rfbs.cost, costF: p.profit.fbp.cost, costO: p.profit.ogl.cost,
      domestic: p.profit.rfbs.domestic, adPct: 10, withdraw: 1.2, other: 3.83, ret: 3.7, targetMargin: 15
    };
    p.floor = p.promo ? p.promo.floor : null;
  });

  const shops = [
    { id: 'shop1', name: '默认店铺', clientId: '5356807', status: '已连接', last: '2 分钟前', perf: true },
    { id: 'shop2', name: '宠物用品店', clientId: '5820146', status: '已连接', last: '8 分钟前', perf: true },
    { id: 'shop3', name: '测试店', clientId: '—', status: '未连接', last: '—', perf: false }
  ];
  const shopMetrics = {
    shop1: { revenue: 60191, orders: 54, ad: 5410, organic: 64.8, low: 3, profit: 1, promo: 3, adShare: 9.0 },
    shop2: { revenue: 38240, orders: 41, ad: 4260, organic: 61.2, low: 1, profit: 2, promo: 1, adShare: 11.1 },
    shop3: { revenue: 0, orders: 0, ad: 0, organic: 0, low: 0, profit: 0, promo: 0, adShare: 0 },
    all: { revenue: 98431, orders: 95, ad: 9670, organic: 63.4, low: 4, profit: 3, promo: 4, adShare: 9.8 }
  };

  /* 老板视角下用于补足「非当前店铺」的预警明细（演示样例；商品明细仍只展示当前店铺） */
  const crossShopWarnings = {
    shop2: {
      stock: [
        { name: '猫抓板 · 瓦楞纸三角款', sku: '6700112233', offer: 'ozon#6600112233', shop: '宠物用品店', type: '低库存', reason: '可售天数 6.2 天 < 14 天', value: 'FBP 可用 5 · 占用 0' }
      ],
      profit: [
        { name: '猫薄荷玩具 · 三件套', sku: '6700223344', offer: 'ozon#6600223344', shop: '宠物用品店', type: '利润预警', reason: '最优利润率 7.8% < 10%', value: 'FBP 利润率 7.8% · 单件利润 ¥2.1' },
        { name: '逗猫棒 · 羽毛替换头', sku: '6700334455', offer: 'ozon#6600334455', shop: '宠物用品店', type: '利润预警', reason: '最优利润率 9.2% < 10%', value: 'rFBS 利润率 9.2% · 单件利润 ¥1.8' }
      ],
      promo: [
        { name: '猫抓板 · 瓦楞纸三角款', sku: '6700112233', offer: 'ozon#6600112233', shop: '宠物用品店', type: '促销风险', reason: '活动价低于成本档案保本价 ₽50', value: '活动价 ₽1,290 / 保本价 ₽1,340' }
      ]
    }
  };

  const prd = {
    dashboard: {
      title: '经营总览', version: 'V1.1a / V2.0', goal: '一屏回答「昨天赚了多少、哪里在漏钱、今天先处理什么」，并作为所有异常的下钻入口。',
      modules: [
        ['经营 KPI', '订单金额、订单量、广告花费、自然订单占比、库存预警、利润预警；每个指标带环比与口径说明。', '所有数字来自本地快照，库存/利润/促销预警卡点击打开 SKU 明细。'],
        ['预警详情', '库存 / 利润 / 促销三类预警弹窗：SKU、店铺、预警类型、判定原因、当前值（库存分类型、最优利润率、活动价 vs 保本价），每行可进商品 360。', '原因与数值同屏；笔数与侧栏/库存页一致。'],
        ['风险待办', '促销风险、库存预警、利润预警、同步失败；按影响金额排序，点击打开预警详情或对应模块。', '点击卡片可下钻到具体 SKU，而不是只跳模块首页。'],
        ['14 天趋势', '订单金额 / 广告花费双线；时间区间 7 / 14 / 30 与商品筛选会真实改变图表与 KPI。', '图例可开关，悬停显示日期、系列与具体数值。'],
        ['商品表现 Top', '按最优利润率 / 库存风险排序，展示前 6 个 SKU；最优利润率取 rFBS / FBP / OGL 最高者。', '点击行进入商品 360；老板视角标注商品明细仅当前店铺。']
      ],
      interactions: ['店铺切换、老板视角、日期预设（T-1 / 近 7 / 近 14 / 近 30）', '点击库存 / 利润 / 促销预警打开 SKU 明细', '趋势图悬停读数、商品筛选、时间区间切换', '右上角 PRD 开关显示批注'],
      data: ['订单金额 = revenue，订单量 = ordered_units；广告来自 Performance API；自然 = 总数 - 广告。', '按莫斯科时区 T-1 结算，页面明确标注数据截至时间。', '预警阈值：利润 < 成本档案目标利润率；库存按断货 / 低库存 / 滞销规则；促销按活动价 < 保本价。'],
      acceptance: ['快照首屏 <1s；无数据时显示骨架屏而不是白屏。', '三类预警卡的 SKU 明细与库存/促销页一致；每行可跳 360。', '所有 KPI 有「?」口径说明；筛选变化后图表与标签同步变化。'],
      pitfalls: ['自然流是差值，不是严格因果；不要写成「广告带来 X 自然单」。', '老板视角只汇总 KPI，商品明细不能混多店。']
    },
    products: {
      title: '商品列表', version: 'V1.1a', goal: '用一张表管理所有 SKU 的利润、库存、活动和数据状态，支持快速筛选与批量处理。',
      modules: [
        ['搜索与筛选', '货号 / SKU / 名称搜索；全部、亏损、低库存、有活动、缺成本五个快捷筛选。', '筛选条件可叠加，URL 可分享。'],
        ['商品表', '商品、售价、三方案利润率、库存、广告占比、活动风险、数据状态。', '点击行进入 360；支持导出当前筛选。'],
        ['批量操作', '加入关注、导出、批量设置库存阈值。', '危险操作二次确认。']
      ],
      interactions: ['输入即搜（300ms 防抖）', '筛选 chips 切换', '表头排序', '行点击进 360'],
      data: ['商品主数据来自 product/info/list、prices、stocks；成本来自本地参数中心。', '缺成本 / 缺库存显示 — 并标注原因。'],
      acceptance: ['300ms 内出搜索结果；组合筛选结果正确。', '无结果时给出「清空筛选 / 去成本中心补录」的下一步。', '导出字段与当前列一致。'],
      pitfalls: ['多语言商品名需要中文/俄文双索引，不能只存一个。']
    },
    product360: {
      title: '商品 360', version: 'V1.2', goal: '单商品一屏看清「赚不赚钱、流量从哪来、库存够不够、有没有活动风险」。',
      modules: [
        ['头部', '图片、名称、SKU/货号、售价、总库存、状态、关注按钮。', '右上角切换日期与店铺。'],
        ['利润卡', 'rFBS / FBP / OGL 三方案利润率与利润额，标记最优方案。', '点击进入利润测算并带入该 SKU。'],
        ['流量卡', '总订单、广告订单、自然订单、广告占比。', '点击进入流量结构。'],
        ['搜索卡', '近 7 天搜索人数、订单、GMV、Top 关键词与排名。', '点击进入搜索可见性。'],
        ['库存卡', 'rFBS / FBP 可用与占用、可售天数。', '点击进入库存中心。'],
        ['促销卡', '当前活动、活动价、保本价、风险。', '点击进入促销守护。']
      ],
      interactions: ['从任意列表 1 次点击进入', '卡片下钻保留商品上下文', '关注 / 导出 / 返回'],
      data: ['聚合各模块接口；首屏先读快照，再后台刷新。', '缺失模块显示「未接入」而不是空卡。'],
      acceptance: ['6 个板块首屏 2s 内完成。', '缺数据有原因说明；跨页跳转不丢商品。', '移动端单列可读。'],
      pitfalls: ['聚合接口多，必须并发控制与超时降级。']
    },
    profit: {
      title: '利润测算', version: 'V1.1a', goal: '同一 SKU 三物流方案并列，30 秒内判断「走哪条线、卖多少钱不亏」。',
      modules: [
        ['方案卡', 'rFBS / FBP / OGL 的总成本、利润、利润率、差额与推荐标签。', '最优方案高亮；低于保本价红色。'],
        ['费用明细', '售价、采购、国内运费、佣金、广告、提现、其他、退货、国外运费。', '每一项可查看计算式。'],
        ['参数抽屉', '汇率、广告占比、提现费率、其他费率、退货率、货代费。', '改动即时重算，保存前确认。'],
        ['活动价模拟', '输入活动价，实时看利润变化与是否低于底价。', '一键把建议价带入。']
      ],
      interactions: ['选择商品 / 搜索', '改参数 200ms 内重算', '模拟活动价', '导出 / 重置'],
      data: ['复用《OZON成本管理表》公式：rFBS / FBP / OGL 自动运费、佣金、广告、提现、其他、退货。', '采购价取近 3 次中位数，支持 SKU 覆盖。'],
      acceptance: ['与成本 Excel 同 SKU 误差 <0.01 元。', '缺采购价 / 尺寸超限明确提示。', '低于保本价 100% 标红。'],
      pitfalls: ['运费档位复杂，参数错误会放大到全店；必须强校验与变更日志。']
    },
    search: {
      title: '搜索可见性', version: 'V1.1b', goal: '把 Ozon 后台 7 天汇总变成「按天、可对比、可追溯」的搜索可见性工作台。',
      modules: [
        ['KPI 区', '搜索人数、搜索次数、曝光、点击、加购、订单、GMV、平均排名。', '默认 T-2，明确显示数据日期。'],
        ['趋势图', '搜索人数 / 订单 / GMV 按天曲线，可切换指标。', '区间起止明确，支持近 7 / 近 30 / 自定义。'],
        ['关键词表', '俄文 + 中文、搜索人数、订单（估）、搜索归因金额、排名、升降、sparkline。', '点击行看历史趋势。'],
        ['历史库', '本地留档天数、缺失日期、导出；接入前历史标注「无法回补」。', '保留策略 180 / 365 / 永久。']
      ],
      interactions: ['商品切换', '日期胶囊', '对比开关（前一日 / 上周同日）', '关键词排序 / 导出'],
      data: ['数据源 /v1/analytics/product-queries/details；日期窗口 [from, to)。', '关键词级订单/排名需 Premium；未开通显示 —；订单估算带 ≈。'],
      acceptance: ['默认最新可用日；区间边界不含当天。', '单日不再只显示 7 天总和；可明确看到「哪 7 天」。', '缺失日期与权限缺失有区分。'],
      pitfalls: ['Ozon 只留 7 天，接入前历史无法补；首次只回填 8 天。']
    },
    traffic: {
      title: '流量结构', version: 'V1.2', goal: '单商品看清广告订单与自然订单，并观察广告曝光与自然订单的时间关系。',
      modules: [
        ['拆分 KPI', '总订单、广告订单、自然订单、广告占比、广告收入、自然收入。', '总 = 广告 + 自然，允许四舍五入。'],
        ['堆叠柱', '按天展示广告 / 自然订单构成。', '点击某天看当日明细。'],
        ['叠加观察', '广告曝光（柱）+ 自然订单（线）双轴；标注「相关不代表因果」。', '支持广告开启前后 7 天对比。'],
        ['商品对比表', '多 SKU 的总/广告/自然/利润率并排。', '可排序、导出。']
      ],
      interactions: ['商品切换', '日期区间', '指标切换', '图例开关'],
      data: ['总订单/收入来自 /v1/analytics/data 商品级；广告来自 Performance API；自然 = 差值。', '广告归因是平台窗口，天然流不是严格因果。'],
      acceptance: ['总 = 广告 + 自然；自然订单不为负。', '叠加图有口径说明；样本不足提示。', '与全店汇总一致。'],
      pitfalls: ['不要把相关性写成因果；小样本时不要给强结论。']
    },
    inventory: {
      title: '库存中心', version: 'V1.1a / V1.2', goal: '不用回 Ozon 后台，按 SKU 查 rFBS / FBP 库存，提前发现断货与滞销。',
      modules: [
        ['库存 KPI', 'SKU 数、rFBS 可用、FBP 可用、低库存、断货。', '按当前店铺与筛选统计。'],
        ['类型筛选', '全部 / rFBS / FBP / FBS / FBO / 低库存。', '多选时显示合计。'],
        ['库存表', '商品、rFBS 可用/占用、FBP 可用/占用、总库存、可售天数、状态。', '库存条可视化；低库存红色。'],
        ['补货建议', '日均销量、可售天数、目标天数、建议补货量。', '建议量可编辑后导出。']
      ],
      interactions: ['货号/SKU 搜索（500ms）', '类型筛选', '排序', '补货建议抽屉', '导出'],
      data: ['/v3/product/info/list stocks[].type；/v1/product/info/stocks-by-warehouse/fbs；FBO 走 /v1/analytics/stocks。', 'rFBS/FBP 分列；FBS/FBO 有则显示；在途标注未接入。'],
      acceptance: ['rFBS/FBP 与后台同 SKU 一致。', '断货/低库存高亮；搜索 500ms 出结果。', '可售天数口径明确。'],
      pitfalls: ['FBP 字段与权限需实测；在途库存另接，不能假装有。']
    },
    promo: {
      title: '促销守护', version: 'V1.1b / V2.0', goal: '平台自动拉活动时，第一时间知道「哪个商品、什么价、亏多少」，并能处理。',
      modules: [
        ['风险摘要', '进行中活动、我的商品、风险商品、预计亏损。', '按亏损金额排序。'],
        ['活动卡', '活动名、类型、起止、折扣、参与商品、风险数。', '点击看活动内商品。'],
        ['底价守护表', 'SKU、活动价、保本价、差额、单件亏损、风险等级。', '低于保本价红色；支持批量退出（V2）。'],
        ['变动日志', '活动新增/退出、价格/折扣变化、告警已读。', '按时间倒序，可跳转商品。']
      ],
      interactions: ['只看风险 toggle', '活动详情抽屉', '退出活动确认弹窗（V1 只读）', '告警已读'],
      data: ['/v1/actions、/v1/actions/products；保本价来自利润模型；min_price 来自 /v5/product/info/prices。', '平台仍可能强制活动，产品做的是发现与处理，不是阻止。'],
      acceptance: ['活动价 < 保本价 100% 命中。', '变动 5 分钟内可见；日志留 90 天。', '写操作二次确认并留痕。'],
      pitfalls: ['不要承诺「不会被拉活动」；写接口有频率限制。']
    },
    data: {
      title: '数据中心', version: 'V1.1a / V1.2', goal: '数据不出本地、打开即用；知道每个模块新不新、能不能恢复。',
      modules: [
        ['同步状态', '价格、关键词、广告、库存、活动五个模块的最后同步、状态、下次。', '失败可重试；显示失败原因。'],
        ['存储与保留', '本地占用、保留天数、快照数量、缓存命中。', '保留策略 180/365/永久。'],
        ['备份与导出', '一键备份、下载、恢复、导出 Excel/CSV。', '恢复前二次确认。'],
        ['模块健康表', '每个模块的数据量、最后更新、缺口天数、口径。', '点击跳到对应模块。']
      ],
      interactions: ['手动同步', '全量重抓', '备份/恢复', '清理缓存', '保留天数切换'],
      data: ['本地 SQLite/JSON；快照层 + 原始层；密钥脱敏。', '断网可读上次快照；首屏不依赖外网。'],
      acceptance: ['能定位「哪个模块没更新」。', '备份可恢复；导出字段完整。', '断网可打开并显示数据截至时间。'],
      pitfalls: ['备份文件含店铺数据，注意存放位置与权限。']
    },
    orders: {
      title: '历史订单', version: 'V1.2', goal: '保留现有订单查询能力，并与商品 360 / 利润联动。',
      modules: [
        ['筛选', '时间、订单号、货号、SKU、商品名、状态。', '默认近 7 天，自动按 30 天切窗。'],
        ['订单表', '时间、订单号、商品、数量、金额、状态、来源。', '点击 SKU 进入 360。'],
        ['汇总', '订单数、件数、金额、明细行。', '导出当前筛选。']
      ],
      interactions: ['查询 / 近 7 / 近 30', '行点击进 360', '导出'],
      data: ['/api/orders；FBS + FBO；金额取买家实付。', '多店铺隔离。'],
      acceptance: ['现有功能不回归；多店铺数据不串。', '导出与页面一致。'],
      pitfalls: ['退款/退货后的利润要另算，订单金额不等于利润。']
    },
    settings: {
      title: '设置', version: 'V1.1a', goal: '管理店铺凭证、告警渠道、主题与口径。',
      modules: [
        ['店铺', '店铺名、Client-Id、Seller/Performance 凭证（脱敏）。', '测试连接；添加/删除。'],
        ['告警', '站内 / 企业微信 / 邮件；促销、库存、广告、同步失败。', '分级与免打扰时段。'],
        ['口径与主题', '中国/莫斯科口径、浅色/深色。', '口径切换影响所有页面。']
      ],
      interactions: ['测试连接', '保存', '切换主题', '告警开关'],
      data: ['凭证只存本地；日志脱敏。', '多店铺独立目录。'],
      acceptance: ['密钥不回显、不导出明文。', '测试连接有明确结果。'],
      pitfalls: ['不要在截图/导出中包含密钥。']
    }
  };


  /* 第二轮意见（2026-11-24）逐条落点，用于 PRD 抽屉追加展示 */
  const prdV2 = {
    dashboard: [
      '库存 / 利润 / 促销三张 KPI 与风险卡改为可点击，打开 SKU 级「预警详情」：类型、判定原因、当前值、跳商品 360。',
      '趋势图增加近 7 / 14 / 30 天与商品筛选；筛选真实改变 KPI 与折线数据，悬停显示日期与数值。',
      '商品表现表改为「最优利润率 + 最优物流」，老板视角显示多店汇总 KPI 并标注商品明细仅当前店铺。'
    ],
    products: [
      '新增「＋ 新产品」：创建 SKU / 货号 / 名称 / 售价 / 重量 / 尺寸，再进入成本档案。',
      '每行增加「成本档案」；缺成本显示「待补成本」，不再按 0 计算利润率。',
      '新增「待补成本」筛选；商品表使用最优利润率与最优物流，不再默认 rFBS。'
    ],
    product360: [
      '顶部增加「成本档案 / 保本价」「仓库明细」入口；成本档案可编辑采购、国内运费、广告占比、提现 / 其他 / 退货费率、目标利润率。',
      '库存卡拆分 rFBS / FBP / OGL，并显示仓库、可售天数、状态判定原因与规则入口。',
      '促销卡明确「保本价来自成本档案」，保存后风险即时重判。'
    ],
    profit: [
      '计算改用商品成本档案，不再写死 Excel 数值；缺成本时给出警告并保留「待补」标记。',
      '增加成本档案 / 保本价入口与目标利润率参数；活动价模拟保留。',
      '保本价公式在成本弹窗与促销页可见。'
    ],
    search: [
      '关键词明细支持「按搜索量 / 按金额」排序与近 7 / 14 / 30 天区间，数字随区间变化。',
      '移除 sparkline 趋势列，只保留「变化」；排名列加 ? 说明（越小越靠前，关键词级需 Premium，未开通 —）。',
      '增加「历史备份 / 导出」：历史快照弹窗 + 当前关键词 CSV + 历史 CSV。'
    ],
    traffic: [
      '增加近 7 / 14 / 30 天与商品筛选，图表与 KPI 标签同步。',
      '堆叠柱与双轴图增加悬停 tooltip（日期 + 系列 + 数值）。',
      '商品对比表改为最优利润率 + 最优物流，不再只列 rFBS。'
    ],
    inventory: [
      '库存表分列 rFBS / FBP / OGL / FBS / FBO，每列带仓库名、可用 / 占用；总可用 = 各仓 available 之和。',
      '每个 SKU 增加「仓库明细」；补货建议按仓库 / 类型拆分。',
      '页面直接展示判断标准：断货 = 总可用 0；低库存 = 可售 < 14 天；滞销 = 近 30 天销量 ≤ 1 且库存 > 50；健康 = 其他；阈值可在弹窗调整。'
    ],
    promo: [
      '保本价来源改为商品成本档案，页面提供公式弹窗与「去设置保本价」入口。',
      '活动价低于保本价的判定使用最新成本 / 目标利润率；保存成本后促销风险即时更新。',
      'V1 仍只读 + 告警，退出 / 改最低价留到 V2。'
    ],
    settings: [
      '升级为多店铺管理：店铺列表、连接状态、添加 / 编辑 / 删除、切换当前店铺。',
      '老板视角开关：总览展示多店汇总 KPI，商品明细仅展示当前店铺。',
      '店铺信息本地保存；密钥不回显、不导出。'
    ]
  };

  prd.pricing = {
    title: '定价计算器',
    version: 'V1.3',
    goal: '把定价从「拍脑袋」变成「按成本、物流、佣金、广告、退货和目标利润率反推」：输入成本和费率，直接得到保本价与建议售价。',
    modules: [
      ['输入区', '商品选择、采购成本、国内运费 + 货代、国外运费、佣金率、广告占比、提现/其他/退货费率、汇率、目标利润率。', '改任一参数即时重算；商品选择自动带入成本档案。'],
      ['结果区', '保本价、建议售价、单件利润、目标利润率、售价折人民币、固定成本与变动费率合计。', '低于保本价红色；费率超过 100% 时明确报错。'],
      ['参考与导出', '参考 Menglar 定价计算器；可把建议售价带入商品 360。', '不依赖外部工具也能算；链接仅作参考。']
    ],
    interactions: ['选择商品自动带入成本档案', '改参数 200ms 内重算', '一键把建议售价带入商品 360', '参考链接新窗口打开'],
    data: ['固定成本 = 采购 + 国内运费 + 国外运费；变动费率 = 佣金 + 广告 + 提现 + 其他 + 退货。', '保本价 = 固定成本 ÷（1 − 变动费率）× 汇率；建议售价再把目标利润率放进分母。'],
    acceptance: ['同参数下与利润测算的保本价 / 利润率一致。', '费率异常时给出明确提示而不是负数。', '换商品后成本自动带出，不要求重新手填。'],
    pitfalls: ['这是 rFBS 基准价；FBP/OGL 的采购与运费不同，三方案对比仍看利润测算。']
  };


  window.DATA = { products, activities, keywords, trend, trend30, trafficDaily, traffic30, searchDaily, orders, prd, prdV2, shops, shopMetrics, crossShopWarnings };

  /* 本地系统：服务端注入的 bootstrap 覆盖默认演示数据 */
  if (window.__BOOTSTRAP__) {
    const b = window.__BOOTSTRAP__;
    ['products', 'activities', 'orders', 'keywords', 'shops'].forEach(function (k) {
      if (Array.isArray(b[k]) && b[k].length) {
        window.DATA[k].length = 0;
        b[k].forEach(function (x) { window.DATA[k].push(x); });
      }
    });
    if (b.shopMetrics) Object.assign(window.DATA.shopMetrics, b.shopMetrics);
    if (b.meta) window.DATA.meta = b.meta;
  }

})();
