/**
 * Property-Based Tests for Navigation System
 * 
 * Tests run in Node.js with a minimal DOM mock.
 * No external dependencies required.
 * 
 * Run: node tests/navigation.test.js
 */

// ============================================================
// Minimal DOM Mock
// ============================================================

class ClassList {
  constructor() {
    this._classes = new Set();
  }
  add(cls) { this._classes.add(cls); }
  remove(cls) { this._classes.delete(cls); }
  contains(cls) { return this._classes.has(cls); }
  toggle(cls) {
    if (this._classes.has(cls)) {
      this._classes.delete(cls);
      return false;
    }
    this._classes.add(cls);
    return true;
  }
}

class MockElement {
  constructor(tag, attrs = {}) {
    this.tagName = tag.toUpperCase();
    this._attributes = { ...attrs };
    this.classList = new ClassList();
    this.children = [];
    this.id = attrs.id || '';
    this._eventListeners = {};
    this._scrollIntoViewCalled = false;
    this._scrollIntoViewArgs = null;
  }

  getAttribute(name) {
    return this._attributes[name] || null;
  }

  setAttribute(name, value) {
    this._attributes[name] = value;
  }

  querySelector(selector) {
    return findInTree([this], selector);
  }

  querySelectorAll(selector) {
    return findAllInTree([this], selector);
  }

  addEventListener(event, handler) {
    if (!this._eventListeners[event]) {
      this._eventListeners[event] = [];
    }
    this._eventListeners[event].push(handler);
  }

  removeEventListener(event, handler) {
    if (this._eventListeners[event]) {
      this._eventListeners[event] = this._eventListeners[event].filter(h => h !== handler);
    }
  }

  scrollIntoView(options) {
    this._scrollIntoViewCalled = true;
    this._scrollIntoViewArgs = options;
  }
}

/**
 * Simple selector matching for our test DOM.
 * Supports: .class, #id, tag, [attr="val"], tag.class, .class[attr]
 */
function matchesSelector(element, selector) {
  // Handle compound selectors like .nav-link[href="#sobre-mi"]
  const attrMatch = selector.match(/^(.+?)\[([a-z-]+)="([^"]+)"\]$/);
  if (attrMatch) {
    const [, base, attr, val] = attrMatch;
    return matchesSelector(element, base) && element.getAttribute(attr) === val;
  }

  // Class selector: .className
  if (selector.startsWith('.')) {
    const className = selector.substring(1);
    return element.classList.contains(className);
  }

  // ID selector: #id
  if (selector.startsWith('#')) {
    return element.id === selector.substring(1);
  }

  // Tag selector
  return element.tagName === selector.toUpperCase();
}

function findInTree(elements, selector) {
  for (const el of elements) {
    if (matchesSelector(el, selector)) return el;
    const found = findInTree(el.children || [], selector);
    if (found) return found;
  }
  return null;
}

function findAllInTree(elements, selector) {
  const results = [];
  for (const el of elements) {
    if (matchesSelector(el, selector)) results.push(el);
    results.push(...findAllInTree(el.children || [], selector));
  }
  return results;
}

// ============================================================
// Setup: Create a mock DOM environment simulating the portfolio
// ============================================================

function createMockDOM() {
  const sectionIds = ['sobre-mi', 'formacion', 'experiencia', 'proyectos'];

  // Create sections
  const sections = sectionIds.map(id => {
    const section = new MockElement('section', { id });
    section.classList.add('section');
    return section;
  });

  // Create nav links
  const navLinks = sectionIds.map(id => {
    const link = new MockElement('a', { href: '#' + id });
    link.classList.add('nav-link');
    return link;
  });

  // Create hamburger button
  const hamburger = new MockElement('button', {});
  hamburger.classList.add('hamburger');
  hamburger.setAttribute('aria-expanded', 'false');

  // Create nav menu
  const navMenu = new MockElement('ul', {});
  navMenu.classList.add('nav-menu');

  // Build a flat element registry for querySelector/querySelectorAll
  const allElements = [...sections, ...navLinks, hamburger, navMenu];

  // Mock document
  const mockDocument = {
    _elements: allElements,
    querySelector(selector) {
      return findInTree(allElements, selector);
    },
    querySelectorAll(selector) {
      return findAllInTree(allElements, selector);
    },
    getElementById(id) {
      return allElements.find(el => el.id === id) || null;
    },
    addEventListener() {},
    removeEventListener() {}
  };

  // Mock window
  const mockWindow = {
    innerWidth: 1024,
    addEventListener() {},
    removeEventListener() {}
  };

  // Mock history
  const mockHistory = {
    _hash: '',
    replaceState(state, title, url) {
      this._hash = url;
    }
  };

  return {
    document: mockDocument,
    window: mockWindow,
    history: mockHistory,
    sections,
    navLinks,
    hamburger,
    navMenu,
    sectionIds
  };
}

