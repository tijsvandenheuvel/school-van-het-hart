(async () => {
  const defaultVersion = document.getElementById('versionTrigger').textContent.trim();
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const versioned = path => path + '?v=' + defaultVersion.slice(1);
  const fetchContent = (path, options) => fetch(versioned(path), options);
  const changelogPath = './docs/changelog.md';
  const visionTextPath = './docs/visietekst.md';
  const wikiIndexPath = './wiki/meta/curated-index.md';
  const wikiPublicDataPath = './wiki/generated/public-wiki-items.json';
  const sourceCatalogPath = './wiki/meta/source-catalog.json';
  const libraryCatalogPath = './assets/library/library-catalog.json';
  const ignoredTermsPath = './wiki/meta/ignored-terms.md';
  const sourcePageWikilinkPrefix = '[[source-page:';
  const collator = new Intl.Collator('nl', { sensitivity: 'base' });
  const INDEX_SECTION_ORDER = ['letter', 'word', 'text'];
  const INDEX_SECTION_LABELS = {
    letter: 'Letters',
    word: 'Woorden',
    text: 'Teksten'
  };
  const INDEX_ENTRY_LABELS = {
    letter: 'Letter',
    word: 'Woord',
    text: 'Tekst'
  };
  const ENTRY_KIND_LABELS = {
    canonical: 'Wiki-item',
    term: 'Woordenboekingang',
    'source-term': 'Bronlemma',
    'source-concept': 'Bronbegrip',
    letter: 'Letter',
    passage: 'Bronpassage',
    source: 'Brontekst'
  };
  const SOURCE_TERM_STOPWORDS = new Set([
    'aan', 'aarde', 'achter', 'alle', 'alleen', 'allerlei', 'als', 'alsof', 'altijd',
    'andere', 'beetje', 'belangrijk', 'bepaalde', 'beter', 'bij', 'binnen', 'bron',
    'bronnen', 'bronpassage', 'bronpassages', 'brontekst', 'bronteksten', 'bruikbaar',
    'buiten', 'but', 'daar', 'daarom', 'daarvoor', 'dan', 'dat', 'de', 'dezelfde', 'den',
    'der', 'des', 'deze', 'die', 'dit', 'doen', 'door', 'duurt', 'dus', 'een', 'eens',
    'eigen', 'eigenlijk', 'eerste', 'elk', 'en', 'enough', 'er', 'eraan', 'ervaring',
    'everybody', 'everyone', 'everyones', 'family', 'financieel', 'for', 'gaan', 'geen',
    'geld', 'genoeg', 'gewoon', 'great', 'groep', 'groot', 'grote', 'haar', 'hart',
    'hebben', 'heeft', 'heel', 'hele', 'hem', 'het', 'hier', 'hierbij', 'hieruit', 'hoe',
    'home', 'hun', 'ieder', 'iedere', 'iedereen', 'iemand', 'iets', 'immers', 'in',
    'intern', 'is', 'kan', 'ken', 'kleine', 'komen', 'kunnen', 'krijgt', 'lang', 'leren',
    'light', 'living', 'mag', 'maken', 'maar', 'meer', 'mekaar', 'men', 'met', 'mij',
    'mijn', 'moet', 'naar', 'need', 'nemen', 'niemand', 'nieuwe', 'niet', 'nodig', 'nog',
    'not', 'nu', 'of', 'om', 'ons', 'onze', 'ook', 'ontvangt', 'op', 'open', 'over',
    'pagina', 'passage', 'people', 'plek', 'praktijk', 'project', 'ruimte', 'safe',
    'samen', 'school', 'sectie', 'soort', 'space', 'spirit', 'staat', 'stek', 'teksten',
    'term', 'termen', 'tenzij', 'the', 'there', 'toch', 'tot', 'tussen', 'uit', 'van',
    'veel', 'verder', 'voor', 'waar', 'waarin', 'ware', 'waarom', 'was', 'wat', 'we',
    'weer', 'wel', 'welke', 'wereld', 'werd', 'weten', 'worden', 'wordt', 'woorden',
    'zal', 'ze', 'zelf', 'zien', 'zich', 'zijn', 'zij', 'zo', 'zoals', 'zodat'
  ]);
  const SOURCE_CONCEPT_DEFINITIONS = [
    {
      title: 'Ambacht',
      summary: 'Een stiel die je leert door hem te beoefenen.',
      variants: ['ambacht', 'ambachten', 'stiel', 'stielen'],
      links: ['Ambachtelijk', 'Spel & creativiteit', 'Gedachtelijk'],
      paragraphs: [
        'Stel je een werkplaats voor waar iemand je toont hoe je een wiel recht zet. Je kijkt, probeert en voelt aan de spanning van de spaken wat er verandert.',
        'Zo kan je op de School aan en van mekaar een ambacht leren.'
      ],
      notes: 'SvHH visietekst'
    },
    {
      title: 'Ambachtelijk',
      summary: 'Met aandacht en vaardigheid iets maken.',
      variants: ['ambachtelijk', 'ambachtelijke'],
      links: ['Ambacht', 'Gedachtelijk', 'Spel & creativiteit'],
      paragraphs: [
        'Ambachtelijk en gedachtelijk rijmen. In allebei kan je ACHT lezen. Ook bereiden en verbreiden vormen een paar. Wat je met zorg bereidt, kan je verder verbreiden.'
      ],
      notes: 'De woorden staan samen in de regel over het ambachtelijk gedachtelijk bereiden en verbreiden.\n\n- Excalibur, p. 105\n- Het boek der geruststelling, p. 27'
    },
    {
      title: 'Gedachte',
      summary: 'Wat in je opkomt voor je het uitspreekt.',
      variants: ['gedachte', 'gedachten', 'gedachtenbeeld', 'welkomsgedachte'],
      links: ['Gedachtelijk', 'Taalbewustzijn', 'Ambachtelijk'],
      paragraphs: [
        'We vertellen verhalen aan onszelf en aan mekaar. Soms is een gedachte al een heel verhaal over wat iemand anders bedoelde.',
        'Wat gebeurt er als je die gedachte als vraag aan de ander voorlegt?'
      ],
      notes: 'SvHH visietekst'
    },
    {
      title: 'Gedachtelijk',
      summary: 'Wat je in gedachten al vormgeeft.',
      variants: ['gedachtelijk', 'gedachtelijke'],
      links: ['Gedachte', 'Ambachtelijk', 'Taalbewustzijn'],
      paragraphs: [
        'Stel je een tafel voor terwijl het hout nog op de werkbank ligt. In gedachten kan je er al rond zitten. Met je handen geef je dat beeld vorm. Zo komen gedachtelijk en ambachtelijk bij mekaar.'
      ],
      notes: 'De woorden staan samen in de regel over het ambachtelijk gedachtelijk bereiden en verbreiden.\n\n- Excalibur, p. 105\n- Het boek der geruststelling, p. 27'
    }
  ];
  const ORBIT_GEOMETRY = {
    visibleTokenCount: 12,
    ringStartAngle: 30,
    ringStepAngle: 30,
    flowerViewBoxSize: 1000,
    flowerCircleRadius: 142,
    flowerOuterRingRadiusRatio: 0.44162,
    flowerPatternRotationDegrees: 30,
    flowerGridRadius: 4
  };

  function slugify(value) {
    return value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/&/g, ' en ')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');
  }

  function normalizeTerm(value) {
    return value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/&/g, ' en ')
      .replace(/[’']/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  function formatLemmaTitle(value) {
    const cleaned = String(value || '').replace(/\s+/g, ' ').trim();
    if (!cleaned) return '';
    const lower = cleaned.toLowerCase();
    return `${lower.charAt(0).toUpperCase()}${lower.slice(1)}`;
  }

  function buildTermVariantKeys(normalized) {
    const cleaned = normalizeTerm(normalized);
    if (!cleaned) return [];

    const variants = new Set([cleaned]);
    const parts = cleaned.split(' ');
    const last = parts[parts.length - 1];

    function addLastVariant(nextLast) {
      if (!nextLast || nextLast === last) return;
      variants.add([...parts.slice(0, -1), nextLast].join(' '));
    }

    if (last.length > 4 && last.endsWith('s') && !last.endsWith('ss')) {
      addLastVariant(last.slice(0, -1));
    }
    if (last.length > 5 && last.endsWith('en')) {
      addLastVariant(last.slice(0, -2));
    }
    if (last.length > 5 && last.endsWith('ies')) {
      addLastVariant(`${last.slice(0, -3)}ie`);
    }
    if (last.length > 3 && !last.endsWith('s')) {
      addLastVariant(`${last}s`);
    }
    if (last.length > 3 && !last.endsWith('en')) {
      addLastVariant(`${last}en`);
    }

    return [...variants];
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // De cirkels worden rechtstreeks uit hun redactionele bron gelezen.
  const [response, versions] = await Promise.all([
    fetchContent('./docs/concepts.md', { cache: 'no-store' }),
    fetchContent('./docs/leesversies.json').then(r=>r.json())
  ]);
  if (!response.ok) throw new Error('Cirkelteksten ontbreken');
  const concepts = (await response.text()).replace(/\r/g, '').split(/^### \d+\. /m).slice(1).map((part, i) => {
    const [intro, ...parts] = part.trim().split(/^#### /m);
    const [title, , short] = intro.trim().split(/\n\n+/);
    const item = { title, short, group: i < 6 ? 'wat' : 'hoe', sections: [], note: '' };
    for (const section of parts) {
      const [heading, ...paragraphs] = section.trim().split(/\n\n+/);
      if (heading === 'Duiding') item.note = paragraphs.join('\n\n');
      else item.sections.push({ title: heading, paragraphs });
    }
    return item;
  });
  if (concepts.length !== 12) throw new Error('Er zijn twaalf cirkels nodig');

  const orbit = document.getElementById('orbit');
  const orbitMeasure = document.getElementById('orbitMeasure');
  const flowerOfLife = document.getElementById('flowerOfLife');
  const composition = document.querySelector('.composition');
  const page = document.querySelector('.page');
  const versionTrigger = document.getElementById('versionTrigger');
  const homeTrigger = document.getElementById('homeTrigger');
  const alphabetTrigger = document.getElementById('alphabetTrigger');
  const wikiTrigger = document.getElementById('wikiTrigger');
  const libraryTrigger = document.getElementById('libraryTrigger');
  const frameToggle = document.getElementById('frameToggle');
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modal-title');
  const modalGroup = document.getElementById('modal-group');
  const modalShort = document.getElementById('modal-short');
  const modalBody = document.getElementById('modal-body');
  const closeBtn = document.getElementById('closeBtn');
  const changelogModal = document.getElementById('changelogModal');
  const changelogBody = document.getElementById('changelog-body');
  const changelogCount = document.getElementById('changelogCount');
  const closeChangelogBtn = document.getElementById('closeChangelogBtn');
  const visionModal = document.getElementById('visionModal');
  const visionBody = document.getElementById('vision-body');
  const closeVisionBtn = document.getElementById('closeVisionBtn');
  const wikiModal = document.getElementById('wikiModal');
  const wikiShell = wikiModal?.querySelector('.wiki-shell');
  const wikiContent = document.getElementById('wikiContent');
  const wikiDirectoryPane = document.getElementById('wikiDirectoryPane');
  const wikiBackBtn = document.getElementById('wikiBackBtn');
  const wikiForwardBtn = document.getElementById('wikiForwardBtn');
  const wikiDirectoryToggleBtn = document.getElementById('wikiDirectoryToggleBtn');
  const wikiSearchInput = document.getElementById('wikiSearchInput');
  const wikiStatus = document.getElementById('wikiStatus');
  const wikiIndexView = document.getElementById('wikiIndexView');
  const wikiItemView = document.getElementById('wikiItemView');
  const wikiCloseBtn = document.getElementById('wikiCloseBtn');
  const alphabetModal = document.getElementById('alphabetModal');
  const alphabetTitle = document.getElementById('alphabetTitle');
  const alphabetBackBtn = document.getElementById('alphabetBackBtn');
  const alphabetForwardBtn = document.getElementById('alphabetForwardBtn');
  const alphabetDirectoryToggleBtn = document.getElementById('alphabetDirectoryToggleBtn');
  const alphabetSearchInput = document.getElementById('alphabetSearchInput');
  const alphabetStatus = document.getElementById('alphabetStatus');
  const alphabetCircle = document.getElementById('alphabetCircle');
  const alphabetContent = document.getElementById('alphabetContent');
  const alphabetReader = document.getElementById('alphabetReader');
  const alphabetCloseBtn = document.getElementById('alphabetCloseBtn');
  const libraryModal = document.getElementById('libraryModal');
  const libraryShell = libraryModal?.querySelector('.library-shell');
  const libraryContent = document.getElementById('libraryContent');
  const librarySecondaryToolbar = document.getElementById('librarySecondaryToolbar');
  const libraryPageControls = document.getElementById('libraryPageControls');
  const libraryBackBtn = document.getElementById('libraryBackBtn');
  const libraryForwardBtn = document.getElementById('libraryForwardBtn');
  const librarySourceToggleBtn = document.getElementById('librarySourceToggleBtn');
  const librarySearchInput = document.getElementById('librarySearchInput');
  const librarySourceList = document.getElementById('librarySourceList');
  const libraryReader = document.getElementById('libraryReader');
  const libraryCloseBtn = document.getElementById('libraryCloseBtn');
  const sourcePagePreviewModal = document.getElementById('sourcePagePreviewModal');
  const sourcePreviewTitle = document.getElementById('sourcePreviewTitle');
  const sourcePreviewMeta = document.getElementById('sourcePreviewMeta');
  const sourcePreviewBody = document.getElementById('sourcePreviewBody');
  const sourcePreviewOpenBookBtn = document.getElementById('sourcePreviewOpenBookBtn');
  const sourcePreviewCloseBtn = document.getElementById('sourcePreviewCloseBtn');


  const libraryZoomMin = 1;
  const libraryZoomMax = 2.5;
  const libraryZoomStep = 0.25;
  const conceptsBySlug = new Map(concepts.map((item) => [slugify(item.title), item]));
  const tokens = [];

  let tokenLayoutFrame = 0;
  let lastConceptTrigger = null;
  let lastVisionTrigger = null;
  let lastWikiTrigger = null;
  let lastAlphabetTrigger = null;
  let lastLibraryTrigger = null;
  let lastSourcePreviewTrigger = null;

  const changelogState = {
    version: defaultVersion
  };

  const visionState = {
    markdown: '',
    loaded: false,
    loading: null
  };

  const wikiState = {
    loaded: false,
    loading: null,
    error: '',
    items: [],
    itemsBySlug: new Map(),
    linkEntries: [],
    termEntries: [],
    indexEntries: [],
    outgoingBySlug: new Map(),
    incomingBySlug: new Map(),
    currentSlug: '',
    backStack: [],
    forwardStack: [],
    query: '',
    activeSection: 'all',
    directoryCollapsed: false
  };

  const alphabetState = {
    currentSlug: '',
    query: '',
    circleCollapsed: false
  };

  const libraryState = {
    loaded: false,
    loading: null,
    error: '',
    sources: [],
    sourcesBySlug: new Map(),
    currentSlug: '',
    currentPage: 1,
    zoom: 1,
    query: '',
    sourcesCollapsed: false,
    swipeStartX: 0,
    swipeStartY: 0,
    swipeTracking: false
  };

  const sourcePreviewState = {
    sourceSlug: '',
    pageNumber: 1
  };

  concepts.forEach((item, index) => {
    const button = document.createElement('button');
    button.className = `token ${item.group}`;
    button.textContent = item.title;
    button.setAttribute('aria-label', item.title + ', cirkel ' + (index + 1) + ' van 12');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => openConceptModal(item, button));
    orbit.appendChild(button);
    tokens.push({ item, button, index });
  });

  function getTokenAngle(index) {
    const visibleIndex = index % ORBIT_GEOMETRY.visibleTokenCount;
    return ORBIT_GEOMETRY.ringStartAngle + visibleIndex * ORBIT_GEOMETRY.ringStepAngle;
  }

  function createSvgCircle(className, cx, cy, radius) {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    if (className) circle.setAttribute('class', className);
    circle.setAttribute('cx', String(cx));
    circle.setAttribute('cy', String(cy));
    circle.setAttribute('r', String(radius));
    return circle;
  }

  function createSvgArc(className, cx, cy, radius, startAngle, endAngle) {
    const start = {
      x: cx + Math.cos(startAngle) * radius,
      y: cy + Math.sin(startAngle) * radius
    };
    const end = {
      x: cx + Math.cos(endAngle) * radius,
      y: cy + Math.sin(endAngle) * radius
    };
    const delta = endAngle - startAngle;
    const arc = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    arc.setAttribute('class', className);
    arc.setAttribute(
      'd',
      [
        `M ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
        `A ${radius} ${radius} 0 ${delta > Math.PI ? 1 : 0} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`
      ].join(' ')
    );
    return arc;
  }

  function renderFlowerOfLife() {
    if (!flowerOfLife) return;

    const {
      flowerViewBoxSize,
      flowerCircleRadius,
      flowerGridRadius,
      flowerPatternRotationDegrees
    } = ORBIT_GEOMETRY;
    const center = flowerViewBoxSize / 2;
    const circleRadius = flowerCircleRadius;
    const outerRingRadius = circleRadius * 3;
    const rotationRadians = flowerPatternRotationDegrees * Math.PI / 180;
    const rotationCos = Math.cos(rotationRadians);
    const rotationSin = Math.sin(rotationRadians);
    const rowHeight = Math.sqrt(3) / 2 * circleRadius;
    const fragment = document.createDocumentFragment();
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
    const clippedPattern = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const centers = [];

    flowerOfLife.replaceChildren();
    clipPath.setAttribute('id', 'flowerPatternClip');
    clipPath.appendChild(createSvgCircle('', center, center, outerRingRadius));
    defs.appendChild(clipPath);
    fragment.appendChild(defs);
    clippedPattern.setAttribute('clip-path', 'url(#flowerPatternClip)');

    for (let q = -flowerGridRadius; q <= flowerGridRadius; q += 1) {
      for (let r = -flowerGridRadius; r <= flowerGridRadius; r += 1) {
        const s = -q - r;
        if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) > flowerGridRadius) continue;

        const gridX = (q + r / 2) * circleRadius;
        const gridY = r * rowHeight;
        const x = center + gridX * rotationCos - gridY * rotationSin;
        const y = center + gridX * rotationSin + gridY * rotationCos;
        const distanceFromCenter = Math.hypot(gridX, gridY);
        if (distanceFromCenter >= outerRingRadius + circleRadius) continue;
        centers.push({ x, y });
      }
    }

    centers.forEach((source, sourceIndex) => {
      const angles = [];

      centers.forEach((target, targetIndex) => {
        if (sourceIndex === targetIndex) return;
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= 0.001 || distance > circleRadius * 2 + 0.001) return;

        const midpoint = {
          x: source.x + dx / 2,
          y: source.y + dy / 2
        };
        const heightSquared = circleRadius ** 2 - (distance / 2) ** 2;
        const height = Math.sqrt(Math.max(0, heightSquared));
        const perpendicular = {
          x: -dy / distance,
          y: dx / distance
        };
        const intersections = height <= 0.001
          ? [midpoint]
          : [
            {
              x: midpoint.x + perpendicular.x * height,
              y: midpoint.y + perpendicular.y * height
            },
            {
              x: midpoint.x - perpendicular.x * height,
              y: midpoint.y - perpendicular.y * height
            }
          ];

        intersections.forEach((point) => {
          if (Math.hypot(point.x - center, point.y - center) > outerRingRadius + 0.001) return;
          const angle = Math.atan2(point.y - source.y, point.x - source.x);
          angles.push(angle < 0 ? angle + Math.PI * 2 : angle);
        });
      });

      const uniqueAngles = [...new Set(angles.map((angle) => angle.toFixed(6)))].map(Number).sort((a, b) => a - b);
      if (uniqueAngles.length < 2) return;

      uniqueAngles.forEach((startAngle, index) => {
        const nextAngle = uniqueAngles[(index + 1) % uniqueAngles.length];
        const endAngle = nextAngle > startAngle ? nextAngle : nextAngle + Math.PI * 2;
        const delta = endAngle - startAngle;
        if (delta <= 0.001) return;

        const midpointAngle = startAngle + delta / 2;
        const midpoint = {
          x: source.x + Math.cos(midpointAngle) * circleRadius,
          y: source.y + Math.sin(midpointAngle) * circleRadius
        };
        if (Math.hypot(midpoint.x - center, midpoint.y - center) > outerRingRadius + 0.001) return;

        clippedPattern.appendChild(createSvgArc('flower-circle', source.x, source.y, circleRadius, startAngle, endAngle));
      });
    });

    fragment.appendChild(clippedPattern);
    fragment.appendChild(createSvgCircle('flower-ring', center, center, outerRingRadius));
    fragment.appendChild(createSvgCircle('flower-ring', center, center, outerRingRadius + circleRadius * 0.11));
    flowerOfLife.appendChild(fragment);
  }

  function syncFlowerOfLifeScale(radius) {
    if (!flowerOfLife || !tokens.length) return;

    const tokenRadius = tokens[0].button.offsetWidth / 2;
    const outerRingRadius = radius - tokenRadius;
    if (outerRingRadius <= 0) return;

    const flowerSize = outerRingRadius / ORBIT_GEOMETRY.flowerOuterRingRadiusRatio;
    flowerOfLife.style.width = `${flowerSize}px`;
    flowerOfLife.style.height = `${flowerSize}px`;
  }

  function syncTokenLayout() {
    tokenLayoutFrame = 0;
    const orbitRect = orbit.getBoundingClientRect();
    const measuredRadius = orbitMeasure.getBoundingClientRect().width / 2;
    const radius = measuredRadius || Math.min(orbitRect.width, orbitRect.height) * 0.35;
    const centerX = orbitRect.width / 2;
    const centerY = orbitRect.height / 2;

    if (!radius || !centerX || !centerY) return;

    syncFlowerOfLifeScale(radius);

    tokens.forEach(({ index, button }) => {
      const radians = getTokenAngle(index) * Math.PI / 180;
      const x = centerX + Math.sin(radians) * radius;
      const y = centerY - Math.cos(radians) * radius;
      button.style.left = `${x}px`;
      button.style.top = `${y}px`;
    });
  }

  function scheduleTokenLayout() {
    if (tokenLayoutFrame) cancelAnimationFrame(tokenLayoutFrame);
    tokenLayoutFrame = requestAnimationFrame(syncTokenLayout);
  }

  const homePage = document.querySelector('main.page');
  const layers = [sourcePagePreviewModal, libraryModal, wikiModal, alphabetModal, visionModal, changelogModal, modal];
  const activeLayer = () => layers.find(layer => layer.classList.contains('open'));
  let returnTo = homeTrigger;

  function focusReading(container) {
    const target = container.querySelector('details:not([open]) > summary, h2, h1') || container;
    if (target.tagName !== 'SUMMARY' && !target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus();
  }

  function updateBodyScrollLock() {
    const top = activeLayer();
    if (!homePage.inert && top && homePage.contains(document.activeElement)) {
      returnTo = document.activeElement;
      returnTo.blur();
    }
    homePage.inert = Boolean(top);
    homePage.setAttribute('aria-hidden', String(Boolean(top)));
    for (const layer of layers) {
      if (layer !== top && layer.contains(document.activeElement)) document.activeElement.blur();
      layer.inert = layer !== top;
      layer.setAttribute('aria-hidden', String(layer !== top));
    }
    document.body.style.overflow = top ? 'hidden' : '';
  }

  function dismiss(layer, options, trigger) {
    if (!layer.classList.contains('open')) return;
    if (layer.contains(document.activeElement)) document.activeElement.blur();
    layer.classList.remove('open', 'wat', 'hoe');
    layer.setAttribute('aria-hidden', 'true');
    updateBodyScrollLock();
    if (options.restoreFocus === false) return;
    const context = activeLayer() || homePage;
    const target = [trigger, returnTo].find(el => el && context.contains(el) &&
      !el.closest('[inert]') && el.getClientRects().length && !el.disabled);
    if (target) target.focus();
    else if (context === homePage) homeTrigger.focus();
    else focusReading(context.querySelector('[role="dialog"]'));
  }

  document.addEventListener('keydown', event => {
    const layer = activeLayer();
    if (!layer || event.key !== 'Tab' || event.defaultPrevented) return;
    const controls = [...layer.querySelectorAll('a[href],button,input,summary,[tabindex]')]
      .filter(el => el.tabIndex >= 0 && !el.disabled && !el.closest('[inert]') &&
        el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    const first = controls[0], last = controls.at(-1);
    const current = document.activeElement;
    if (!first) return;
    const atStart = current === first || (first.compareDocumentPosition(current) & Node.DOCUMENT_POSITION_PRECEDING);
    const atEnd = current === last || (last.compareDocumentPosition(current) & Node.DOCUMENT_POSITION_FOLLOWING);
    if (!layer.contains(current) || (event.shiftKey ? atStart : atEnd)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });

  document.querySelectorAll('.quick-links a,.skip-reader').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const section = document.querySelector(link.hash);
      if (section === orbit) tokens[0].button.focus();
      else if (link.classList.contains('skip-reader')) focusReading(section);
      else section.focus();
    });
  });

  function announce(layer, text) {
    layer.querySelector('[role="status"]').textContent = text;
  }

  for (const [layer, input, selector] of [
    [wikiModal, wikiSearchInput, '.wiki-index-entry'],
    [alphabetModal, alphabetSearchInput, '.alphabet-letter-node'],
    [libraryModal, librarySearchInput, '.library-source-card']
  ]) {
    input.setAttribute('aria-description', 'Druk op Enter om naar het eerste resultaat te gaan.');
    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const count = layer.querySelectorAll(selector).length;
        announce(layer, count ? count + (count === 1 ? ' resultaat' : ' resultaten') + '. Druk op Enter om naar het eerste resultaat te gaan.' : 'Geen resultaten.');
      }, 250);
    });
    input.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      layer.querySelector(selector)?.focus();
    });
  }


  function setFrameEnabled(enabled) {
    if (!page || !frameToggle) return;
    page.dataset.frameEnabled = enabled ? 'true' : 'false';
    frameToggle.classList.toggle('active', enabled);
    frameToggle.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    const label = enabled ? 'Kader verbergen' : 'Kader tonen';
    document.getElementById('frameLabel').textContent = label;
    frameToggle.setAttribute('aria-label',label);
    frameToggle.title = enabled ? 'Verberg ornamentale kader' : 'Toon ornamentale kader';
    try {
      window.localStorage.setItem('svhh-frame-enabled', enabled ? 'true' : 'false');
    } catch (error) {
      // Ignore storage failures and keep the current UI state.
    }
  }

  function parseFrontmatter(markdown) {
    const match = markdown.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) return { data: {}, body: markdown };

    const data = {};
    let currentKey = '';
    match[1].split('\n').forEach((line) => {
      const listMatch = line.match(/^\s*-\s+(.*)$/);
      if (listMatch && currentKey) {
        if (!Array.isArray(data[currentKey])) data[currentKey] = [];
        data[currentKey].push(listMatch[1].trim());
        return;
      }

      const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
      if (!keyMatch) return;
      currentKey = keyMatch[1];
      const value = keyMatch[2].trim();
      data[currentKey] = value ? value : [];
    });

    return { data, body: match[2] };
  }

  function parseCuratedIndex(markdown) {
    return markdown
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.startsWith('- '))
      .map((line) => line.slice(2).trim())
      .filter(Boolean);
  }

  function stripLeadingTitleHeading(markdown, title) {
    const lines = markdown.replace(/\r/g, '').split('\n');
    if (lines[0] && lines[0].trim().toLowerCase() === `# ${title}`.toLowerCase()) {
      return lines.slice(1).join('\n').trim();
    }
    return markdown.trim();
  }

  function uniqueTerms(values) {
    const seen = new Set();
    const list = [];
    values.forEach((value) => {
      if (!value) return;
      const normalized = normalizeTerm(value);
      if (!normalized || seen.has(normalized)) return;
      seen.add(normalized);
      list.push(value.trim());
    });
    return list;
  }

  function parseMarkdownBulletList(markdown) {
    return markdown
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.startsWith('- '))
      .map((line) => line.slice(2).trim())
      .filter(Boolean);
  }

  function normalizeCanonicalItem(item, fallbackTitle = '') {
    const title = String(item && item.title ? item.title : fallbackTitle).trim();
    const slug = String(item && item.slug ? item.slug : slugify(title)).trim();

    return {
      slug,
      title,
      summary: String(item && item.summary ? item.summary : '').trim(),
      links: Array.isArray(item && item.links) ? uniqueTerms(item.links) : [],
      body: stripLeadingTitleHeading(String(item && item.body ? item.body : ''), title),
      kind: 'canonical',
      indexType: 'word',
      resolveAsTerm: true
    };
  }

  async function loadCanonicalItemsFromPublicData() {
    if (['3000','3001'].includes(location.port)) {
      const apiResponse = await fetch('./api/wiki/index', { cache: 'no-store' });
      const payload = apiResponse.ok ? await apiResponse.json() : {};
      if (Array.isArray(payload.items) && payload.items.length) {
        return payload.items.map((item) => normalizeCanonicalItem(item));
      }
    }

    const publicDataResponse = await fetchContent(wikiPublicDataPath, { cache: 'no-store' });
    if (!publicDataResponse.ok) {
      throw new Error(`HTTP ${publicDataResponse.status} for public wiki data`);
    }

    const payload = await publicDataResponse.json();
    if (!Array.isArray(payload.items) || !payload.items.length) {
      throw new Error('Public wiki data bevat geen canonieke items.');
    }

    return payload.items.map((item) => normalizeCanonicalItem(item));
  }

  async function loadCanonicalItemsFromMarkdown() {
    const indexResponse = await fetchContent(wikiIndexPath, { cache: 'no-store' });
    if (!indexResponse.ok) throw new Error(`HTTP ${indexResponse.status}`);
    const titleMarkdown = await indexResponse.text();
    const titles = parseCuratedIndex(titleMarkdown);

    const settled = await Promise.allSettled(
      titles.map(async (title) => {
        const slug = slugify(title);
        const response = await fetchContent(`./wiki/items/${slug}.md`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status} for ${slug}`);
        const markdown = await response.text();
        const parsed = parseFrontmatter(markdown);
        return normalizeCanonicalItem({
          slug,
          title: parsed.data.title || title,
          summary: parsed.data.summary || '',
          links: Array.isArray(parsed.data.links) ? parsed.data.links : [],
          body: parsed.body.trim()
        }, title);
      })
    );

    const items = settled
      .filter((result) => result.status === 'fulfilled')
      .map((result) => result.value);

    if (!items.length) {
      const firstError = settled.find((result) => result.status === 'rejected');
      throw firstError && firstError.reason ? firstError.reason : new Error('Geen wiki-items konden geladen worden.');
    }

    const failures = settled.filter((result) => result.status === 'rejected');
    if (failures.length) {
      console.warn(
        `Wiki fallback skipped ${failures.length} missing canonical markdown files.`,
        failures.map((result) => (result.reason && result.reason.message ? result.reason.message : String(result.reason)))
      );
    }

    return items;
  }

  function stripMarkdownForExtraction(markdown, title = '') {
    return stripLeadingTitleHeading(String(markdown || ''), title)
      .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, label) => ` ${label || target} `)
      .replace(/`([^`]+)`/g, ' $1 ')
      .replace(/[*_>#~-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenizeSourceText(text) {
    return [...String(text || '').matchAll(/[\p{L}\p{N}][\p{L}\p{N}&'’-]*/gu)].map((match) => ({
      value: match[0],
      normalized: normalizeTerm(match[0])
    })).filter((token) => token.normalized);
  }

  function isUsefulSourceToken(token, minimumLength = 4) {
    if (!token || token.length < minimumLength) return false;
    if (SOURCE_TERM_STOPWORDS.has(token)) return false;
    if (/^\d+$/.test(token)) return false;
    if (/^[ivxlcdm]+$/i.test(token)) return false;
    if (/(.)\1{2,}/.test(token)) return false;
    if (minimumLength >= 4 && !/[aeiouy]/.test(token)) return false;
    return true;
  }

  function buildTermEntries(items) {
    const rawEntries = [];

    items.forEach((item) => {
      if (item.resolveAsTerm === false) return;
      [item.title, ...item.links].forEach((term) => {
        const normalized = normalizeTerm(term);
        if (!normalized) return;
        rawEntries.push({
          term,
          normalized,
          slug: item.slug,
          title: item.title
        });
      });
    });

    rawEntries.sort((left, right) => {
      const leftLength = left.normalized.length;
      const rightLength = right.normalized.length;
      if (leftLength !== rightLength) return rightLength - leftLength;
      return collator.compare(left.term, right.term);
    });

    const seen = new Set();
    return rawEntries.filter((entry) => {
      if (seen.has(entry.normalized)) return false;
      seen.add(entry.normalized);
      return true;
    });
  }

  function buildLinkEntries(items) {
    const rawEntries = [];

    items.forEach((item) => {
      [item.title, ...item.links].forEach((term) => {
        const normalized = normalizeTerm(term);
        if (!normalized) return;
        rawEntries.push({
          term,
          normalized,
          slug: item.slug,
          title: item.title
        });
      });
    });

    rawEntries.sort((left, right) => {
      const leftLength = left.normalized.length;
      const rightLength = right.normalized.length;
      if (leftLength !== rightLength) return rightLength - leftLength;
      return collator.compare(left.term, right.term);
    });

    const seen = new Set();
    return rawEntries.filter((entry) => {
      const key = `${entry.normalized}:${entry.slug}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function deriveIndexType(item) {
    if (item.indexType) return item.indexType;
    const normalized = normalizeTerm(item.title);
    if (/^[a-z]$/.test(normalized)) return 'letter';
    if (item.kind === 'source') return 'text';
    return 'word';
  }

  function getEntryKindLabel(item) {
    if (item.kind && ENTRY_KIND_LABELS[item.kind]) return ENTRY_KIND_LABELS[item.kind];
    const indexType = deriveIndexType(item);
    if (indexType === 'word') return 'Woord';
    return 'Wiki-item';
  }

  function matchesNormalizedPhrase(normalizedText, normalizedPhrase) {
    if (!normalizedText || !normalizedPhrase) return false;
    return ` ${normalizedText} `.includes(` ${normalizedPhrase} `);
  }

  function collectSourceConceptEvidence(definition, sourceEntries, sourceTitlesBySlug) {
    const variants = uniqueTerms([definition.title, ...(definition.variants || [])])
      .map((term) => normalizeTerm(term))
      .filter(Boolean);
    const sources = new Map();
    const snippets = [];

    sourceEntries
      .filter((entry) => entry.indexType === 'passage')
      .forEach((entry) => {
        const text = stripMarkdownForExtraction(entry.body, entry.title)
          .replace(/\s*Bron:\s.*$/i, '')
          .trim();
        const normalizedText = normalizeTerm(text);
        const hasMatch = variants.some((variant) => matchesNormalizedPhrase(normalizedText, variant));
        if (!hasMatch) return;

        const sourceSlug = entry.sourceSlug || entry.slug;
        const sourceTitle = sourceTitlesBySlug.get(sourceSlug) || entry.sourceTitle || entry.title;
        sources.set(sourceSlug, sourceTitle);

        if (text && snippets.length < 6) {
          snippets.push(text.slice(0, 260).replace(/\s+/g, ' ').trim());
        }
      });

    return {
      sources,
      snippets
    };
  }

  function buildSourceVocabularyItems(sourceEntries, existingItems, ignoredTerms = []) {
    const ignored = new Set(ignoredTerms.map((term) => normalizeTerm(term)).filter(Boolean));
    const existingTerms = new Set();
    const sourceTitlesBySlug = new Map(
      sourceEntries
        .filter((entry) => entry.indexType === 'text')
        .map((entry) => [entry.slug, entry.title])
    );

    existingItems.forEach((item) => {
      [item.title, ...(Array.isArray(item.links) ? item.links : [])].forEach((term) => {
        const normalized = normalizeTerm(term);
        if (normalized) existingTerms.add(normalized);
      });
    });

    return SOURCE_CONCEPT_DEFINITIONS
      .filter((definition) => {
        const normalized = normalizeTerm(definition.title);
        return normalized && !ignored.has(normalized) && !existingTerms.has(normalized);
      })
      .map((definition) => {
        const evidence = collectSourceConceptEvidence(definition, sourceEntries, sourceTitlesBySlug);
        const sourceTitles = [...evidence.sources.values()];

        return {
          slug: slugify(definition.title),
          title: definition.title,
          summary: definition.summary,
          links: definition.variants,
          related: definition.links.map(slugify),
          body: definition.paragraphs.join('\n\n'),
          notes: definition.notes,
          kind: 'source-concept',
          sourceSlug: [...evidence.sources.keys()][0] || '',
          indexType: 'word',
          resolveAsTerm: true,
          searchText: [
            definition.title,
            definition.summary,
            ...definition.paragraphs,
            ...definition.variants,
            ...sourceTitles,
            ...evidence.snippets
          ].join('\n')
        };
      });
  }

  function createSnippet(text, start, end) {
    const safeStart = Math.max(0, start - 56);
    const safeEnd = Math.min(text.length, end + 84);
    return text.slice(safeStart, safeEnd).replace(/\s+/g, ' ').trim();
  }

  function renderChangelogStatus(message) {
    changelogBody.replaceChildren();
    const status = document.createElement('p');
    status.className = 'changelog-status';
    status.textContent = message;
    changelogBody.appendChild(status);
  }

  function updateChangelogCount(entryCount) {
    if (!changelogCount) return;
    const label = entryCount === 1 ? 'release' : 'releases';
    changelogCount.textContent = `${entryCount} ${label} totaal`;
  }

  function parseChangelogMarkdown(markdown) {
    const lines = markdown.split(/\r?\n/);
    const fragment = document.createDocumentFragment();
    let currentEntry = null;
    let currentList = null;
    let currentVersion = '';
    let entryCount = 0;

    function ensureEntry(title) {
      currentEntry = document.createElement('article');
      currentEntry.className = 'changelog-entry';
      entryCount += 1;
      const heading = document.createElement('h3');
      heading.textContent = title;
      currentEntry.appendChild(heading);
      fragment.appendChild(currentEntry);
      currentList = null;

      if (!currentVersion) {
        const versionMatch = title.match(/(v\d+\.\d+\.\d+)/i);
        if (versionMatch) currentVersion = versionMatch[1];
      }
    }

    lines.forEach((rawLine) => {
      const line = rawLine.trim();
      if (!line || line === '# Changelog') return;

      if (line.startsWith('## ')) {
        ensureEntry(line.slice(3).trim());
        return;
      }

      if (line.startsWith('- ') && currentEntry) {
        if (!currentList) {
          currentList = document.createElement('ul');
          currentEntry.appendChild(currentList);
        }
        const listItem = document.createElement('li');
        listItem.textContent = line.slice(2).trim();
        currentList.appendChild(listItem);
        return;
      }

      if (currentEntry) {
        const paragraph = document.createElement('p');
        paragraph.className = 'changelog-status';
        paragraph.textContent = line;
        currentEntry.appendChild(paragraph);
      }
    });

    return { fragment, version: currentVersion || defaultVersion, entryCount };
  }

  async function loadChangelog() {
    try {
      const response = await fetchContent(changelogPath, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const markdown = await response.text();
      const parsed = parseChangelogMarkdown(markdown);
      if (parsed.version !== defaultVersion) {
        renderChangelogStatus('De wijzigingslijst voor deze versie is tijdelijk niet beschikbaar.');
        return;
      }
      updateChangelogCount(parsed.entryCount);
      changelogBody.replaceChildren(parsed.fragment);
    } catch (error) {
      updateChangelogCount(0);
      renderChangelogStatus('De changelog kon niet automatisch geladen worden. Werk docs/changelog.md bij en herlaad de pagina.');
      versionTrigger.setAttribute('aria-label', `Open changelog voor ${changelogState.version}`);
      versionTrigger.title = `Open changelog voor ${changelogState.version}`;
    }
  }

  async function loadVisionText() {
    if (visionState.loaded) return visionState.markdown;
    if (visionState.loading) return visionState.loading;

    visionState.loading = fetchContent(visionTextPath, { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text();
      })
      .then((markdown) => {
        visionState.markdown = markdown;
        visionState.loaded = true;
        return markdown;
      })
      .finally(() => {
        visionState.loading = null;
      });

    return visionState.loading;
  }

  function addIncomingLink(targetSlug, entry) {
    if (!wikiState.incomingBySlug.has(targetSlug)) {
      wikiState.incomingBySlug.set(targetSlug, []);
    }
    wikiState.incomingBySlug.get(targetSlug).push(entry);
  }

  function buildIndexEntries(items) {
    return items.map((item) => ({
      term: item.title,
      slug: item.slug,
      title: item.title,
      summary: item.summary,
      kind: item.kind || '',
      aliases: item.links.map(normalizeTerm),
      isCanonical: item.kind === 'canonical',
      indexType: deriveIndexType(item),
      searchText: item.searchText || [item.title, item.summary, item.body, item.links.join(' ')].join(' ')
    })).sort((left, right) => collator.compare(left.term, right.term));
  }

  function findTermMatches(text, termEntries, excludeSlug = '') {
    const matches = [];

    (termEntries || []).forEach((entry) => {
      if (excludeSlug && entry.slug === excludeSlug) return;

      const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${escapeRegExp(entry.term)})(?=$|[^\\p{L}\\p{N}])`, 'giu');
      let match;

      while ((match = pattern.exec(text))) {
        const start = match.index + match[1].length;
        const end = start + match[2].length;
        matches.push({
          start,
          end,
          text: match[2],
          slug: entry.slug
        });

        if (pattern.lastIndex === match.index) pattern.lastIndex += 1;
      }
    });

    matches.sort((left, right) => {
      if (left.start !== right.start) return left.start - right.start;
      return (right.end - right.start) - (left.end - left.start);
    });

    const filtered = [];
    matches.forEach((match) => {
      const previous = filtered[filtered.length - 1];
      if (!previous || match.start >= previous.end) {
        filtered.push(match);
      } else if (match.start === previous.start && match.end > previous.end) {
        filtered[filtered.length - 1] = match;
      }
    });

    return filtered;
  }

  function findResolvedTermMatches(text, excludeSlug = '') {
    return findTermMatches(text, wikiState.termEntries, excludeSlug);
  }

  function resolveLinkEntry(term, linkEntries = wikiState.linkEntries) {
    const normalized = normalizeTerm(term);
    return (linkEntries || []).find((entry) => entry.normalized === normalized) || null;
  }

  function resolveWikiTarget(term) {
    return resolveLinkEntry(term, wikiState.linkEntries);
  }

  async function loadLibraryCatalog() {
    if (libraryState.loaded) return libraryState;
    if (libraryState.loading) return libraryState.loading;

    libraryState.loading = fetchContent(libraryCatalogPath, { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        const sources = Array.isArray(payload.sources) ? payload.sources : [];
        libraryState.sources = sources;
        libraryState.sourcesBySlug = new Map(sources.map((source) => [source.slug, source]));
        libraryState.loaded = true;
        libraryState.error = '';
        return libraryState;
      })
      .catch((error) => {
        libraryState.error = 'De bibliotheek kon niet geladen worden.';
        throw error;
      })
      .finally(() => {
        libraryState.loading = null;
      });

    return libraryState.loading;
  }

  function getLibrarySource(sourceSlug) {
    return libraryState.sourcesBySlug.get(sourceSlug) || null;
  }

  function clampPage(source, pageNumber) {
    const requested = Number.parseInt(pageNumber, 10) || 1;
    if (!source || !source.pageCount) return 1;
    return Math.min(Math.max(requested, 1), source.pageCount);
  }

  function getLibraryPageSrc(source, pageNumber) {
    const page = String(clampPage(source, pageNumber)).padStart(3, '0');
    return versioned(`${source.pageBasePath}/page-${page}.${source.pageExtension || 'webp'}`);
  }

  function getLibraryPageRotation(source, pageNumber) {
    if (!source) return 0;
    const page = clampPage(source, pageNumber);
    const pageRotation = (source.pageRotations || []).find((entry) => {
      const from = Number(entry.from) || 1;
      const to = Number(entry.to) || from;
      return page >= from && page <= to;
    });
    if (pageRotation) return Number(pageRotation.rotation) || 0;
    return Number(source.displayRotation) || 0;
  }

  function createLibraryPageImage(source, pageNumber, loading = 'lazy') {
    const rotation = getLibraryPageRotation(source, pageNumber);
    const image = document.createElement('img');
    image.className = `library-page-image${rotation ? ' is-rotated' : ''}`;
    image.src = getLibraryPageSrc(source, pageNumber);
    image.alt = `${source.title}, pagina ${pageNumber}`;
    image.loading = loading;
    image.decoding = 'async';
    if (rotation) {
      image.style.setProperty('--library-page-rotation', `${rotation}deg`);
    }
    return image;
  }

  function preloadNearbyLibraryPages(source, pageNumber) {
    if (!source || source.kind !== 'pdf') return;
    [pageNumber - 1, pageNumber + 1].forEach((nearbyPage) => {
      if (nearbyPage < 1 || nearbyPage > source.pageCount) return;
      const image = new Image();
      image.decoding = 'async';
      image.src = getLibraryPageSrc(source, nearbyPage);
    });
  }

  function getSourceReferenceSlug(title) {
    const normalized = normalizeTerm(title);
    if (normalized === 'excalibur') return 'excalibur-bron';
    if (normalized === 'het boek der geruststelling' || normalized === 'boek der geruststelling') {
      return 'boek-der-geruststelling-bron';
    }
    return '';
  }

  function parseSourcePageTarget(target) {
    const match = String(target || '').trim().match(/^source-page:([^:]+):(\d+)$/);
    if (!match) return null;
    return {
      sourceSlug: match[1],
      pageNumber: Number(match[2])
    };
  }

  function findSourcePageReferenceMatches(text) {
    const matches = [];
    const pattern = /\b(Excalibur|Het boek der geruststelling|Boek der geruststelling),?\s+p\.\s*(\d{1,3})\b/giu;
    let match;

    while ((match = pattern.exec(text))) {
      const sourceSlug = getSourceReferenceSlug(match[1]);
      const pageNumber = Number(match[2]);
      if (!sourceSlug || !pageNumber) continue;
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        label: match[0],
        sourceSlug,
        pageNumber
      });
    }

    return matches;
  }

  function createSourcePageButton(label, sourceSlug, pageNumber) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'source-page-link';
    button.textContent = label;
    button.addEventListener('click', () => openSourcePagePreview(sourceSlug, pageNumber, button));
    return button;
  }

  function openWikiFromAnywhere(slug, trigger) {
    if (!slug) return;
    const item = getWikiItem(slug);
    if (item && item.indexType === 'letter') {
      openAlphabetModal({ slug, trigger });
      return;
    }
    if (item && item.indexType === 'text') {
      openLibraryModal({ sourceSlug: item.slug, trigger });
      return;
    }
    openWikiModal({ slug, pushHistory: true, trigger });
  }

  function createInlineWikiButton(label, slug) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wiki-inline-link';
    button.textContent = label;
    button.addEventListener('click', () => openWikiFromAnywhere(slug, button));
    return button;
  }

  function appendAutoLinkedText(parent, text, options = {}) {
    if (!text) return;

    if (!options.skipSourcePageLinks) {
      const sourceMatches = findSourcePageReferenceMatches(text);
      if (sourceMatches.length) {
        let cursor = 0;
        sourceMatches.forEach((match) => {
          if (match.start > cursor) {
            appendAutoLinkedText(parent, text.slice(cursor, match.start), { ...options, skipSourcePageLinks: true });
          }
          parent.appendChild(createSourcePageButton(match.label, match.sourceSlug, match.pageNumber));
          cursor = match.end;
        });
        if (cursor < text.length) {
          appendAutoLinkedText(parent, text.slice(cursor), { ...options, skipSourcePageLinks: true });
        }
        return;
      }
    }

    if (!wikiState.loaded) {
      parent.appendChild(document.createTextNode(text));
      return;
    }

    if (options.plain) {
      parent.append(document.createTextNode(text));
      return;
    }

    const matches = findResolvedTermMatches(text, options.excludeSlug).filter(({ slug }) => {
      if (options.linked?.has(slug)) return false;
      options.linked?.add(slug);
      return true;
    });
    if (!matches.length) {
      parent.appendChild(document.createTextNode(text));
      return;
    }

    let cursor = 0;
    matches.forEach((match) => {
      if (match.start > cursor) {
        parent.appendChild(document.createTextNode(text.slice(cursor, match.start)));
      }
      parent.appendChild(createInlineWikiButton(match.text, match.slug));
      cursor = match.end;
    });

    if (cursor < text.length) {
      parent.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  function appendInlineContent(parent, text, options = {}) {
    const wikiLinkRegex = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
    let cursor = 0;
    let match;

    while ((match = wikiLinkRegex.exec(text))) {
      if (match.index > cursor) {
        appendAutoLinkedText(parent, text.slice(cursor, match.index), options);
      }

      const target = match[1].trim();
      const label = (match[2] || match[1]).trim();
      const sourcePageTarget = parseSourcePageTarget(target);
      if (sourcePageTarget) {
        parent.appendChild(createSourcePageButton(label, sourcePageTarget.sourceSlug, sourcePageTarget.pageNumber));
        cursor = wikiLinkRegex.lastIndex;
        continue;
      }

      const resolved = resolveWikiTarget(target);
      if (resolved && resolved.slug !== options.excludeSlug && !options.linked?.has(resolved.slug)) {
        options.linked?.add(resolved.slug);
        parent.appendChild(createInlineWikiButton(label, resolved.slug));
      } else {
        parent.appendChild(document.createTextNode(label));
      }

      cursor = wikiLinkRegex.lastIndex;
    }

    if (cursor < text.length) {
      appendAutoLinkedText(parent, text.slice(cursor), options);
    }
  }

  function createMarkdownBlock(tagName, text, options) {
    const node = document.createElement(tagName);
    const source = options.sourceLinks && tagName === 'p' && wikiState.items.find((item) => item.indexType === 'text' && item.title === text);
    if (source) node.appendChild(createInlineWikiButton(text, source.slug));
    else if (tagName === 'h2' && text === 'Bron') node.textContent = text;
    else appendInlineContent(node, text, options);
    return node;
  }

  function renderMarkdown(markdown, options = {}) {
    const fragment = document.createDocumentFragment();
    const lines = markdown.replace(/\r/g, '').split('\n');
    let index = 0;

    while (index < lines.length) {
      const trimmed = lines[index].trim();
      if (!trimmed) {
        index += 1;
        continue;
      }

      const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        const level = Math.min(headingMatch[1].length, 6);
        fragment.appendChild(createMarkdownBlock(`h${level}`, headingMatch[2].trim(), options));
        index += 1;
        continue;
      }

      if (/^[-*]\s+/.test(trimmed)) {
        const list = document.createElement('ul');
        while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
          const item = document.createElement('li');
          appendInlineContent(item, lines[index].trim().replace(/^[-*]\s+/, ''), options);
          list.appendChild(item);
          index += 1;
        }
        fragment.appendChild(list);
        continue;
      }

      if (/^\d+\.\s+/.test(trimmed)) {
        const list = document.createElement('ol');
        while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
          const item = document.createElement('li');
          appendInlineContent(item, lines[index].trim().replace(/^\d+\.\s+/, ''), options);
          list.appendChild(item);
          index += 1;
        }
        fragment.appendChild(list);
        continue;
      }

      const paragraphLines = [];
      while (index < lines.length) {
        const candidate = lines[index].trim();
        if (!candidate) break;
        if (/^(#{1,6})\s+/.test(candidate) || /^[-*]\s+/.test(candidate) || /^\d+\.\s+/.test(candidate)) {
          break;
        }
        paragraphLines.push(candidate);
        index += 1;
      }

      fragment.appendChild(createMarkdownBlock('p', paragraphLines.join(' '), options));
    }

    return fragment;
  }

  function collectOutgoingLinks(item, options = {}) {
    const termEntries = options.termEntries || wikiState.termEntries;
    const linkEntries = options.linkEntries || wikiState.linkEntries;
    const outgoing = new Map();

    String(item.body || '').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target) => {
      const resolved = resolveLinkEntry(target.trim(), linkEntries);
      if (resolved && resolved.slug !== item.slug && !outgoing.has(resolved.slug)) {
        outgoing.set(resolved.slug, true);
      }
      return _;
    });

    findTermMatches(item.body, termEntries, item.slug).forEach((match) => {
      if (!outgoing.has(match.slug)) outgoing.set(match.slug, true);
    });

    return [...outgoing.keys()];
  }

  function attachSourceBacklinks(kind, label, sourceSlug, text, excludeSlug = '') {
    const unique = new Map();
    findResolvedTermMatches(text, excludeSlug).forEach((match) => {
      if (!unique.has(match.slug)) {
        unique.set(match.slug, {
          kind,
          label,
          sourceSlug,
          snippet: createSnippet(text, match.start, match.end)
        });
      }
    });

    unique.forEach((entry, targetSlug) => addIncomingLink(targetSlug, entry));
  }

  async function loadWikiData() {
    if (wikiState.loaded) return wikiState;
    if (wikiState.loading) return wikiState.loading;

    wikiState.loading = (async () => {
      try {
        await loadVisionText();
        let fetchedItems = [];
        try {
          fetchedItems = await loadCanonicalItemsFromPublicData();
        } catch (primaryError) {
          console.warn('Falling back to direct markdown loading for canonical wiki items.', primaryError);
          fetchedItems = await loadCanonicalItemsFromMarkdown();
        }

        fetchedItems.sort((left, right) => collator.compare(left.title, right.title));

        const [sourceCatalogResponse, ignoredTermsResponse] = await Promise.all([
          fetchContent(sourceCatalogPath, { cache: 'no-store' }),
          fetchContent(ignoredTermsPath, { cache: 'no-store' })
        ]);
        let sourceEntries = [];
        if (sourceCatalogResponse.ok) {
          const sourceCatalog = await sourceCatalogResponse.json();
          sourceEntries = Array.isArray(sourceCatalog.entries)
            ? sourceCatalog.entries.map((entry) => ({
              ...entry,
              body: entry.indexType === 'letter' ? stripLeadingTitleHeading(entry.body, entry.title) : entry.body,
              links: Array.isArray(entry.links) ? uniqueTerms(entry.links) : [],
              resolveAsTerm: entry.resolveAsTerm === true
            }))
            : [];
        }

        const ignoredTerms = ignoredTermsResponse.ok
          ? parseMarkdownBulletList(await ignoredTermsResponse.text())
          : [];
        const sourceVocabularyItems = buildSourceVocabularyItems(
          sourceEntries,
          fetchedItems,
          ignoredTerms
        );
        const visibleSourceEntries = sourceEntries.filter((entry) => entry.indexType === 'letter' || entry.indexType === 'text');

        const allItems = [...fetchedItems, ...visibleSourceEntries, ...sourceVocabularyItems]
          .map((item) => ({
            ...item,
            links: Array.isArray(item.links) ? uniqueTerms(item.links) : [],
            kind: item.kind || 'canonical',
            indexType: deriveIndexType(item),
            resolveAsTerm: item.resolveAsTerm !== false
          }))
          .sort((left, right) => collator.compare(left.title, right.title));

        wikiState.items = allItems;
        wikiState.itemsBySlug = new Map(allItems.map((item) => [item.slug, item]));
        wikiState.linkEntries = buildLinkEntries(allItems);
        wikiState.indexEntries = buildIndexEntries(allItems);
        wikiState.termEntries = buildTermEntries(allItems);
        wikiState.outgoingBySlug = new Map();
        wikiState.incomingBySlug = new Map();

        allItems.forEach((item) => {
          const outgoing = collectOutgoingLinks(item);
          wikiState.outgoingBySlug.set(item.slug, outgoing);
          outgoing.forEach((targetSlug) => {
            addIncomingLink(targetSlug, {
              kind: 'wiki',
              slug: item.slug
            });
          });
        });

        concepts.forEach((concept) => {
          const sourceSlug = slugify(concept.title);
          const text = [
            concept.short,
            ...concept.sections.flatMap((section) => [section.title, ...section.paragraphs])
          ].join('\n');
          attachSourceBacklinks('concept', concept.title, sourceSlug, text, sourceSlug);
        });

        if (visionState.markdown) {
          const body = stripLeadingTitleHeading(visionState.markdown, 'School van het Hart');
          attachSourceBacklinks('vision', 'Visietekst', 'vision', body, '');
        }

        wikiState.loaded = true;
      } catch (error) {
        wikiState.error = 'De wiki kon niet geladen worden.';
      } finally {
        wikiState.loading = null;
      }

      return wikiState;
    })();

    return wikiState.loading;
  }

  function groupIndexEntries(entries) {
    const sections = new Map();

    entries.forEach((entry) => {
      const sectionKey = entry.indexType || 'word';
      if (!sections.has(sectionKey)) sections.set(sectionKey, []);
      sections.get(sectionKey).push(entry);
    });

    return INDEX_SECTION_ORDER
      .map((sectionKey) => [sectionKey, sections.get(sectionKey) || []])
      .filter(([, sectionEntries]) => sectionEntries.length)
      .map(([sectionKey, sectionEntries]) => {
        return [sectionKey, groupEntriesAlphabetically(sectionEntries), sectionEntries.length];
      });
  }

  function groupEntriesAlphabetically(entries) {
    const alphaGroups = new Map();
    entries.forEach((entry) => {
      const letter = normalizeTerm(entry.term).charAt(0).toUpperCase() || '#';
      if (!alphaGroups.has(letter)) alphaGroups.set(letter, []);
      alphaGroups.get(letter).push(entry);
    });

    return [...alphaGroups.entries()]
      .sort((left, right) => collator.compare(left[0], right[0]))
      .map(([letter, letterEntries]) => [letter, letterEntries.sort((left, right) => collator.compare(left.term, right.term))]);
  }

  function getSearchRank(entry, query) {
    const normalizedQuery = normalizeTerm(query);
    const normalizedTerm = normalizeTerm(entry.term);
    const normalizedSummary = normalizeTerm(entry.summary || '');
    const normalizedSearchText = normalizeTerm(entry.searchText || '');
    const terms = normalizedQuery.split(' ').filter(Boolean);
    let score = 0;

    if (!normalizedQuery) return score;

    if (normalizedTerm === normalizedQuery) score += 1200;
    else if (entry.aliases.includes(normalizedQuery)) score += 1100;
    else if (normalizedTerm.startsWith(normalizedQuery)) score += 950;
    else if (normalizedTerm.split(' ').includes(normalizedQuery)) score += 820;
    else if (normalizedTerm.includes(normalizedQuery)) score += 700;

    if (entry.isCanonical) score += 420;
    else if (entry.kind === 'source-concept') score += 180;
    else if (entry.kind === 'term') score -= 80;
    else if (entry.kind === 'source-term') score -= 180;
    else if (entry.kind === 'source') score -= 260;

    if (entry.indexType === 'word') score += 80;
    else if (entry.indexType === 'letter') score -= 80;
    else if (entry.indexType === 'text') score -= 180;

    terms.forEach((term) => {
      if (normalizedTerm === term) score += 140;
      else if (normalizedTerm.startsWith(term)) score += 90;
      else if (normalizedTerm.split(' ').includes(term)) score += 70;
      else if (normalizedTerm.includes(term)) score += 45;

      if (normalizedSummary.includes(term)) score += 12;
      if (normalizedSearchText.includes(term)) score += 4;
    });

    score -= Math.min(normalizedTerm.length, 90) * 0.5;

    return score;
  }

  function getQueryFilteredEntries() {
    const query = wikiState.query.trim();
    if (!query) return wikiState.indexEntries;

    const normalizedQuery = normalizeTerm(query);
    const queryTerms = normalizedQuery.split(' ').filter(Boolean);

    return wikiState.indexEntries
      .filter((entry) => {
        const normalizedSearchText = normalizeTerm(entry.searchText || '');
        return queryTerms.every((term) => normalizedSearchText.includes(term));
      })
      .map((entry) => ({
        entry,
        rank: getSearchRank(entry, query)
      }))
      .sort((left, right) => right.rank - left.rank || collator.compare(left.entry.term, right.entry.term))
      .map((result) => result.entry);
  }

  function getVisibleIndexEntries() {
    const filtered = getQueryFilteredEntries();
    if (wikiState.activeSection === 'all') return filtered;
    return filtered.filter((entry) => entry.indexType === wikiState.activeSection);
  }

  function renderWikiStatus() {
    wikiStatus.replaceChildren();
    wikiStatus.hidden = true;
    if (wikiState.error) {
      wikiStatus.hidden = false;
      wikiStatus.textContent = wikiState.error;
    }
  }

  function renderWikiIndex() {
    wikiIndexView.replaceChildren();

    if (wikiState.error) {
      const message = document.createElement('p');
      message.className = 'wiki-empty';
      message.textContent = wikiState.error;
      wikiIndexView.appendChild(message);
      renderWikiStatus();
      return;
    }

    const filtered = getVisibleIndexEntries();

    if (!filtered.length) {
      const empty = document.createElement('p');
      empty.className = 'wiki-empty';
      empty.textContent = wikiState.query ? 'Geen ingangen gevonden voor deze zoekopdracht.' : 'Geen ingangen gevonden in deze selectie.';
      wikiIndexView.appendChild(empty);
      renderWikiStatus();
      return;
    }

    const isAllView = wikiState.activeSection === 'all';
    const isSearchView = Boolean(wikiState.query.trim());

    if (isAllView) {
      const section = document.createElement('section');
      section.className = 'wiki-index-section';

      const sectionHeader = document.createElement('div');
      sectionHeader.className = 'wiki-index-section-header';

      const sectionTitle = document.createElement('h2');
      sectionTitle.className = 'wiki-index-section-title';
      sectionTitle.textContent = 'Alles';
      sectionHeader.appendChild(sectionTitle);

      const sectionCount = document.createElement('p');
      sectionCount.className = 'wiki-index-section-count';
      sectionCount.textContent = `${filtered.length}`;
      sectionHeader.appendChild(sectionCount);

      section.appendChild(sectionHeader);

      if (isSearchView) {
        const list = document.createElement('div');
        list.className = 'wiki-index-items';

        filtered.forEach((entry) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = `wiki-index-entry${entry.isCanonical ? ' is-canonical' : ''}${wikiState.currentSlug === entry.slug ? ' is-active' : ''}`;
          if (button.classList.contains('is-active')) button.setAttribute('aria-current', 'true');
          button.addEventListener('click', () => navigateToWikiItem(entry.slug, { pushHistory: true, trigger: button }));

          const term = document.createElement('span');
          term.className = 'wiki-entry-term';
          term.textContent = entry.term;
          button.appendChild(term);

          const target = document.createElement('span');
          target.className = 'wiki-entry-target';
          const label = INDEX_ENTRY_LABELS[entry.indexType] || 'Item';
          target.textContent = entry.summary ? `${label} · ${entry.summary}` : label;
          button.appendChild(target);

          list.appendChild(button);
        });

        section.appendChild(list);
        wikiIndexView.appendChild(section);
        renderWikiStatus();
        return;
      }

      groupEntriesAlphabetically(filtered).forEach(([letter, entries]) => {
        const group = document.createElement('section');
        group.className = 'wiki-index-group';

        const heading = document.createElement('h3');
        heading.className = 'wiki-index-letter';
        heading.textContent = letter;
        group.appendChild(heading);

        const list = document.createElement('div');
        list.className = 'wiki-index-items';

        entries.forEach((entry) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = `wiki-index-entry${entry.isCanonical ? ' is-canonical' : ''}${wikiState.currentSlug === entry.slug ? ' is-active' : ''}`;
          if (button.classList.contains('is-active')) button.setAttribute('aria-current', 'true');
          button.addEventListener('click', () => navigateToWikiItem(entry.slug, { pushHistory: true, trigger: button }));

          const term = document.createElement('span');
          term.className = 'wiki-entry-term';
          term.textContent = entry.term;
          button.appendChild(term);

          const target = document.createElement('span');
          target.className = 'wiki-entry-target';
          const label = INDEX_ENTRY_LABELS[entry.indexType] || 'Item';
          target.textContent = entry.summary ? `${label} · ${entry.summary}` : label;
          button.appendChild(target);

          list.appendChild(button);
        });

        group.appendChild(list);
        section.appendChild(group);
      });

      wikiIndexView.appendChild(section);
      renderWikiStatus();
      return;
    }

    if (isSearchView) {
      const section = document.createElement('section');
      section.className = 'wiki-index-section';

      const sectionHeader = document.createElement('div');
      sectionHeader.className = 'wiki-index-section-header';

      const sectionTitle = document.createElement('h2');
      sectionTitle.className = 'wiki-index-section-title';
      sectionTitle.textContent = INDEX_SECTION_LABELS[wikiState.activeSection] || wikiState.activeSection;
      sectionHeader.appendChild(sectionTitle);

      const sectionCount = document.createElement('p');
      sectionCount.className = 'wiki-index-section-count';
      sectionCount.textContent = `${filtered.length}`;
      sectionHeader.appendChild(sectionCount);

      section.appendChild(sectionHeader);

      const list = document.createElement('div');
      list.className = 'wiki-index-items';

      filtered.forEach((entry) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `wiki-index-entry${entry.isCanonical ? ' is-canonical' : ''}${wikiState.currentSlug === entry.slug ? ' is-active' : ''}`;
        if (button.classList.contains('is-active')) button.setAttribute('aria-current', 'true');
        button.addEventListener('click', () => navigateToWikiItem(entry.slug, { pushHistory: true, trigger: button }));

        const term = document.createElement('span');
        term.className = 'wiki-entry-term';
        term.textContent = entry.term;
        button.appendChild(term);

        const target = document.createElement('span');
        target.className = 'wiki-entry-target';
        target.textContent = entry.summary;
        button.appendChild(target);

        list.appendChild(button);
      });

      section.appendChild(list);
      wikiIndexView.appendChild(section);
      renderWikiStatus();
      return;
    }

    groupIndexEntries(filtered).forEach(([sectionKey, alphaGroups, count]) => {
      const section = document.createElement('section');
      section.className = 'wiki-index-section';

      const sectionHeader = document.createElement('div');
      sectionHeader.className = 'wiki-index-section-header';

      const sectionTitle = document.createElement('h2');
      sectionTitle.className = 'wiki-index-section-title';
      sectionTitle.textContent = INDEX_SECTION_LABELS[sectionKey] || sectionKey;
      sectionHeader.appendChild(sectionTitle);

      const sectionCount = document.createElement('p');
      sectionCount.className = 'wiki-index-section-count';
      sectionCount.textContent = `${count}`;
      sectionHeader.appendChild(sectionCount);

      section.appendChild(sectionHeader);

      alphaGroups.forEach(([letter, entries]) => {
        const group = document.createElement('section');
        group.className = 'wiki-index-group';

        const heading = document.createElement('h3');
        heading.className = 'wiki-index-letter';
        heading.textContent = letter;
        group.appendChild(heading);

        const list = document.createElement('div');
        list.className = 'wiki-index-items';

        entries.forEach((entry) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = `wiki-index-entry${entry.isCanonical ? ' is-canonical' : ''}${wikiState.currentSlug === entry.slug ? ' is-active' : ''}`;
          if (button.classList.contains('is-active')) button.setAttribute('aria-current', 'true');
          button.addEventListener('click', () => navigateToWikiItem(entry.slug, { pushHistory: true, trigger: button }));

          const term = document.createElement('span');
          term.className = 'wiki-entry-term';
          term.textContent = entry.term;
          button.appendChild(term);

          const target = document.createElement('span');
          target.className = 'wiki-entry-target';
          target.textContent = entry.summary;
          button.appendChild(target);

          list.appendChild(button);
        });

        group.appendChild(list);
        section.appendChild(group);
      });

      wikiIndexView.appendChild(section);
    });

    renderWikiStatus();
  }

  // Editorial cross-references, separate from spelling variants and search terms.
  const readingLinks = {
    aarde: ['water', 'natuurverbinding'],
    'aarde-water-lucht-en-vuur': ['aarde', 'water', 'lucht', 'vuur'],
    afstemming: ['instemming', 'vrijheid', 'taalbewustzijn'],
    babylon: ['rainbow-gatherings', 'taalbewustzijn'],
    cirkels: ['afstemming', 'instemming', 'veiligheid'],
    'collectief-trauma': ['collectieve-heling', 'veiligheid'],
    'collectieve-bewustwording': ['cirkels', 'school-van-het-hart'],
    'collectieve-heling': ['collectief-trauma', 'liefde-in-de-praktijk'],
    elementen: ['aarde-water-lucht-en-vuur', 'rainbow-gatherings'],
    focalisers: ['zelfbestuur', 'rainbow-gatherings'],
    instemming: ['afstemming', 'cirkels', 'zelfbestuur'],
    'leren-samenleven': ['levensschool', 'zelfbestuur'],
    levensschool: ['rainbow-gatherings', 'school-van-het-hart'],
    'liefde-in-de-praktijk': ['veiligheid', 'collectieve-heling'],
    lucht: ['elementen', 'natuurverbinding'],
    'magic-hat': ['rainbow-gatherings', 'zelfbestuur'],
    natuurverbinding: ['aarde-water-lucht-en-vuur', 'spel-en-creativiteit'],
    'nieuwe-wereld': ['vereniging', 'wereldvrede'],
    'rainbow-gatherings': ['focalisers', 'magic-hat', 'cirkels'],
    'school-van-het-hart': ['collectieve-bewustwording', 'rainbow-gatherings', 'taalbewustzijn'],
    'spel-en-creativiteit': ['ambacht', 'leren-samenleven'],
    taalbewustzijn: ['afstemming', 'gedachte', 'babylon'],
    veiligheid: ['cirkels', 'vrijheid'],
    verbinding: ['vereniging', 'natuurverbinding'],
    vereniging: ['verbinding', 'nieuwe-wereld'],
    vrijheid: ['zelfbestuur', 'veiligheid'],
    vuur: ['rainbow-gatherings', 'elementen'],
    water: ['focalisers', 'elementen'],
    wereldvrede: ['cirkels', 'taalbewustzijn'],
    zelfbestuur: ['focalisers', 'instemming', 'magic-hat']
  };

  const letterLinks = {
    A: 'BT', B: 'AT', C: 'V', D: 'O', E: 'L', F: 'K', G: 'R', H: 'T',
    I: 'J', J: 'I', K: 'F', L: 'E', M: 'W', N: 'OZ', O: 'NR', P: 'Q',
    Q: 'P', R: 'OX', S: 'M', T: 'ABH', U: 'I', V: 'Y', W: 'M',
    X: 'R', Y: 'V', Z: 'N'
  };

  async function appendDictionaryContext(details, item) {
    const { slug, title, indexType } = item;
    try {
      let response = await fetchContent(`./wiki/generated/external/${encodeURIComponent(slug)}.json`, { cache: 'no-store' });
      if (response.status === 404) {
        const query = new URLSearchParams({ slug, title, indexType });
        response = await fetch(`./api/wiki/external?${query}`);
      }
      if (!response.ok) return;
      const data = await response.json();
      for (const [key, label] of [['intro', 'Internetverklaring'], ['etymology', 'Etymologie']]) {
        const part = data[key];
        if (!part?.text || !part.source?.url?.startsWith('https://')) continue;
        const heading = document.createElement('h3');
        heading.textContent = label;
        const text = document.createElement('p');
        text.textContent = part.text.replace(/^[,; ]+/, '');
        const link = document.createElement('a');
        link.href = part.source.url;
        link.target = '_blank';
        link.setAttribute('aria-description', 'Opent in een nieuw tabblad');
        link.rel = 'noopener noreferrer';
        link.textContent = [part.source.project, part.source.title].filter(Boolean).join(' · ');
        details.append(heading, text, link);
      }
    } catch (error) {
      console.warn('Aanvullende duiding niet beschikbaar', slug, error);
    }
  }

  function renderReading(item, target) {
    const header = document.createElement('header');
    header.className = 'wiki-item-header';
    const title = document.createElement('h2');
    title.className = 'wiki-item-title';
    title.textContent = item.title;
    const summary = document.createElement('p');
    summary.className = 'wiki-item-summary';
    summary.textContent = item.summary;
    header.append(title, summary);
    const article = document.createElement('article');
    article.className = 'wiki-article';
    target.append(header, article);
    if (item.kind === 'source') {
      article.append(renderWikiSourceContent(item));
      return;
    }

    const [content, notes] = item.body.split(/^## Bron\s*$/m);
    const [copy, references = ''] = content.split(/^## Verwijzingen\s*$/m);
    const targets = Array.from(references.matchAll(/\[\[([^\]]+)\]\]/g),
      match => resolveWikiTarget(match[1])?.slug).filter(Boolean);
    article.append(renderMarkdown(copy, { excludeSlug: item.slug, linked: new Set() }));
    const related = item.indexType === 'letter'
      ? Array.from(letterLinks[item.title] || '', letter => 'letter-' + letter.toLowerCase())
      : item.related || readingLinks[item.slug] || targets;
    const letterPaths = {
      meerwaarde: 'BTW', angles: 'LE', angels: 'EL', slachtoffer: 'AL', schepper: 'AL'
    };
    const letters = Array.from(letterPaths[item.slug] || '', c => 'letter-' + c.toLowerCase());
    const list = document.createElement('ul');
    list.className = 'reading-links';
    list.setAttribute('aria-label', 'Verwijzingen');
    for (const slug of new Set([...related, ...letters])) {
      const other = getWikiItem(slug);
      if (!other || slug === item.slug) continue;
      const li = document.createElement('li');
      li.append(createInlineWikiButton(other.title, slug));
      list.append(li);
    }
    const circle = circleGuide.findIndex(guide => guide.words.includes(item.slug));
    if (circle >= 0) {
      const li = document.createElement('li');
      li.append(circleLink(circle + 1));
      list.append(li);
    }
    if (list.childElementCount) article.append(list);

    const context = item.notes || notes?.trim();
    if (!context) return;
    const details = document.createElement('details');
    details.className = 'reading-notes';
    const label = document.createElement('summary');
    label.textContent = 'Duiding';
    details.append(label, renderMarkdown(context, { plain: true, sourceLinks: true }));
    details.addEventListener('toggle', () => {
      if (details.open) appendDictionaryContext(details, item);
    }, { once: true });
    article.append(details);
  }

  function renderWikiReader() {
    wikiItemView.replaceChildren();

    if (wikiState.error) {
      const message = document.createElement('p');
      message.className = 'wiki-empty';
      message.textContent = wikiState.error;
      wikiItemView.appendChild(message);
      return;
    }

    if (!wikiState.currentSlug) {
      const empty = document.createElement('section');
      empty.className = 'wiki-reader-empty';

      const heading = document.createElement('h2');
      heading.textContent = 'Woordenschat';
      empty.appendChild(heading);

      const paragraph = document.createElement('p');
      paragraph.textContent = 'Blader links door letters, woorden en bronteksten. Meerwoordige begrippen zitten in dezelfde woordenlijst. De zoeklaag bovenaan doorzoekt de volledige woordenschat van de School van het Hart.';
      empty.appendChild(paragraph);

      wikiItemView.appendChild(empty);
      return;
    }

    const item = wikiState.itemsBySlug.get(wikiState.currentSlug);
    if (!item) return;

    renderReading(item, wikiItemView);
  }

  function updateWikiHistoryButtons() {
    wikiBackBtn.disabled = wikiState.backStack.length === 0;
    wikiForwardBtn.disabled = wikiState.forwardStack.length === 0;
  }

  function navigateToWikiItem(slug, options = {}) {
    if (!slug) return;

    if (options.pushHistory && wikiState.currentSlug && wikiState.currentSlug !== slug) {
      wikiState.backStack.push(wikiState.currentSlug);
      wikiState.forwardStack = [];
    }

    wikiState.currentSlug = slug;
    if (options.trigger instanceof HTMLElement) {
      lastWikiTrigger = options.trigger;
    }
    renderWikiReader();
    renderWikiIndex();
    updateWikiHistoryButtons();
    focusReading(wikiItemView);
  }

  function goBackInWiki() {
    if (!wikiState.backStack.length) return;
    if (wikiState.currentSlug) wikiState.forwardStack.push(wikiState.currentSlug);
    wikiState.currentSlug = wikiState.backStack.pop();
    renderWikiReader();
    renderWikiIndex();
    updateWikiHistoryButtons();
    focusReading(wikiItemView);
  }

  function goForwardInWiki() {
    if (!wikiState.forwardStack.length) return;
    if (wikiState.currentSlug) wikiState.backStack.push(wikiState.currentSlug);
    wikiState.currentSlug = wikiState.forwardStack.pop();
    renderWikiReader();
    renderWikiIndex();
    updateWikiHistoryButtons();
    focusReading(wikiItemView);
  }

  function getWikiItem(slug) {
    return wikiState.itemsBySlug.get(slug) || null;
  }

  function getAllAlphabetItems() {
    return wikiState.items
      .filter((item) => item.indexType === 'letter')
      .sort((left, right) => collator.compare(left.title, right.title));
  }

  function getAlphabetItems() {
    const letters = getAllAlphabetItems();
    const query = normalizeTerm(alphabetState.query || '');
    if (!query) return letters;
    const queryTerms = query.split(' ').filter(Boolean);
    return letters.filter((item) => {
      const searchText = normalizeTerm(`${item.title} ${item.summary || ''} ${item.body || ''}`);
      return queryTerms.every((term) => searchText.includes(term));
    });
  }

  function syncCollectionNav(activeTarget) {
    document.querySelectorAll('[data-collection-target]').forEach((button) => {
      const isActive = button.getAttribute('data-collection-target') === activeTarget;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function renderAlphabetCircle() {
    alphabetCircle.replaceChildren();
    const letters = getAlphabetItems();
    const shell = document.createElement('div');
    shell.className = 'alphabet-circle';

    const center = document.createElement('div');
    center.className = 'alphabet-circle-center';
    center.textContent = 'ABC';
    center.setAttribute('aria-hidden', 'true');
    shell.appendChild(center);

    if (!letters.length) {
      const empty = document.createElement('p');
      empty.className = 'wiki-empty';
      empty.textContent = 'Geen letters gevonden.';
      alphabetCircle.appendChild(empty);
      return;
    }

    letters.forEach((item, index) => {
      const angle = -90 + (index * 360 / Math.max(letters.length, 1));
      const radians = angle * Math.PI / 180;
      const radius = 41;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `alphabet-letter-node${alphabetState.currentSlug === item.slug ? ' is-active' : ''}`;
      if (button.classList.contains('is-active')) button.setAttribute('aria-current', 'true');
      button.textContent = item.title;
      button.setAttribute('aria-label', `Open letter ${item.title}`);
      button.style.left = `${50 + Math.cos(radians) * radius}%`;
      button.style.top = `${50 + Math.sin(radians) * radius}%`;
      button.addEventListener('click', () => navigateToAlphabetLetter(item.slug, button));
      shell.appendChild(button);
    });

    alphabetCircle.appendChild(shell);
  }

  function renderAlphabetReader() {
    alphabetReader.replaceChildren();
    const letterCount = getAlphabetItems().length;
    alphabetStatus.textContent = alphabetState.currentSlug ? 'Letterbetekenis' : `${letterCount} letters`;
    updateAlphabetToolbarButtons();

    if (!alphabetState.currentSlug) {
      alphabetTitle.textContent = 'Letters';
      const empty = document.createElement('section');
      empty.className = 'wiki-reader-empty';

      const heading = document.createElement('h2');
      heading.textContent = 'Alfabet';
      empty.appendChild(heading);

      const paragraph = document.createElement('p');
      paragraph.textContent = 'Kies een letter uit de cirkel. Elke letter opent een eigen betekenislaag met bronverwijzingen en verbindingen naar woorden, teksten en andere beschrijvingen.';
      empty.appendChild(paragraph);

      alphabetReader.appendChild(empty);
      return;
    }

    const item = getWikiItem(alphabetState.currentSlug);
    if (!item) {
      alphabetState.currentSlug = '';
      renderAlphabetReader();
      return;
    }

    alphabetTitle.textContent = `Letter ${item.title}`;
    renderReading(item, alphabetReader);
  }

  function renderAlphabet() {
    renderAlphabetCircle();
    renderAlphabetReader();
  }

  function setAlphabetCircleCollapsed(collapsed) {
    alphabetState.circleCollapsed = Boolean(collapsed);
    alphabetContent?.classList.toggle('is-alphabet-circle-collapsed', alphabetState.circleCollapsed);
    alphabetCircle?.setAttribute('aria-hidden', alphabetState.circleCollapsed ? 'true' : 'false');
    if ('inert' in alphabetCircle) {
      alphabetCircle.inert = alphabetState.circleCollapsed;
    }
    if (alphabetDirectoryToggleBtn) {
      const label = alphabetState.circleCollapsed ? 'Toon alfabetcirkel' : 'Verberg alfabetcirkel';
      alphabetDirectoryToggleBtn.classList.toggle('is-collapsed', alphabetState.circleCollapsed);
      alphabetDirectoryToggleBtn.setAttribute('aria-expanded', alphabetState.circleCollapsed ? 'false' : 'true');
      alphabetDirectoryToggleBtn.setAttribute('aria-label', label);
      alphabetDirectoryToggleBtn.setAttribute('title', label);
    }
  }

  function navigateAlphabetByStep(step) {
    const letters = getAllAlphabetItems();
    if (!letters.length) return;
    const currentIndex = letters.findIndex((item) => item.slug === alphabetState.currentSlug);
    const nextIndex = currentIndex === -1
      ? (step > 0 ? 0 : letters.length - 1)
      : (currentIndex + step + letters.length) % letters.length;
    navigateToAlphabetLetter(letters[nextIndex].slug, step > 0 ? alphabetForwardBtn : alphabetBackBtn);
  }

  function updateAlphabetToolbarButtons() {
    const hasLetters = getAllAlphabetItems().length > 0;
    if (alphabetBackBtn) alphabetBackBtn.disabled = !hasLetters;
    if (alphabetForwardBtn) alphabetForwardBtn.disabled = !hasLetters;
  }

  function navigateToAlphabetLetter(slug, trigger) {
    if (!slug) return;
    alphabetState.currentSlug = slug;
    if (trigger instanceof HTMLElement) {
      lastAlphabetTrigger = trigger;
    }
    renderAlphabet();
    alphabetReader.scrollTop = 0;
    focusReading(alphabetReader);
  }

  function openCollectionTarget(target, trigger = document.activeElement) {
    if (target === 'letters') {
      openAlphabetModal({ trigger });
      return;
    }

    if (target === 'words') {
      openWordsModal(trigger);
      return;
    }

    if (target === 'texts') {
      openLibraryModal({ trigger });
      return;
    }

    openWikiModal({ trigger, section: 'all' });
  }

  function renderVisionStatus(message) {
    visionBody.replaceChildren();
    const status = document.createElement('p');
    status.className = 'changelog-status';
    status.textContent = message;
    visionBody.appendChild(status);
  }

  function setWikiDirectoryCollapsed(collapsed, options = {}) {
    wikiState.directoryCollapsed = Boolean(collapsed);
    wikiContent.classList.toggle('is-directory-collapsed', wikiState.directoryCollapsed);
    if (wikiShell) {
      wikiShell.classList.toggle('is-directory-collapsed', wikiState.directoryCollapsed);
    }

    if (wikiDirectoryPane) {
      wikiDirectoryPane.setAttribute('aria-hidden', wikiState.directoryCollapsed ? 'true' : 'false');
      if ('inert' in wikiDirectoryPane) {
        wikiDirectoryPane.inert = wikiState.directoryCollapsed;
      }
    }

    if (wikiDirectoryToggleBtn) {
      const label = wikiState.directoryCollapsed ? 'Toon woordenlijst' : 'Verberg woordenlijst';
      wikiDirectoryToggleBtn.classList.toggle('is-collapsed', wikiState.directoryCollapsed);
      wikiDirectoryToggleBtn.setAttribute('aria-expanded', wikiState.directoryCollapsed ? 'false' : 'true');
      wikiDirectoryToggleBtn.setAttribute('aria-label', label);
      wikiDirectoryToggleBtn.setAttribute('title', label);
    }

    if (
      wikiState.directoryCollapsed &&
      document.activeElement instanceof HTMLElement &&
      wikiDirectoryPane &&
      wikiDirectoryPane.contains(document.activeElement)
    ) {
      wikiDirectoryToggleBtn?.focus();
    }

    if (options.persist !== false) {
      try {
        window.localStorage.setItem('svhh-wiki-directory-collapsed-v2', wikiState.directoryCollapsed ? 'true' : 'false');
      } catch (error) {
        // Ignore storage issues and keep the in-memory preference.
      }
    }
  }

  function ensureWikiDirectoryOpen(options = {}) {
    if (!wikiState.directoryCollapsed) return;
    setWikiDirectoryCollapsed(false, options);
  }

  function setLibrarySourcesCollapsed(collapsed, options = {}) {
    libraryState.sourcesCollapsed = Boolean(collapsed);
    if (libraryContent) {
      libraryContent.classList.toggle('is-source-list-collapsed', libraryState.sourcesCollapsed);
    }
    if (libraryShell) {
      libraryShell.classList.toggle('is-source-list-collapsed', libraryState.sourcesCollapsed);
    }
    if (librarySourceList) {
      librarySourceList.setAttribute('aria-hidden', libraryState.sourcesCollapsed ? 'true' : 'false');
      if ('inert' in librarySourceList) {
        librarySourceList.inert = libraryState.sourcesCollapsed;
      }
    }
    if (librarySourceToggleBtn) {
      const label = libraryState.sourcesCollapsed ? 'Toon bronnenlijst' : 'Verberg bronnenlijst';
      librarySourceToggleBtn.classList.toggle('is-collapsed', libraryState.sourcesCollapsed);
      librarySourceToggleBtn.setAttribute('aria-expanded', libraryState.sourcesCollapsed ? 'false' : 'true');
      librarySourceToggleBtn.setAttribute('aria-label', label);
      librarySourceToggleBtn.setAttribute('title', label);
    }
    if (
      libraryState.sourcesCollapsed &&
      document.activeElement instanceof HTMLElement &&
      librarySourceList &&
      librarySourceList.contains(document.activeElement)
    ) {
      librarySourceToggleBtn?.focus();
    }
    if (options.persist !== false) {
      try {
        window.localStorage.setItem('svhh-library-sources-collapsed-v1', libraryState.sourcesCollapsed ? 'true' : 'false');
      } catch (error) {
        // Ignore storage issues and keep the in-memory preference.
      }
    }
  }

  async function renderVisionBody() {
    try {
      const [response, markdown] = await Promise.all([
        fetchContent('./docs/hart.md', { cache: 'no-store' }), loadVisionText(), loadWikiData()
      ]);
      if (!response.ok) throw new Error(response.status);
      const article = document.createElement('div');
      article.className = 'vision-copy';
      article.append(renderMarkdown(await response.text(), { linked: new Set() }));
      const original = disclosure('Volledige visietekst');
      original.append(renderMarkdown(stripLeadingTitleHeading(markdown, 'School van het Hart')));
      const notes = disclosure('Duiding');
      const origin = disclosure('Hoe het begon');
      origin.append(renderMarkdown([
        'Rond zijn vijftiende stelde de initiatiefnemer zich drie vragen over zijn bestaan en de wereld om hem heen. De precieze formuleringen ontbreken nog.',
        'In 1996 volgde een spiritueel ontwaken. In 1997 ontmoette hij in Antwerpen Valianth, de schrijver van Excalibur. Ze gingen samen wonen en werken rond taalbewustzijn. In de terugblik komen ook de ABC-hartcode en een onafgewerkt boek over taalbewustzijn ter sprake.',
        'Vanaf 2000 was een Antwerps herenhuis een dertiental jaar lang een woongemeenschap en een spiritueel centrum. In 2005 organiseerde hij met twee anderen de eerste Belgische Rainbow Gathering.',
        'De twaalf punten rond het hart koos hij in juli samen met Sigrid.'
      ].join('\n\n'), { plain: true }));
      notes.append(origin, original);
      visionBody.replaceChildren(article, circleNavigation([[1, 'Eerste']]), notes);
      visionModal.querySelector('.modal-card').scrollTop = 0;
    } catch (error) {
      renderVisionStatus('Het verhaal kon niet geladen worden. Herlaad de pagina.');
    }
  }

  function renderLibrarySourceList() {
    librarySourceList.replaceChildren();
    const query = normalizeTerm(libraryState.query || '');
    const queryTerms = query.split(' ').filter(Boolean);
    const visibleSources = queryTerms.length
      ? libraryState.sources.filter((source) => {
          const searchText = normalizeTerm(`${source.title || ''} ${source.summary || ''} ${source.kind || ''}`);
          return queryTerms.every((term) => searchText.includes(term));
        })
      : libraryState.sources;

    const heading = document.createElement('div');
    heading.className = 'library-source-list-heading wiki-index-section-header';

    const headingTitle = document.createElement('h2');
    headingTitle.className = 'wiki-index-section-title';
    headingTitle.textContent = 'Bibliotheek';
    heading.appendChild(headingTitle);

    const headingCount = document.createElement('p');
    headingCount.className = 'wiki-index-section-count';
    headingCount.textContent = `${visibleSources.length}`;
    heading.appendChild(headingCount);

    librarySourceList.appendChild(heading);

    if (!visibleSources.length) {
      const empty = document.createElement('p');
      empty.className = 'wiki-empty';
      empty.textContent = 'Geen teksten gevonden.';
      librarySourceList.appendChild(empty);
      return;
    }

    visibleSources.forEach((source) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `library-source-card${libraryState.currentSlug === source.slug ? ' is-active' : ''}`;
      if (button.classList.contains('is-active')) button.setAttribute('aria-current', 'true');
      button.addEventListener('click', () => {
        const shouldResetReaderScroll = libraryState.currentSlug !== source.slug;
        if (shouldResetReaderScroll) libraryState.zoom = 1;
        libraryState.currentSlug = source.slug;
        libraryState.currentPage = source.kind === 'pdf' ? 1 : 1;
        renderLibrary({ resetReaderScroll: shouldResetReaderScroll });
        focusReading(libraryReader);
      });

      const title = document.createElement('span');
      title.className = 'library-source-title';
      title.textContent = source.title;
      button.appendChild(title);

      const meta = document.createElement('span');
      meta.className = 'library-source-meta';
      meta.textContent = source.kind === 'pdf' ? `${source.pageCount} scanpagina's` : 'Leesartikel';
      button.appendChild(meta);

      librarySourceList.appendChild(button);
    });
  }

  function navigateLibraryPage(source, pageNumber) {
    if (!source || source.kind !== 'pdf') return;
    const nextPage = clampPage(source, pageNumber);
    if (nextPage === libraryState.currentPage) return;
    libraryState.currentPage = nextPage;
    renderLibrary({resetReaderScroll: true});
    focusReading(libraryReader);
  }

  function updateLibraryToolbarButtons(source) {
    const hasPages = Boolean(source && source.kind === 'pdf');
    if (libraryBackBtn) {
      libraryBackBtn.disabled = !hasPages || libraryState.currentPage <= 1;
    }
    if (libraryForwardBtn) {
      libraryForwardBtn.disabled = !hasPages || libraryState.currentPage >= source.pageCount;
    }
  }

  function formatLibraryZoom() {
    return `${Math.round(libraryState.zoom * 100)}%`;
  }

  function setLibraryZoom(zoom) {
    const nextZoom = Math.min(libraryZoomMax, Math.max(libraryZoomMin, Number(zoom) || 1));
    if (Math.abs(nextZoom - libraryState.zoom) < 0.001) return;
    const index = [...libraryPageControls.querySelectorAll('button')].indexOf(document.activeElement);
    libraryState.zoom = nextZoom;
    renderLibrary();
    const control = libraryPageControls.querySelectorAll('button')[index];
    if (control && !control.disabled) control.focus();
    else focusReading(libraryReader);
    announce(libraryModal, 'Zoom ' + formatLibraryZoom());
  }

  function sizeZoomedRotatedPage(frame, image) {
    if (!frame || !image || !image.naturalWidth || !image.naturalHeight) return;
    const wrap = frame.closest('.library-page-image-wrap');
    const availableHeight = Math.max(220, (wrap?.clientHeight || window.innerHeight * 0.7) - 36);
    const rotatedHeight = availableHeight * libraryState.zoom;
    const rotatedWidth = rotatedHeight * (image.naturalHeight / image.naturalWidth);
    frame.style.width = `${rotatedWidth}px`;
    frame.style.height = `${rotatedHeight}px`;
    image.style.width = `${rotatedHeight}px`;
    image.style.height = 'auto';
  }

  function renderLibraryPageControls(source) {
    libraryPageControls.replaceChildren();
    const hasPageControls = Boolean(source && source.kind === 'pdf');
    if (librarySecondaryToolbar) {
      librarySecondaryToolbar.classList.toggle('is-empty', !hasPageControls);
    }
    if (!hasPageControls) return;

    const previous = document.createElement('button');
    previous.type = 'button';
    previous.className = 'library-page-btn library-page-toolbar-btn';
    previous.textContent = '←';
    previous.setAttribute('aria-label', 'Vorige pagina');
    previous.disabled = libraryState.currentPage <= 1;
    previous.addEventListener('click', () => navigateLibraryPage(source, libraryState.currentPage - 1));

    const indicator = document.createElement('span');
    indicator.className = 'library-page-indicator';
    indicator.textContent = `van ${source.pageCount}`;

    const jumpControl = document.createElement('div');
    jumpControl.className = 'library-page-jump';
    jumpControl.setAttribute('role', 'group');
    jumpControl.setAttribute('aria-label', 'Paginanummer kiezen');

    const jumpLabel = document.createElement('span');
    jumpLabel.className = 'library-page-jump-label';
    jumpLabel.textContent = 'Pagina';
    jumpControl.appendChild(jumpLabel);

    const jumpInput = document.createElement('input');
    jumpInput.className = 'library-page-jump-input';
    jumpInput.type = 'text';
    jumpInput.inputMode = 'numeric';
    jumpInput.pattern = '[0-9]*';
    jumpInput.value = String(libraryState.currentPage);
    jumpInput.setAttribute('aria-label', `Paginanummer tussen 1 en ${source.pageCount}`);
    jumpControl.appendChild(jumpInput);

    jumpControl.appendChild(indicator);

    const jumpToInputPage = () => {
      if (!jumpInput.value.trim()) {
        jumpInput.value = String(libraryState.currentPage);
        return;
      }
      const nextPage = clampPage(source, jumpInput.value);
      if (nextPage === libraryState.currentPage) {
        jumpInput.value = String(libraryState.currentPage);
        return;
      }
      navigateLibraryPage(source, nextPage);
    };

    jumpInput.addEventListener('input', () => {
      jumpInput.value = jumpInput.value.replace(/\D/g, '');
    });

    const jump = document.createElement('button');
    jump.type = 'button';
    jump.textContent = 'Ga';
    jump.className = 'library-page-btn library-page-jump-btn';
    jump.setAttribute('aria-label', 'Ga naar de ingevulde pagina');
    jump.addEventListener('click', jumpToInputPage);
    jumpControl.append(jump);
    jumpInput.setAttribute('aria-description', 'Druk op Enter om naar die pagina te gaan.');
    jumpInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        jumpToInputPage();
      }
    });

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'library-page-btn library-page-toolbar-btn';
    next.textContent = '→';
    next.setAttribute('aria-label', 'Volgende pagina');
    next.disabled = libraryState.currentPage >= source.pageCount;
    next.addEventListener('click', () => navigateLibraryPage(source, libraryState.currentPage + 1));

    const zoomControls = document.createElement('div');
    zoomControls.className = 'library-zoom-controls';
    zoomControls.inert = showText;
    zoomControls.setAttribute('role', 'group');
    zoomControls.setAttribute('aria-label', 'Paginazoom');

    const zoomOut = document.createElement('button');
    zoomOut.type = 'button';
    zoomOut.className = 'library-page-btn library-zoom-btn';
    zoomOut.textContent = '-';
    zoomOut.setAttribute('aria-label', 'Zoom uit');
    zoomOut.disabled = libraryState.zoom <= libraryZoomMin;
    zoomOut.addEventListener('click', () => setLibraryZoom(libraryState.zoom - libraryZoomStep));

    const zoomReset = document.createElement('button');
    zoomReset.type = 'button';
    zoomReset.className = 'library-zoom-reset';
    zoomReset.textContent = formatLibraryZoom();
    zoomReset.setAttribute('aria-label', 'Herstel zoom naar 100%');
    zoomReset.disabled = Math.abs(libraryState.zoom - 1) < 0.001;
    zoomReset.addEventListener('click', () => setLibraryZoom(1));

    const zoomIn = document.createElement('button');
    zoomIn.type = 'button';
    zoomIn.className = 'library-page-btn library-zoom-btn';
    zoomIn.textContent = '+';
    zoomIn.setAttribute('aria-label', 'Zoom in');
    zoomIn.disabled = libraryState.zoom >= libraryZoomMax;
    zoomIn.addEventListener('click', () => setLibraryZoom(libraryState.zoom + libraryZoomStep));

    zoomControls.append(zoomOut, zoomReset, zoomIn);
    libraryPageControls.append(previous, jumpControl, next, zoomControls);
  }

  function renderLibraryArticle(source) {
    const shell = document.createElement('article');
    shell.className = 'library-article-shell';

    if (Array.isArray(source.tableOfContents) && source.tableOfContents.length > 1) {
      const nav = document.createElement('nav');
      nav.className = 'library-article-toc';
      nav.setAttribute('aria-label', 'Inhoudsopgave');
      source.tableOfContents.slice(0, 12).forEach((entry) => {
        const link = document.createElement('a');
        link.href = `#${entry.id}`;
        link.textContent = entry.title;
        nav.appendChild(link);
      });
      shell.appendChild(nav);
    }

    const article = document.createElement('div');
    article.className = 'library-article';
    article.innerHTML = source.articleHtml || '<p>Deze bron kon nog niet als artikel geladen worden.</p>';
    shell.appendChild(article);
    return shell;
  }

  let bookTexts;
  let showText = false;
  function pageText(source, number, preview = false) {
    const details = disclosure('Tekstversie van pagina ' + number);
    details.classList.add('book-text');
    const heading = document.createElement('h2');
    heading.textContent = source.title + ', pagina ' + number + ' van ' + source.pageCount;
    const note = document.createElement('p');
    note.textContent = 'Deze leesversie combineert tekstherkenning en handmatige beschrijvingen. Woorden en leesvolgorde kunnen afwijken. Niet alle illustraties zijn beschreven.';
    const content = document.createElement('div');
    content.textContent = 'Tekst wordt geladen…';
    details.append(heading, note, content);
    if (!preview) {
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label', 'Blader door de tekstversie');
      for (const step of [-1, 1]) {
        const target = number + step;
        if (target < 1 || target > source.pageCount) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'wiki-inline-link';
        button.textContent = (step < 0 ? 'Vorige pagina' : 'Volgende pagina') + ' (' + target + ')';
        button.addEventListener('click', () => navigateLibraryPage(source, target));
        nav.append(button);
      }
      details.append(nav);
    }
    details.open = showText && !preview;
    details.addEventListener('toggle', () => {
      if (!preview && details.isConnected) {
        showText = details.open;
        libraryPageControls.querySelector('.library-zoom-controls')?.toggleAttribute('inert', showText);
      }
    });
    bookTexts ||= fetchContent('./assets/library/page-text.json').then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    });
    bookTexts.then(books => {
      const text = books[source.slug][number];
      content.replaceChildren();
      for (const block of text.split(/\n\s*\n/)) {
        const paragraph = document.createElement('p');
        paragraph.textContent = block;
        content.append(paragraph);
      }
    }).catch(() => {
      bookTexts = null;
      content.setAttribute('role','alert');
      content.textContent = 'De tekst kon niet worden geladen. Open de pagina opnieuw om het nog eens te proberen.';
    });
    return details;
  }

  function renderLibraryPage(source) {
    const stage = document.createElement('div');
    stage.className = 'library-page-stage';

    const previous = document.createElement('button');
    previous.type = 'button';
    previous.className = 'library-page-btn library-page-turn-btn library-page-turn-prev';
    previous.textContent = '←';
    previous.setAttribute('aria-label', 'Vorige pagina');
    previous.disabled = libraryState.currentPage <= 1;
    previous.addEventListener('click', () => navigateLibraryPage(source, libraryState.currentPage - 1));
    stage.appendChild(previous);

    const wrap = document.createElement('div');
    wrap.className = `library-page-image-wrap${libraryState.zoom > 1 ? ' is-zoomed' : ''}`;
    wrap.style.setProperty('--library-page-zoom', String(libraryState.zoom));
    const zoomFrame = document.createElement('div');
    zoomFrame.className = 'library-page-zoom-frame';
    const image = createLibraryPageImage(source, libraryState.currentPage, 'eager');
    const rotation = getLibraryPageRotation(source, libraryState.currentPage);
    if (libraryState.zoom > 1 && rotation) {
      const rotatedFrame = document.createElement('div');
      rotatedFrame.className = 'library-page-rotated-frame';
      rotatedFrame.appendChild(image);
      image.addEventListener('load', () => sizeZoomedRotatedPage(rotatedFrame, image), { once: true });
      if (image.complete) sizeZoomedRotatedPage(rotatedFrame, image);
      zoomFrame.appendChild(rotatedFrame);
    } else {
      zoomFrame.appendChild(image);
    }
    wrap.appendChild(zoomFrame);
    stage.appendChild(wrap);

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'library-page-btn library-page-turn-btn library-page-turn-next';
    next.textContent = '→';
    next.setAttribute('aria-label', 'Volgende pagina');
    next.disabled = libraryState.currentPage >= source.pageCount;
    next.addEventListener('click', () => navigateLibraryPage(source, libraryState.currentPage + 1));
    stage.appendChild(next);

    preloadNearbyLibraryPages(source, libraryState.currentPage);
    return stage;
  }

  function renderLibrary(options = {}) {
    libraryReader.replaceChildren();
    renderLibrarySourceList();

    const source = getLibrarySource(libraryState.currentSlug) || libraryState.sources[0];
    if (!source) {
      const empty = document.createElement('p');
      empty.className = 'wiki-empty';
      empty.textContent = libraryState.error || 'Geen bibliotheekbronnen gevonden.';
      libraryReader.appendChild(empty);
      renderLibraryPageControls(null);
      updateLibraryToolbarButtons(null);
      if (options.resetReaderScroll) libraryReader.scrollTop = 0;
      return;
    }

    libraryState.currentSlug = source.slug;
    libraryState.currentPage = source.kind === 'pdf' ? clampPage(source, libraryState.currentPage) : 1;
    renderLibraryPageControls(source);
    updateLibraryToolbarButtons(source);

    if (source.kind === 'pdf') {
      libraryReader.append(pageText(source, libraryState.currentPage), renderLibraryPage(source));
      announce(libraryModal, source.title + ', pagina ' + libraryState.currentPage + ' van ' + source.pageCount);
      if (options.resetReaderScroll) libraryReader.scrollTop = 0;
      return;
    }

    libraryReader.appendChild(renderLibraryArticle(source));
    if (options.resetReaderScroll) libraryReader.scrollTop = 0;
  }

  function renderSourcePreview(source, pageNumber) {
    sourcePreviewBody.replaceChildren();
    sourcePreviewTitle.textContent = source.title;
    sourcePreviewMeta.textContent = `Pagina ${pageNumber} / ${source.pageCount}`;
    sourcePreviewBody.appendChild(pageText(source, pageNumber, true));
    sourcePreviewBody.appendChild(createLibraryPageImage(source, pageNumber, 'eager'));
  }

  function closeLibraryModal(options = {}) {
    dismiss(libraryModal, options, lastLibraryTrigger || libraryTrigger);
  }

  async function openLibraryModal(options = {}) {
    await loadLibraryCatalog();
    closeConceptModal({ restoreFocus: false });
    closeChangelogModal({ restoreFocus: false });
    closeVisionModal({ restoreFocus: false });
    closeWikiModal({ restoreFocus: false });
    closeAlphabetModal({ restoreFocus: false });
    closeSourcePagePreview({ restoreFocus: false });

    if (options.trigger instanceof HTMLElement) {
      lastLibraryTrigger = options.trigger;
    }

    if (librarySearchInput) {
      librarySearchInput.value = libraryState.query;
    }
    setLibrarySourcesCollapsed(false, { persist: false });
    const source = getLibrarySource(options.sourceSlug) || libraryState.sources[0];
    libraryState.currentSlug = source ? source.slug : '';
    libraryState.currentPage = source && source.kind === 'pdf' ? clampPage(source, options.pageNumber || 1) : 1;
    libraryState.zoom = 1;
    renderLibrary({ resetReaderScroll: true });

    libraryModal.classList.add('open');
    libraryModal.setAttribute('aria-hidden', 'false');
    syncCollectionNav('texts');
    updateBodyScrollLock();
    if (options.sourceSlug) focusReading(libraryReader);
    else librarySearchInput.focus();
  }

  function getCurrentLibrarySource() {
    return getLibrarySource(libraryState.currentSlug);
  }

  function shouldHandleLibrarySwipe(event) {
    if (!libraryModal.classList.contains('open')) return false;
    if (!window.matchMedia('(max-width: 760px)').matches) return false;
    if (event.pointerType && event.pointerType !== 'touch') return false;
    const source = getCurrentLibrarySource();
    return Boolean(source && source.kind === 'pdf');
  }

  function startLibrarySwipe(event) {
    if (!shouldHandleLibrarySwipe(event)) return;
    libraryState.swipeTracking = true;
    libraryState.swipeStartX = event.clientX;
    libraryState.swipeStartY = event.clientY;
  }

  function finishLibrarySwipe(event) {
    if (!libraryState.swipeTracking) return;
    libraryState.swipeTracking = false;
    if (!shouldHandleLibrarySwipe(event)) return;
    const deltaX = event.clientX - libraryState.swipeStartX;
    const deltaY = event.clientY - libraryState.swipeStartY;
    if (Math.abs(deltaX) < 55 || Math.abs(deltaX) < Math.abs(deltaY) * 1.35) return;
    const source = getCurrentLibrarySource();
    if (!source) return;
    navigateLibraryPage(source, libraryState.currentPage + (deltaX < 0 ? 1 : -1));
  }

  function closeSourcePagePreview(options = {}) {
    dismiss(sourcePagePreviewModal, options, lastSourcePreviewTrigger);
  }

  async function openSourcePagePreview(sourceSlug, pageNumber, trigger = document.activeElement) {
    await loadLibraryCatalog();
    const source = getLibrarySource(sourceSlug);
    if (!source || source.kind !== 'pdf') return;

    const page = clampPage(source, pageNumber);
    sourcePreviewState.sourceSlug = source.slug;
    sourcePreviewState.pageNumber = page;
    lastSourcePreviewTrigger = trigger instanceof HTMLElement ? trigger : null;
    renderSourcePreview(source, page);

    sourcePagePreviewModal.classList.add('open');
    sourcePagePreviewModal.setAttribute('aria-hidden', 'false');
    updateBodyScrollLock();
    focusReading(sourcePagePreviewModal);
  }

  function renderWikiSourceContent(item) {
    const source = getLibrarySource(item.slug);

    if (!source && !libraryState.loaded && !libraryState.loading) {
      loadLibraryCatalog().then(() => {
        if (wikiState.currentSlug === item.slug) renderWikiReader();
      }).catch(() => {
        if (wikiState.currentSlug === item.slug) renderWikiReader();
      });
    }

    if (!source) {
      const loading = document.createElement('p');
      loading.className = 'wiki-empty';
      loading.textContent = libraryState.error || 'Bibliotheekweergave wordt geladen...';
      return loading;
    }

    if (source.kind === 'pdf') {
      const card = document.createElement('section');
      card.className = 'wiki-source-card';

      const heading = document.createElement('h3');
      heading.textContent = source.title;
      card.appendChild(heading);

      const summary = document.createElement('p');
      summary.textContent = 'In de bibliotheek kun je op elke pagina de tekstversie uitklappen. Met de knoppen onder de tekst blader je verder in het boek.';
      card.appendChild(summary);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wiki-source-card-btn';
      button.textContent = 'Open in bibliotheek';
      button.addEventListener('click', () => openLibraryModal({ sourceSlug: source.slug, pageNumber: 1, trigger: button }));
      card.appendChild(button);
      return card;
    }

    const shell = document.createElement('article');
    shell.className = 'wiki-source-article-shell';
    shell.appendChild(renderLibraryArticle(source));
    return shell;
  }

  // Cirkel 1 staat op één uur, cirkel 12 bovenaan.
  const circleGuide = [
    { words: ['vervreemding', 'totale-revisie'] },
    { words: ['school', 'perspectief', 'angles', 'angels', 'innerlijke-autoriteit', 'bereidheid', 'meerwaarde', 'eenheid'] },
    { words: ['natuurdomein', 'biodiversiteit', 'permacultuur'] },
    { words: ['gedeelde-grond', 'vrije-bijdrage'] },
    { words: ['kennis', 'kruisbestuiving', 'slachtoffer', 'schepper'] },
    { words: ['hoofdkwartier'] },
    { words: ['taalbewustzijn', 'babylonische-spraakverwarring'] },
    { words: ['cirkels', 'piramide', 'spiraal', 'consensus', 'shanti-senna'] },
    { words: ['magic-hat', 'open-boekhouding'] },
    { words: ['zelfbestuur', 'focalisers'] },
    { words: ['filter', 'seedcamp', 'vortex-van-liefde', 'facilitators'] },
    { words: ['lichaam', 'spel-en-creativiteit', 'holistisch-gezondheidscentrum'] }
  ];

  function circleLink(number, label) {
    const target = concepts[number - 1];
    const button = document.createElement('button');
    button.className = 'wiki-inline-link';
    button.type = 'button';
    button.textContent = label || `Cirkel ${number} · ${target.title}`;
    button.addEventListener('click', () => openConceptModal(target, tokens[number - 1].button));
    return button;
  }

  function disclosure(label) {
    const details = document.createElement('details');
    details.className = 'reading-notes';
    const summary = document.createElement('summary');
    summary.textContent = label;
    details.append(summary);
    return details;
  }

  function circleNavigation(targets) {
    const nav = document.createElement('nav');
    nav.className = 'circle-nav';
    nav.setAttribute('aria-label', 'Blader door de cirkels');
    for (const [target, direction] of targets) {
      const button = circleLink(target, String(target));
      const digit = document.createElement('span');
      digit.textContent = String(target);
      button.replaceChildren(digit);
      button.title = `${direction} cirkel · ${target}. ${concepts[target - 1].title}`;
      button.setAttribute('aria-label', button.title);
      nav.append(button);
    }
    return nav;
  }

  let readingMode = 'brief';
  function renderConceptBody(item) {
    const number = concepts.indexOf(item) + 1;
    const edition = versions[number-1];
    const modes = document.createElement('div');
    modes.className = 'reading-modes';
    modes.setAttribute('role','group');
    modes.setAttribute('aria-label','Leesversie');
    for (const [mode, label] of [['brief','Kort'], ['original','Stefaan'], ['ai','AI-synthese']]) {
      const button = document.createElement('button');
      button.textContent = label;
      button.dataset.mode = mode;
      button.setAttribute('aria-pressed',String(mode===readingMode));
      button.onclick = () => {
        readingMode = mode;
        renderConceptBody(item);
        modalBody.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        modal.querySelector('.modal-card').scrollTop = 0;
      };
      modes.append(button);
    }
    modalShort.hidden = true;
    modalBody.replaceChildren(modes);
    const copy = document.createElement('section');
    copy.className = 'edition';
    modalBody.append(copy);
    if (readingMode === 'original') {
      const transcript = document.createElement('p');
      transcript.className = 'transcript';
      for (const [i,part] of edition.original.replace(/^## /,'').split('**').entries()) {
        const node = document.createElement(i%2 ? 'strong' : 'span');
        node.textContent = part;
        transcript.append(node);
      }
      copy.append(transcript);
    } else if (readingMode === 'brief') {
      copy.append(renderMarkdown(edition.brief,{excludeSlug:slugify(item.title),linked:new Set()}));
    } else {
      copy.append(renderMarkdown(item.short,{plain:true}));
      renderLongText(item,number);
      return;
    }
    modalBody.append(circleNavigation([[number===1?12:number-1,'Vorige'],[number===12?1:number+1,'Volgende']]));
  }

  function renderLongText(item,number) {

    const options = { excludeSlug: slugify(item.title), linked: new Set() };
    for (const section of item.sections) {
      const block = document.createElement('section');
      const heading = document.createElement('h3');
      heading.textContent = section.title;
      block.append(heading);
      for (const paragraph of section.paragraphs) {
        const text = document.createElement('p');
        appendInlineContent(text, paragraph, options);
        block.append(text);
      }
      modalBody.append(block);
    }
    const prev = number === 1 ? concepts.length : number - 1;
    const next = number === concepts.length ? 1 : number + 1;
    const nav = circleNavigation([[prev, 'Vorige'], [next, 'Volgende']]);
    const notes = disclosure('Duiding');
    if (item.note) notes.append(renderMarkdown(item.note, { plain: true }));
    if ([6, 11].includes(number) && getWikiItem('svhh-basisdoc-bron')) {
      notes.append(createInlineWikiButton('SvHH basisdocument', 'svhh-basisdoc-bron'));
    }
    modalBody.append(nav);
    if (notes.childElementCount > 1) modalBody.append(notes);
  }

  function closeConceptModal(options = {}) {
    dismiss(modal, options, lastConceptTrigger);
  }

  function openConceptModal(item, trigger = document.activeElement) {
    closeChangelogModal({ restoreFocus: false });
    closeVisionModal({ restoreFocus: false });
    closeWikiModal({ restoreFocus: false });
    closeAlphabetModal({ restoreFocus: false });
    closeLibraryModal({ restoreFocus: false });
    closeSourcePagePreview({ restoreFocus: false });
    lastConceptTrigger = trigger instanceof HTMLElement ? trigger : null;
    modal.classList.add('open', item.group);
    modal.classList.remove(item.group === 'wat' ? 'hoe' : 'wat');
    modal.setAttribute('aria-hidden', 'false');
    modalTitle.textContent = item.title;
    modalGroup.textContent = 'Cirkel ' + (concepts.indexOf(item) + 1);
    modal.querySelector('.modal-card').scrollTop = 0;
    readingMode = 'brief';
    renderConceptBody(item);
    if (!wikiState.loaded && !wikiState.loading) {
      loadWikiData().then(() => {
        if (modal.classList.contains('open') && modalTitle.textContent === item.title) {
          renderConceptBody(item);
        }
      });
    } else if (wikiState.loading) {
      wikiState.loading.then(() => {
        if (modal.classList.contains('open') && modalTitle.textContent === item.title) {
          renderConceptBody(item);
        }
      });
    }
    updateBodyScrollLock();
    focusReading(modal);
  }

  function closeChangelogModal(options = {}) {
    dismiss(changelogModal, options, versionTrigger);
  }

  function openChangelogModal() {
    closeConceptModal({ restoreFocus: false });
    closeVisionModal({ restoreFocus: false });
    closeWikiModal({ restoreFocus: false });
    closeAlphabetModal({ restoreFocus: false });
    closeLibraryModal({ restoreFocus: false });
    closeSourcePagePreview({ restoreFocus: false });
    changelogModal.classList.add('open');
    changelogModal.setAttribute('aria-hidden', 'false');
    updateBodyScrollLock();
    closeChangelogBtn.focus();
  }

  function openHomeView() {
    closeConceptModal({ restoreFocus: false });
    closeChangelogModal({ restoreFocus: false });
    closeVisionModal({ restoreFocus: false });
    closeWikiModal({ restoreFocus: false });
    closeAlphabetModal({ restoreFocus: false });
    closeLibraryModal({ restoreFocus: false });
    closeSourcePagePreview({ restoreFocus: false });
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    homeTrigger.focus();
  }

  function closeVisionModal(options = {}) {
    dismiss(visionModal, options, lastVisionTrigger);
  }

  async function openVisionModal(trigger = document.activeElement) {
    lastVisionTrigger = trigger instanceof HTMLElement ? trigger : null;
    closeConceptModal({ restoreFocus: false });
    closeChangelogModal({ restoreFocus: false });
    closeWikiModal({ restoreFocus: false });
    closeAlphabetModal({ restoreFocus: false });
    closeLibraryModal({ restoreFocus: false });
    closeSourcePagePreview({ restoreFocus: false });
    visionModal.classList.add('open');
    visionModal.setAttribute('aria-hidden', 'false');
    updateBodyScrollLock();
    focusReading(visionModal);
    renderVisionStatus('Het verhaal wordt geladen…');
    await renderVisionBody();
  }

  function closeWikiModal(options = {}) {
    dismiss(wikiModal, options, lastWikiTrigger || wikiTrigger);
  }

  function closeAlphabetModal(options = {}) {
    dismiss(alphabetModal, options, lastAlphabetTrigger || alphabetTrigger);
  }

  async function openAlphabetModal(options = {}) {
    await loadWikiData();
    closeConceptModal({ restoreFocus: false });
    closeChangelogModal({ restoreFocus: false });
    closeVisionModal({ restoreFocus: false });
    closeWikiModal({ restoreFocus: false });
    closeLibraryModal({ restoreFocus: false });
    closeSourcePagePreview({ restoreFocus: false });

    if (options.trigger instanceof HTMLElement) {
      lastAlphabetTrigger = options.trigger;
    }

    if (alphabetSearchInput) {
      alphabetSearchInput.value = alphabetState.query;
    }
    alphabetState.currentSlug = options.slug || '';
    renderAlphabet();

    alphabetModal.classList.add('open');
    alphabetModal.setAttribute('aria-hidden', 'false');
    syncCollectionNav('letters');
    updateBodyScrollLock();
    if (options.slug) focusReading(alphabetReader);
    else alphabetSearchInput.focus();
  }

  function openWordsModal(trigger = document.activeElement) {
    openWikiModal({ trigger, section: 'word' });
  }

  async function openWikiModal(options = {}) {
    await loadWikiData();
    closeConceptModal({ restoreFocus: false });
    closeChangelogModal({ restoreFocus: false });
    closeVisionModal({ restoreFocus: false });
    closeAlphabetModal({ restoreFocus: false });
    closeLibraryModal({ restoreFocus: false });
    closeSourcePagePreview({ restoreFocus: false });

    wikiState.activeSection = options.section || (options.slug ? wikiState.activeSection : 'all');
    if (!options.slug) {
      wikiState.query = '';
      wikiSearchInput.value = '';
      setWikiDirectoryCollapsed(false, { persist: false });
    }

    wikiModal.classList.add('open');
    wikiModal.setAttribute('aria-hidden', 'false');
    syncCollectionNav(wikiState.activeSection === 'word' ? 'words' : 'all');
    updateBodyScrollLock();

    if (options.trigger instanceof HTMLElement) {
      lastWikiTrigger = options.trigger;
    }

    if (options.slug) {
      navigateToWikiItem(options.slug, { pushHistory: options.pushHistory !== false, trigger: options.trigger });
    } else {
      renderWikiReader();
      renderWikiIndex();
      updateWikiHistoryButtons();
    }

    if (options.slug) focusReading(wikiItemView);
    else wikiSearchInput.focus();
  }

  async function initializeWiki() {
    await loadWikiData();
    renderWikiIndex();
    renderWikiReader();
    renderAlphabet();
    updateWikiHistoryButtons();
  }

  let restoringReading = false;
  function watchVersion() {
    const version = defaultVersion;
    const key = 'svhh-reading-position';
    async function restore() {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      sessionStorage.removeItem(key);
      if (!saved || saved.version !== version) return;
      restoringReading = true;
      const token = tokens[saved.index];
      if (token) {
        await loadWikiData();
        openConceptModal(token.item, token.button);
        if (saved.mode) { readingMode=saved.mode; renderConceptBody(token.item); }
      } else {
        await openVisionModal(document.querySelector('.heart-wrap'));
      }
      const root = token ? modal : visionModal;
      for (const summary of root.querySelectorAll('details > summary')) {
        if (saved.expanded.includes(summary.textContent)) summary.parentElement.open = true;
      }
      const card = root.querySelector('.modal-card');
      const scroll = () => { card.scrollTop = saved.top; };
      scroll();
      // Uitklapbare bronnen kunnen nog na de eerste render binnenkomen.
      if (card.scrollTop < saved.top - 1) {
        const observer = new MutationObserver(scroll);
        observer.observe(card, { childList: true, subtree: true });
        setTimeout(() => observer.disconnect(), 2000);
      }
    }

    let pending = false;
    async function check() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const probe = local ? './index.html' : './release.json';
        const response = await fetch(probe + '?check=' + Date.now(), {
          cache: 'no-store', signal: window.AbortSignal?.timeout?.(10000)
        });
        if (!response.ok) return;
        const latest = local
          ? (await response.text()).match(/id="versionTrigger"[^>]*>(v\d+\.\d+\.\d+)<\/button>/)?.[1]
          : (await response.json()).version;
        if (!/^v\d+\.\d+\.\d+$/.test(latest) || document.hidden) return;
        const compare = latest.slice(1).localeCompare(version.slice(1), 'en', { numeric: true });
        if (compare <= 0) return;
        const url = new URL(location.href);
        if (url.searchParams.get('v') === latest) return;
        url.searchParams.set('v', latest);
        if ([wikiModal, alphabetModal, libraryModal, sourcePagePreviewModal].some(view => view.classList.contains('open'))) return;
        const active = document.querySelector('.modal.open');
        if (active && active !== modal && active !== visionModal) return;
        if (active) {
          try {
            sessionStorage.setItem(key, JSON.stringify({
              version: latest, mode: readingMode,
              index: active === modal ? concepts.findIndex(item => item.title === modalTitle.textContent) : -1,
              top: active.querySelector('.modal-card').scrollTop,
              expanded: Array.from(active.querySelectorAll('details[open] > summary'), el => el.textContent)
            }));
          } catch { /* Ook zonder opslag bijwerken. */ }
        }
        location.replace(url.href);
      } catch {
        // De server kan even offline zijn tijdens het bijwerken.
      } finally {
        pending = false;
      }
    }
    restore().catch(() => {});
    check();
    setInterval(check, local ? 4000 : 60000);
    window.addEventListener('pageshow', event => { if (event.persisted) check(); });
    window.addEventListener('online', check);
    document.addEventListener('visibilitychange', check);
  }

  renderFlowerOfLife();
  syncTokenLayout();
  scheduleTokenLayout();
  window.requestAnimationFrame(scheduleTokenLayout);
  window.addEventListener('load', syncTokenLayout, { once: true });
  watchVersion();
  loadChangelog();
  initializeWiki();

  try {
    const storedFramePreference = window.localStorage.getItem('svhh-frame-enabled');
    setFrameEnabled(storedFramePreference !== 'false');
  } catch (error) {
    setFrameEnabled(true);
  }

  try {
    const storedDirectoryPreference = window.localStorage.getItem('svhh-wiki-directory-collapsed-v2');
    setWikiDirectoryCollapsed(storedDirectoryPreference == null ? false : storedDirectoryPreference === 'true', { persist: false });
  } catch (error) {
    setWikiDirectoryCollapsed(false, { persist: false });
  }

  try {
    const storedLibrarySourcesPreference = window.localStorage.getItem('svhh-library-sources-collapsed-v1');
    setLibrarySourcesCollapsed(storedLibrarySourcesPreference === 'true', { persist: false });
  } catch (error) {
    setLibrarySourcesCollapsed(false, { persist: false });
  }

  window.addEventListener('resize', scheduleTokenLayout);

  if (typeof ResizeObserver === 'function') {
    const tokenLayoutObserver = new ResizeObserver(() => scheduleTokenLayout());
    tokenLayoutObserver.observe(composition);
  }

  closeBtn.addEventListener('click', () => closeConceptModal());
  closeChangelogBtn.addEventListener('click', () => closeChangelogModal());
  closeVisionBtn.addEventListener('click', () => closeVisionModal());
  wikiCloseBtn.addEventListener('click', () => closeWikiModal());
  alphabetCloseBtn.addEventListener('click', () => closeAlphabetModal());
  alphabetBackBtn.addEventListener('click', () => navigateAlphabetByStep(-1));
  alphabetForwardBtn?.addEventListener('click', () => navigateAlphabetByStep(1));
  alphabetDirectoryToggleBtn?.addEventListener('click', () => setAlphabetCircleCollapsed(!alphabetState.circleCollapsed));
  libraryCloseBtn.addEventListener('click', () => closeLibraryModal());
  sourcePreviewCloseBtn.addEventListener('click', () => closeSourcePagePreview());
  const menuToggle = document.getElementById('menuToggle');
  const siteMenu = document.getElementById('siteMenu');
  function setMenu(open) {
    siteMenu.hidden = !open;
    menuToggle.setAttribute('aria-expanded',String(open));
  }
  menuToggle.onclick = () => setMenu(siteMenu.hidden);
  siteMenu.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button || button===frameToggle) return;
    setMenu(false);
    menuToggle.focus();
  },true);
  function dismissMenu(event) {
    if (!siteMenu.hidden && !siteMenu.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
  }
  document.addEventListener('pointerdown',dismissMenu);
  document.addEventListener('focusin',dismissMenu);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && !siteMenu.hidden){
      setMenu(false);
      menuToggle.focus();
      event.stopPropagation();
    }
  });
  versionTrigger.addEventListener('click', openChangelogModal);
  document.querySelector('.heart-wrap').addEventListener('click', (event) => openVisionModal(event.currentTarget));
  const welcome = document.getElementById('welcome');
  const mini = document.getElementById('mini-orbit');
  function previewButton(label, title, action) {
    const button = document.createElement('button');
    button.textContent = label;
    button.title = title;
    button.setAttribute('aria-label',title);
    button.onclick = () => { welcome.close(); action(); };
    mini.append(button);
    return button;
  }
  tokens.forEach(({item,button},i)=>{
    const angle=(i+1)*Math.PI/6;
    const dot=previewButton(i+1, (i+1)+'. '+item.title,()=>button.click());
    dot.style.left=(50+41*Math.sin(angle))+'%';
    dot.style.top=(50-41*Math.cos(angle))+'%';
  });
  previewButton('♥','Verhaal van het Hart',()=>document.getElementById('heartStory').click()).id='mini-heart';
  function introduce(){
    welcome.showModal();
    welcome.scrollTop=0;
  }
  welcome.querySelector('.close-btn').onclick=()=>welcome.close();
  document.getElementById('explore').onclick=()=>{welcome.close();document.getElementById('heartStory').focus()};
  homeTrigger.addEventListener('click',()=>{openHomeView();introduce()});
  if (!restoringReading && !location.hash) introduce();
  alphabetTrigger.addEventListener('click', (event) => openAlphabetModal({ trigger: event.currentTarget }));
  wikiTrigger.addEventListener('click', (event) => openWordsModal(event.currentTarget));
  libraryTrigger.addEventListener('click', (event) => openLibraryModal({ trigger: event.currentTarget }));
  if (frameToggle) {
    frameToggle.addEventListener('click', () => setFrameEnabled(page.dataset.frameEnabled !== 'true'));
  }
  wikiBackBtn.addEventListener('click', goBackInWiki);
  wikiForwardBtn.addEventListener('click', goForwardInWiki);
  wikiDirectoryToggleBtn.addEventListener('click', () => setWikiDirectoryCollapsed(!wikiState.directoryCollapsed));
  libraryBackBtn?.addEventListener('click', () => {
    const source = getCurrentLibrarySource();
    navigateLibraryPage(source, libraryState.currentPage - 1);
  });
  libraryForwardBtn?.addEventListener('click', () => {
    const source = getCurrentLibrarySource();
    navigateLibraryPage(source, libraryState.currentPage + 1);
  });
  librarySourceToggleBtn.addEventListener('click', () => setLibrarySourcesCollapsed(!libraryState.sourcesCollapsed));
  libraryReader.addEventListener('pointerdown', startLibrarySwipe);
  libraryReader.addEventListener('pointerup', finishLibrarySwipe);
  libraryReader.addEventListener('pointercancel', () => {
    libraryState.swipeTracking = false;
  });
  wikiSearchInput.addEventListener('pointerdown', () => ensureWikiDirectoryOpen());
  wikiSearchInput.addEventListener('click', () => ensureWikiDirectoryOpen());
  wikiSearchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' || event.key === 'Shift' || event.key === 'Escape') return;
    ensureWikiDirectoryOpen();
  });
  wikiSearchInput.addEventListener('input', (event) => {
    ensureWikiDirectoryOpen();
    wikiState.query = event.target.value;
    renderWikiIndex();
  });
  alphabetSearchInput?.addEventListener('input', (event) => {
    setAlphabetCircleCollapsed(false);
    alphabetState.query = event.target.value;
    renderAlphabet();
  });
  librarySearchInput?.addEventListener('input', (event) => {
    setLibrarySourcesCollapsed(false, { persist: false });
    libraryState.query = event.target.value;
    renderLibrarySourceList();
  });

  document.addEventListener('click', (event) => {
    const collectionButton = event.target.closest('[data-collection-target]');
    if (!collectionButton) return;
    openCollectionTarget(collectionButton.getAttribute('data-collection-target'), collectionButton);
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeConceptModal();
  });

  changelogModal.addEventListener('click', (event) => {
    if (event.target === changelogModal) closeChangelogModal();
  });

  visionModal.addEventListener('click', (event) => {
    if (event.target === visionModal) closeVisionModal();
  });

  wikiModal.addEventListener('click', (event) => {
    if (event.target === wikiModal) closeWikiModal();
  });

  alphabetModal.addEventListener('click', (event) => {
    if (event.target === alphabetModal) closeAlphabetModal();
  });

  libraryModal.addEventListener('click', (event) => {
    if (event.target === libraryModal) closeLibraryModal();
  });

  sourcePagePreviewModal.addEventListener('click', (event) => {
    if (event.target === sourcePagePreviewModal) closeSourcePagePreview();
  });

  sourcePreviewOpenBookBtn.addEventListener('click', () => {
    openLibraryModal({
      sourceSlug: sourcePreviewState.sourceSlug,
      pageNumber: sourcePreviewState.pageNumber,
      trigger: lastSourcePreviewTrigger || sourcePreviewOpenBookBtn
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (sourcePagePreviewModal.classList.contains('open')) {
      closeSourcePagePreview();
      return;
    }
    if (libraryModal.classList.contains('open')) {
      closeLibraryModal();
      return;
    }
    if (wikiModal.classList.contains('open')) {
      closeWikiModal();
      return;
    }
    if (alphabetModal.classList.contains('open')) {
      closeAlphabetModal();
      return;
    }
    if (visionModal.classList.contains('open')) {
      closeVisionModal();
      return;
    }
    if (changelogModal.classList.contains('open')) {
      closeChangelogModal();
      return;
    }
    if (modal.classList.contains('open')) {
      closeConceptModal();
    }
  });

  window.openSourcePagePreview = openSourcePagePreview;
  window.openLibraryModal = openLibraryModal;
})();
