export const BRAND = {
  name: 'SHIFT.',
  wordmark: 'shift.',
  studio: 'Kinetik Lab',
  currency: '$',
  freeShippingThreshold: 75,
  shippingFee: 6
};

export const FORMATS = [
  {
    id: 'loose',
    label: 'Loose Blend',
    sub: 'Scoop fresh at home',
    drawerSub: '30 scoops · Mix at home'
  },
  {
    id: 'sticks',
    label: 'Travel Sticks',
    sub: 'Ready on the go',
    drawerSub: '15 single-serve sachets'
  }
];

export const BLEND_ORDER = ['clarity', 'spark', 'drift', 'flow'];

export const BLENDS = {
  clarity: {
    id: 'clarity',
    short: 'Clarity',
    name: 'Clarity Shift',
    titleCaps: 'CLARITY SHIFT',
    price: 34,
    weight: '300 g',
    dotColor: '#3b66ff',
    pouchColor: '#1B42D8',
    pouchDark: '#102A9A',
    silkColors: ['#315DF2', '#7395FF', '#1E4BE6'],
    theme: {
      '--brand': '#1E4BE6',
      '--brand-text': '#1E4BE6',
      '--brand-solid': '#1E4BE6',
      '--on-brand': '#F5F1E8',
      '--wash': '#1A3FD0',
      '--sw1': '#3b66ff',
      '--sw2': '#2049d8',
      '--st0': '#FDF6F1',
      '--st1': '#FAEFE9',
      '--st2': '#F3E6DF',
      '--sp0': '#FFFFFF',
      '--sp1': '#F8EFE9',
      '--sp2': '#EFE1D7',
      '--warm0': '#FBEBDB',
      '--warm1': '#F3DCC6',
      '--warm2': '#E9C9AD',
      '--note1': '#3A1E10',
      '--note2': '#B5631A'
    },
    heroLines: ['A sharp mind', 'starts here'],
    heroLede: 'Botanical nootropic blend from Japan, with notes of wild blueberry and amber honey.',
    cta: 'Discover Clarity Shift',
    tagline: 'Less fog. More clarity.',
    forLine: 'For deep focus.',
    ch2Title: ['One ritual.', 'Pure extracts.', 'Nothing extra'],
    ch2Line: 'Botanical blend crafted in Kochi, cold-milled for a clean, steady lift.',
    specs: [
      { k: 'SOURCE', v: 'KOCHI, JP' },
      { k: 'BLEND', v: 'NOOTROPIC' },
      { k: 'GRADE', v: 'BOTANICAL' },
      { k: 'WEIGHT', v: '300 G' }
    ],
    brk0: {
      small: 'FLAVOUR NOTES',
      title: 'FROM THE PLANT.\nNOTHING ADDED.',
      place: 'top',
      theme: 'light',
      img: './images/clarity-notes.jpg'
    },
    notes: [
      {
        key: 'blueberry',
        label: 'Wild blueberry',
        grad: ['#68499E', '#25153D'],
        color: '#2E1E4A',
        shape: 'berry'
      },
      {
        key: 'honey',
        label: 'Amber honey',
        grad: ['#F2B653', '#B5631A'],
        color: '#B5631A',
        shape: 'cube'
      }
    ],
    ch3Parts: ['Wild blueberry', '& amber honey'],
    ch3Line: 'Notes that come from real botanicals. Zero synthetic flavours.',
    brk1: {
      small: 'CLARITY SHIFT',
      title: 'QUIET ENERGY\nFOR CLEAR\nMORNINGS',
      place: 'left',
      theme: 'dark',
      img: './images/clarity-campaign.jpg'
    },
    ch5Facts:
      'Botanical nootropic blend from Japan. Cold-milled, with notes of wild blueberry and amber honey.',
    drawerDesc:
      'A cold-milled nootropic blend with Lion’s Mane, L-theanine, wild blueberry and amber honey. Clean and steady, made for your first quiet hours.',
    howToMix:
      'Stir one level scoop (10 g) into 300 ml cold water over ice, shake for ten seconds, and sip slowly.',
    cardSpecs: {
      source: 'Kochi, Japan',
      blend: 'Nootropic',
      notes: 'Wild blueberry, amber honey'
    },
    pouchMeta: {
      category: 'BOTANICAL\nBLEND',
      weight: '300 G',
      titleTop: 'CLARITY',
      titleBottom: 'SHIFT',
      taglineTop: 'LESS FOG.',
      taglineBottom: 'MORE CLARITY.',
      col1K: 'SOURCE',
      col1V: 'KOCHI, JP',
      col2K: 'BLEND',
      col2V: 'NOOTROPIC',
      col3K: 'NOTES',
      col3V: 'WILD BLUEBERRY\n& AMBER HONEY',
      sideText: 'BOTANICAL BLEND · KOCHI, JP · 300 G'
    },
    hotspots: [
      {
        id: 'switch',
        label: 'The switch',
        kicker: 'SIGNATURE DETAIL',
        title: 'The switch',
        body: 'Every SHIFT. blend wears one. This one is set to Clarity.',
        anchor: [0.02, 0.22, 0.25],
        camOffset: [0, 0.15, 2.35],
        side: 'front'
      },
      {
        id: 'zipper',
        label: 'Airtight seal',
        kicker: 'FRESHNESS LOCK',
        title: 'Airtight seal',
        body: 'Press to close. It keeps cold-milled botanicals dry and potent after opening.',
        anchor: [0.16, 0.94, 0.1],
        camOffset: [0.2, 0.85, 2.3],
        side: 'front'
      },
      {
        id: 'batch',
        label: 'Small-batch milled',
        kicker: 'HARVEST TRACEABILITY',
        title: 'Small-batch milled',
        body: 'Every pouch carries its milling date. Best enjoyed within ninety days of opening.',
        anchor: [0.0, -0.15, -0.25],
        camOffset: [0, -0.1, -2.4],
        side: 'back'
      }
    ]
  },

  spark: {
    id: 'spark',
    short: 'Spark',
    name: 'Spark Shift',
    titleCaps: 'SPARK SHIFT',
    price: 34,
    weight: '300 g',
    dotColor: '#ff7a45',
    pouchColor: '#E55628',
    pouchDark: '#A83210',
    silkColors: ['#F26D3D', '#FFA47B', '#E8501C'],
    theme: {
      '--brand': '#E8501C',
      '--brand-text': '#B93C0C',
      '--brand-solid': '#E8501C',
      '--on-brand': '#F5F1E8',
      '--wash': '#EC5A1E',
      '--sw1': '#FF7A45',
      '--sw2': '#E24A17',
      '--st0': '#FDF7F2',
      '--st1': '#FAEFE8',
      '--st2': '#F2E5DB',
      '--sp0': '#FFFFFF',
      '--sp1': '#F8F0EA',
      '--sp2': '#EFE3D9',
      '--warm0': '#F8F4EC',
      '--warm1': '#EFE8DC',
      '--warm2': '#E3D9C9',
      '--note1': '#5E3A1E',
      '--note2': '#E0781A'
    },
    heroLines: ['Rise up.', 'Move fast'],
    heroLede: 'Electrolyte citrus blend from Sicily, with notes of blood orange and wild ginger.',
    cta: 'Discover Spark Shift',
    tagline: 'Less drag. More drive.',
    forLine: 'For early starts.',
    ch2Title: ['Pure minerals.', 'Real citrus.', 'Zero crash'],
    ch2Line: 'Electrolyte hydration from Sicilian blood orange and sea trace minerals for instant momentum.',
    specs: [
      { k: 'SOURCE', v: 'SICILY, IT' },
      { k: 'BLEND', v: 'ELECTROLYTE' },
      { k: 'GRADE', v: 'ORGANIC' },
      { k: 'WEIGHT', v: '300 G' }
    ],
    brk0: {
      small: 'FLAVOUR NOTES',
      title: 'BOLD BY NATURE.\nNOTHING ADDED.',
      place: 'top',
      theme: 'light',
      img: './images/spark-notes.jpg'
    },
    notes: [
      {
        key: 'orange',
        label: 'Blood orange',
        grad: ['#F26A3C', '#9E260D'],
        color: '#B53814',
        shape: 'disc'
      },
      {
        key: 'ginger',
        label: 'Wild ginger',
        grad: ['#FFC766', '#D4821A'],
        color: '#D4821A',
        shape: 'cube'
      }
    ],
    ch3Parts: ['Blood orange', '& wild ginger'],
    ch3Line: 'Bright zest and warm spice straight from whole dried fruit and root.',
    brk1: {
      small: 'SPARK SHIFT',
      title: 'BOLD HYDRATION\nFOR BIG\nDAYS',
      place: 'right',
      theme: 'dark',
      img: './images/spark-campaign.jpg'
    },
    ch5Facts:
      'Electrolyte citrus blend from Sicily. Organic minerals, with notes of blood orange and wild ginger.',
    drawerDesc:
      'A crisp electrolyte blend with Sicilian blood orange, organic ginger root and sea trace minerals. Built for early sessions and fast starts.',
    howToMix:
      'Shake one level scoop (10 g) into 400 ml chilled water over ice before training or right after waking.',
    cardSpecs: {
      source: 'Sicily, Italy',
      blend: 'Electrolyte',
      notes: 'Blood orange, wild ginger'
    },
    pouchMeta: {
      category: 'ELECTROLYTE\nBLEND',
      weight: '300 G',
      titleTop: 'SPARK',
      titleBottom: 'SHIFT',
      taglineTop: 'LESS DRAG.',
      taglineBottom: 'MORE DRIVE.',
      col1K: 'SOURCE',
      col1V: 'SICILY, IT',
      col2K: 'BLEND',
      col2V: 'ELECTROLYTE',
      col3K: 'NOTES',
      col3V: 'BLOOD ORANGE\n& WILD GINGER',
      sideText: 'ELECTROLYTE BLEND · SICILY, IT · 300 G'
    },
    hotspots: [
      {
        id: 'switch',
        label: 'The switch',
        kicker: 'SIGNATURE DETAIL',
        title: 'The switch',
        body: 'Every SHIFT. blend wears one. This one is set to Spark.',
        anchor: [0.02, 0.22, 0.25],
        camOffset: [0, 0.15, 2.35],
        side: 'front'
      },
      {
        id: 'zipper',
        label: 'Airtight seal',
        kicker: 'FRESHNESS LOCK',
        title: 'Airtight seal',
        body: 'Press to close. Locks out humidity so mineral electrolytes stay free-flowing.',
        anchor: [0.16, 0.94, 0.1],
        camOffset: [0.2, 0.85, 2.3],
        side: 'front'
      },
      {
        id: 'batch',
        label: 'Small-batch milled',
        kicker: 'HARVEST TRACEABILITY',
        title: 'Small-batch milled',
        body: 'Every pouch carries its harvest batch date. Best enjoyed within ninety days of opening.',
        anchor: [0.0, -0.15, -0.25],
        camOffset: [0, -0.1, -2.4],
        side: 'back'
      }
    ]
  },

  drift: {
    id: 'drift',
    short: 'Drift',
    name: 'Drift Shift',
    titleCaps: 'DRIFT SHIFT',
    price: 36,
    weight: '300 g',
    dotColor: '#b98d79',
    pouchColor: '#563628',
    pouchDark: '#361F16',
    silkColors: ['#7A5240', '#A88472', '#513326'],
    theme: {
      '--brand': '#513326',
      '--brand-text': '#513326',
      '--brand-solid': '#513326',
      '--on-brand': '#F5F1E8',
      '--wash': '#4C2F23',
      '--sw1': '#7A5240',
      '--sw2': '#513326',
      '--st0': '#FCF8F1',
      '--st1': '#F7F1E7',
      '--st2': '#EEE6D9',
      '--sp0': '#FFFEFB',
      '--sp1': '#F8F2E9',
      '--sp2': '#ECE3D7',
      '--warm0': '#FAF5EC',
      '--warm1': '#F2EADC',
      '--warm2': '#E6DBC8',
      '--note1': '#B08A2A',
      '--note2': '#8A5536'
    },
    heroLines: ['Slow down.', 'Stay a while'],
    heroLede: 'Zero-caffeine adaptogen blend from Oaxaca, with notes of vanilla bean and raw cacao.',
    cta: 'Discover Drift Shift',
    tagline: 'Less rush. More calm.',
    forLine: 'For evenings. Zero caffeine.',
    ch2Title: ['Calm roots.', 'Warm cacao.', 'Zero caffeine'],
    ch2Line: 'Evening adaptogen ritual with magnesium, reishi and heirloom cacao for quiet recovery.',
    specs: [
      { k: 'SOURCE', v: 'OAXACA, MX' },
      { k: 'BLEND', v: 'ADAPTOGEN' },
      { k: 'GRADE', v: 'CEREMONIAL' },
      { k: 'WEIGHT', v: '300 G' }
    ],
    brk0: {
      small: 'FLAVOUR NOTES',
      title: 'SOFT BY NATURE.\nNOTHING ADDED.',
      place: 'top',
      theme: 'light',
      img: './images/drift-notes.jpg'
    },
    notes: [
      {
        key: 'vanilla',
        label: 'Vanilla bean',
        grad: ['#FFF0C2', '#D9B664'],
        color: '#B08A2A',
        shape: 'pod'
      },
      {
        key: 'cacao',
        label: 'Raw cacao',
        grad: ['#B88668', '#543222'],
        color: '#6E422C',
        shape: 'bar'
      }
    ],
    ch3Parts: ['Vanilla bean', '& raw cacao'],
    ch3Line: 'Velvety, naturally mellow notes from whole heirloom pods. Zero caffeine.',
    brk1: {
      small: 'DRIFT SHIFT',
      title: 'SLOW RITUALS\nFOR LONG\nEVENINGS',
      place: 'top',
      theme: 'dark',
      img: './images/drift-campaign.jpg'
    },
    ch5Facts:
      'Zero-caffeine adaptogen blend from Oaxaca. Ceremonial grade, with notes of vanilla bean and raw cacao.',
    drawerDesc:
      'A soothing magnesium and reishi evening elixir crafted with Oaxaca heirloom cacao and whole Madagascar vanilla bean. Zero caffeine, deep calm.',
    howToMix:
      'Whisk one level scoop (10 g) into 250 ml warm oat milk or water an hour before sleep.',
    cardSpecs: {
      source: 'Oaxaca, Mexico',
      blend: 'Adaptogen',
      notes: 'Vanilla bean, raw cacao'
    },
    pouchMeta: {
      category: 'EVENING\nADAPTOGEN',
      weight: '300 G',
      titleTop: 'DRIFT',
      titleBottom: 'SHIFT',
      taglineTop: 'LESS RUSH.',
      taglineBottom: 'MORE CALM.',
      col1K: 'SOURCE',
      col1V: 'OAXACA, MX',
      col2K: 'BLEND',
      col2V: 'ADAPTOGEN',
      col3K: 'NOTES',
      col3V: 'VANILLA BEAN\n& RAW CACAO',
      sideText: 'EVENING ADAPTOGEN · OAXACA, MX · 300 G'
    },
    hotspots: [
      {
        id: 'switch',
        label: 'The switch',
        kicker: 'SIGNATURE DETAIL',
        title: 'The switch',
        body: 'Every SHIFT. blend wears one. This one is set to Drift.',
        anchor: [0.02, 0.22, 0.25],
        camOffset: [0, 0.15, 2.35],
        side: 'front'
      },
      {
        id: 'zipper',
        label: 'Airtight seal',
        kicker: 'FRESHNESS LOCK',
        title: 'Airtight seal',
        body: 'Press to close. Protects delicate vanilla aromatics and raw cacao after opening.',
        anchor: [0.16, 0.94, 0.1],
        camOffset: [0.2, 0.85, 2.3],
        side: 'front'
      },
      {
        id: 'batch',
        label: 'Small-batch milled',
        kicker: 'HARVEST TRACEABILITY',
        title: 'Small-batch milled',
        body: 'Every pouch carries its harvest batch date. Best enjoyed within ninety days of opening.',
        anchor: [0.0, -0.15, -0.25],
        camOffset: [0, -0.1, -2.4],
        side: 'back'
      }
    ]
  },

  flow: {
    id: 'flow',
    short: 'Flow',
    name: 'Flow Shift',
    titleCaps: 'FLOW SHIFT',
    price: 38,
    weight: '300 g',
    dotColor: '#61d1a6',
    pouchColor: '#137A54',
    pouchDark: '#094D34',
    silkColors: ['#2E9C72', '#70C7A5', '#0A6E4A'],
    theme: {
      '--brand': '#0A6E4A',
      '--brand-text': '#0A6E4A',
      '--brand-solid': '#0A6E4A',
      '--on-brand': '#F5F1E8',
      '--wash': '#0A6A47',
      '--sw1': '#2E9C72',
      '--sw2': '#0A6E4A',
      '--st0': '#FBFAF4',
      '--st1': '#F5F4EB',
      '--st2': '#EBEADF',
      '--sp0': '#FFFFFD',
      '--sp1': '#F6F5EE',
      '--sp2': '#E8E7DD',
      '--warm0': '#F8F8F2',
      '--warm1': '#EFF0E8',
      '--warm2': '#E3E5DA',
      '--note1': '#0A6E4A',
      '--note2': '#C69200'
    },
    heroLines: ['Fresh ideas', 'spark here'],
    heroLede: 'First-harvest botanical blend from Uji, with notes of Uji matcha and yuzu lime.',
    cta: 'Discover Flow Shift',
    tagline: 'Less routine. More flow.',
    forLine: 'For new ideas.',
    ch2Title: ['Shade-grown.', 'Stone-milled.', 'Bright finish'],
    ch2Line: 'First-harvest Uji tencha paired with bright Kochi yuzu for sustained creative clarity.',
    specs: [
      { k: 'SOURCE', v: 'UJI, JAPAN' },
      { k: 'BLEND', v: 'BOTANICAL' },
      { k: 'GRADE', v: '1ST HARVEST' },
      { k: 'WEIGHT', v: '300 G' }
    ],
    brk0: {
      small: 'FLAVOUR NOTES',
      title: 'FRESH BY NATURE.\nNOTHING ADDED.',
      place: 'low',
      theme: 'dark',
      img: './images/flow-notes.jpg'
    },
    notes: [
      {
        key: 'matcha',
        label: 'Uji matcha',
        grad: ['#4EC28E', '#0A6E4A'],
        color: '#0A6E4A',
        shape: 'cube'
      },
      {
        key: 'yuzu',
        label: 'Yuzu lime',
        grad: ['#FFE36A', '#C69200'],
        color: '#C69200',
        shape: 'disc'
      }
    ],
    ch3Parts: ['Uji matcha', '& yuzu lime'],
    ch3Line: 'Crisp umami and bright citrus directly from whole shade-grown leaf and peel.',
    brk1: {
      small: 'FLOW SHIFT',
      title: 'BRIGHT BLENDS\nFOR NEW\nIDEAS',
      place: 'right',
      theme: 'dark',
      img: './images/flow-campaign.jpg'
    },
    ch5Facts:
      'First-harvest botanical blend from Uji. Stone-milled, with notes of Uji matcha and yuzu lime.',
    drawerDesc:
      'Shade-grown first-harvest Uji matcha balanced with bright Kochi yuzu peel and crisp botanicals. Smooth creative energy with zero jitters.',
    howToMix:
      'Whisk one level scoop (10 g) into 250 ml chilled sparkling or still water over ice.',
    cardSpecs: {
      source: 'Uji, Japan',
      blend: 'Botanical',
      notes: 'Uji matcha, yuzu lime'
    },
    pouchMeta: {
      category: 'BOTANICAL\nBLEND',
      weight: '300 G',
      titleTop: 'FLOW',
      titleBottom: 'SHIFT',
      taglineTop: 'LESS ROUTINE.',
      taglineBottom: 'MORE FLOW.',
      col1K: 'SOURCE',
      col1V: 'UJI, JAPAN',
      col2K: 'BLEND',
      col2V: 'BOTANICAL',
      col3K: 'NOTES',
      col3V: 'UJI MATCHA\n& YUZU LIME',
      sideText: 'BOTANICAL BLEND · UJI, JAPAN · 300 G'
    },
    hotspots: [
      {
        id: 'switch',
        label: 'The switch',
        kicker: 'SIGNATURE DETAIL',
        title: 'The switch',
        body: 'Every SHIFT. blend wears one. This one is set to Flow.',
        anchor: [0.02, 0.22, 0.25],
        camOffset: [0, 0.15, 2.35],
        side: 'front'
      },
      {
        id: 'zipper',
        label: 'Airtight seal',
        kicker: 'FRESHNESS LOCK',
        title: 'Airtight seal',
        body: 'Press to close. Blocks light and air so first-harvest matcha stays vivid green.',
        anchor: [0.16, 0.94, 0.1],
        camOffset: [0.2, 0.85, 2.3],
        side: 'front'
      },
      {
        id: 'batch',
        label: 'Small-batch milled',
        kicker: 'HARVEST TRACEABILITY',
        title: 'Small-batch milled',
        body: 'Every pouch carries its stone-mill date. Best enjoyed within ninety days of opening.',
        anchor: [0.0, -0.15, -0.25],
        camOffset: [0, -0.1, -2.4],
        side: 'back'
      }
    ]
  }
};