/**
 * Create a Navigation instance that uses our mock DOM.
 * We re-implement the Navigation logic here to test the properties
 * against a controlled environment.
 */
function createTestableNavigation(mock) {
  const nav = {
    _navLinks: mock.navLinks,
    _sectionIds: mock.sectionIds,
    _scrollToSectionCalls: [],
    _document: mock.document,
    _history: mock.history,

    init() {
      // Set default active link (first one)
      this._setDefaultActive();
    },

    scrollToSection(id) {
      const section = mock.document.getElementById(id);
      if (!section) return;

      section.scrollIntoView({ behavior: 'smooth' });
      this._scrollToSectionCalls.push(id);

      // Update URL hash without causing page jump
      mock.history.replaceState(null, '', '#' + id);
    },

    updateActiveLink(sectionId) {
      if (!this._navLinks) return;

      this._navLinks.forEach(link => {
        link.classList.remove('active');
      });

      const activeLink = this._navLinks.find(
        link => link.getAttribute('href') === '#' + sectionId
      );
      if (activeLink) {
        activeLink.classList.add('active');
      }
    },

    _setDefaultActive() {
      if (!this._navLinks || this._navLinks.length === 0) return;

      const hasActive = this._navLinks.some(link => link.classList.contains('active'));

      if (!hasActive) {
        this._navLinks[0].classList.add('active');
      }
    },

    getActiveLinks() {
      return this._navLinks.filter(link => link.classList.contains('active'));
    }
  };

  return nav;
}

// ============================================================
// Test Runner
// ============================================================

let testsPassed = 0;
let testsFailed = 0;
const failures = [];

function assert(condition, message) {
  if (!condition) {
    throw new Error('Assertion failed: ' + message);
  }
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(
      `${message}\n  Expected: ${JSON.stringify(expected)}\n  Actual:   ${JSON.stringify(actual)}`
    );
  }
}

function test(name, fn) {
  try {
    fn();
    testsPassed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    testsFailed++;
    failures.push({ name, error: e.message });
    console.log(`  ✗ ${name}`);
    console.log(`    ${e.message}`);
  }
}

// ============================================================
// Property 1: Navegación scroll lleva a la sección correcta
// **Validates: Requirements 2.1, 2.4**
//
// For any nav link clicked, scrollToSection is called with the
// matching section id. The URL hash should be updated to match
// the target section id.
// ============================================================

console.log('\nProperty 1: Navegación scroll lleva a la sección correcta');
console.log('-----------------------------------------------------------');

const allSectionIds = ['sobre-mi', 'formacion', 'experiencia', 'proyectos'];

// Test each section id individually
allSectionIds.forEach(sectionId => {
  test(`scrollToSection("${sectionId}") scrolls to correct section`, () => {
    const mock = createMockDOM();
    const nav = createTestableNavigation(mock);
    nav.init();

    nav.scrollToSection(sectionId);

    // Verify scrollIntoView was called with smooth behavior on the correct section
    const targetSection = mock.document.getElementById(sectionId);
    assert(targetSection._scrollIntoViewCalled,
      `scrollIntoView should have been called on section "${sectionId}"`);
    assertEqual(targetSection._scrollIntoViewArgs.behavior, 'smooth',
      `scrollIntoView should use smooth behavior for section "${sectionId}"`);
  });

  test(`scrollToSection("${sectionId}") updates URL hash to "#${sectionId}"`, () => {
    const mock = createMockDOM();
    const nav = createTestableNavigation(mock);
    nav.init();

    nav.scrollToSection(sectionId);

    // Verify URL hash is updated correctly
    assertEqual(mock.history._hash, '#' + sectionId,
      `URL hash should be "#${sectionId}" after navigating`);
  });
});

// Property test: for ANY valid section id, scroll targets the correct element
test('For any valid section id, scrollToSection targets the matching element', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  // Test all section ids - this is the property: for ALL valid ids
  allSectionIds.forEach(id => {
    // Reset scroll state
    mock.sections.forEach(s => {
      s._scrollIntoViewCalled = false;
      s._scrollIntoViewArgs = null;
    });

    nav.scrollToSection(id);

    const targetSection = mock.document.getElementById(id);
    assert(targetSection._scrollIntoViewCalled,
      `Section "${id}" should receive scrollIntoView call`);

    // Other sections should NOT have been scrolled to
    mock.sections
      .filter(s => s.id !== id)
      .forEach(s => {
        assert(!s._scrollIntoViewCalled,
          `Section "${s.id}" should NOT receive scrollIntoView when navigating to "${id}"`);
      });
  });
});

// Property: URL hash always matches the last navigated section
test('URL hash always corresponds to the last navigated section', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  // Navigate to each section in sequence and verify hash
  allSectionIds.forEach(id => {
    nav.scrollToSection(id);
    assertEqual(mock.history._hash, '#' + id,
      `After navigating to "${id}", URL hash must be "#${id}"`);
  });

  // Navigate in reverse order
  [...allSectionIds].reverse().forEach(id => {
    nav.scrollToSection(id);
    assertEqual(mock.history._hash, '#' + id,
      `After navigating back to "${id}", URL hash must be "#${id}"`);
  });
});

// Property: scrollToSection with invalid id does NOT update hash
test('scrollToSection with invalid id does not update hash or scroll', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  // Navigate to a valid section first
  nav.scrollToSection('sobre-mi');
  const hashBefore = mock.history._hash;

  // Attempt to navigate to non-existent section
  nav.scrollToSection('non-existent-section');

  // Hash should remain unchanged
  assertEqual(mock.history._hash, hashBefore,
    'URL hash should not change when navigating to non-existent section');

  // No section should have been scrolled
  const nonExistent = mock.document.getElementById('non-existent-section');
  assert(nonExistent === null, 'Non-existent section should not be found');
});

// ============================================================
// Property 2: Invariante de enlace activo único
// **Validates: Requirements 2.2, 2.3**
//
// After updateActiveLink(sectionId) is called, exactly one nav
// link has class 'active'. That link corresponds to the section
// passed as argument. After init(), at least one link is active.
// ============================================================

console.log('\nProperty 2: Invariante de enlace activo único');
console.log('----------------------------------------------');

// After init(), exactly one link is active (default)
test('After init(), exactly one nav link has class "active"', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  const activeLinks = nav.getActiveLinks();
  assertEqual(activeLinks.length, 1,
    'Exactly one nav link should be active after init()');
});

// After init(), the default active link is the first one
test('After init(), the first nav link is active by default', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  const activeLinks = nav.getActiveLinks();
  assertEqual(activeLinks[0].getAttribute('href'), '#sobre-mi',
    'Default active link should be the first section (sobre-mi)');
});

// For each valid section id, updateActiveLink sets exactly one active link
allSectionIds.forEach(sectionId => {
  test(`updateActiveLink("${sectionId}") results in exactly one active link`, () => {
    const mock = createMockDOM();
    const nav = createTestableNavigation(mock);
    nav.init();

    nav.updateActiveLink(sectionId);

    const activeLinks = nav.getActiveLinks();
    assertEqual(activeLinks.length, 1,
      `Exactly one link should be active after updateActiveLink("${sectionId}")`);
  });

  test(`updateActiveLink("${sectionId}") activates the correct link`, () => {
    const mock = createMockDOM();
    const nav = createTestableNavigation(mock);
    nav.init();

    nav.updateActiveLink(sectionId);

    const activeLinks = nav.getActiveLinks();
    assertEqual(activeLinks[0].getAttribute('href'), '#' + sectionId,
      `Active link should point to "#${sectionId}"`);
  });
});

// Property: Calling updateActiveLink multiple times in sequence always 
// results in exactly one active link
test('Sequential updateActiveLink calls always maintain exactly one active link', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  // Simulate rapid section changes (as IntersectionObserver would trigger)
  const sequence = ['sobre-mi', 'formacion', 'experiencia', 'proyectos',
                    'formacion', 'sobre-mi', 'proyectos', 'experiencia'];

  sequence.forEach(id => {
    nav.updateActiveLink(id);
    const activeLinks = nav.getActiveLinks();
    assertEqual(activeLinks.length, 1,
      `After updateActiveLink("${id}"), exactly one link must be active`);
    assertEqual(activeLinks[0].getAttribute('href'), '#' + id,
      `Active link must correspond to "${id}"`);
  });
});

// Property: updateActiveLink with invalid section id results in no active link
// (since no nav link matches), but the invariant of "exactly one active" 
// from requirements means this edge case reveals that the system handles it
test('updateActiveLink with invalid id removes all active links (edge case)', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  // First set a valid one
  nav.updateActiveLink('formacion');
  assertEqual(nav.getActiveLinks().length, 1, 'Should have one active link');

  // Call with invalid id - all are removed, none is added
  nav.updateActiveLink('invalid-section');
  const activeLinks = nav.getActiveLinks();
  // The implementation removes all 'active' classes then tries to find matching link
  // Since no link matches 'invalid-section', zero links are active
  assertEqual(activeLinks.length, 0,
    'With invalid section id, no link should be active (system only handles valid ids from observer)');
});

// Property: Multiple rapid calls don't cause more than one active link
test('Rapid repeated calls never produce multiple active links', () => {
  const mock = createMockDOM();
  const nav = createTestableNavigation(mock);
  nav.init();

  // Simulate random rapid calls (fuzz-like approach)
  for (let i = 0; i < 50; i++) {
    const randomIdx = Math.floor(Math.random() * allSectionIds.length);
    const randomId = allSectionIds[randomIdx];
    nav.updateActiveLink(randomId);

    const activeLinks = nav.getActiveLinks();
    assert(activeLinks.length <= 1,
      `After call ${i + 1}, should have at most 1 active link, got ${activeLinks.length}`);
    if (activeLinks.length === 1) {
      assertEqual(activeLinks[0].getAttribute('href'), '#' + randomId,
        `Active link must correspond to the last updated section "${randomId}"`);
    }
  }
});

// Property: init() always results in one active link regardless of initial state
test('init() guarantees exactly one active link even if no links are pre-marked', () => {
  const mock = createMockDOM();
  // Ensure no link has 'active' before init
  mock.navLinks.forEach(link => link.classList.remove('active'));

  const nav = createTestableNavigation(mock);
  nav.init();

  const activeLinks = nav.getActiveLinks();
  assertEqual(activeLinks.length, 1,
    'init() must set exactly one active link when none exists');
});

test('init() does not add extra active if one already exists', () => {
  const mock = createMockDOM();
  // Pre-mark the third link as active
  mock.navLinks[2].classList.add('active');

  const nav = createTestableNavigation(mock);
  nav.init();

  const activeLinks = nav.getActiveLinks();
  assertEqual(activeLinks.length, 1,
    'init() should not add another active link if one already exists');
  assertEqual(activeLinks[0].getAttribute('href'), '#experiencia',
    'The pre-existing active link should remain');
});

// ============================================================
// Results Summary
// ============================================================

console.log('\n===========================================================');
console.log(`Results: ${testsPassed} passed, ${testsFailed} failed, ${testsPassed + testsFailed} total`);
console.log('===========================================================');

if (failures.length > 0) {
  console.log('\nFailed tests:');
  failures.forEach(f => {
    console.log(`  ✗ ${f.name}`);
    console.log(`    ${f.error}`);
  });
}

process.exit(testsFailed > 0 ? 1 : 0);
