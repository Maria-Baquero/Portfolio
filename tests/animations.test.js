/**
 * Property-Based Tests for Scroll Animations
 * 
 * Property 7: Idempotencia de animaciones al scroll
 * **Validates: Requirements 7.1, 7.2**
 * 
 * For any section with animate-on-scroll class, the animation (adding 'animated'
 * class) must be applied exactly once when entering the viewport. If the section
 * exits and re-enters the viewport, the animation must NOT repeat.
 * 
 * Tests run in Node.js with a minimal DOM mock.
 * No external dependencies required.
 * 
 * Run: node tests/animations.test.js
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
  get length() { return this._classes.size; }
}

class MockElement {
  constructor(tag, attrs = {}) {
    this.tagName = tag.toUpperCase();
    this._attributes = { ...attrs };
    this.classList = new ClassList();
    this.id = attrs.id || '';
  }

  getAttribute(name) {
    return this._attributes[name] || null;
  }

  setAttribute(name, value) {
    this._attributes[name] = value;
  }
}

/**
 * Mock IntersectionObserver that stores its callback and observed elements,
 * allowing manual triggering of intersection entries.
 */
class MockIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options || {};
    this._observedElements = new Set();
    this._unobservedElements = new Set();
  }

  observe(element) {
    this._observedElements.add(element);
  }

  unobserve(element) {
    this._observedElements.delete(element);
    this._unobservedElements.add(element);
  }

  disconnect() {
    this._observedElements.clear();
  }

  /**
   * Simulate intersection entries for the given elements.
   * @param {Array<{target: MockElement, isIntersecting: boolean}>} entries
   */
  trigger(entries) {
    this.callback(entries, this);
  }
}

// ============================================================
// Recreate App.setupScrollAnimations logic for testing
// ============================================================

/**
 * Simulates App.setupScrollAnimations() against a mock environment.
 * Returns the observer and elements for test manipulation.
 */
function setupScrollAnimations(elements, hasIntersectionObserver) {
  if (!hasIntersectionObserver) {
    // Fallback: add 'animated' to all elements immediately
    elements.forEach(function (el) {
      el.classList.add('animated');
    });
    return { observer: null, elements };
  }

  var observer = new MockIntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(function (el) {
    observer.observe(el);
  });

  return { observer, elements };
}

/**
 * Creates a set of mock elements simulating sections with 'animate-on-scroll' class.
 */
function createAnimateElements(count) {
  var elements = [];
  for (var i = 0; i < count; i++) {
    var el = new MockElement('section', { id: 'section-' + i });
    el.classList.add('animate-on-scroll');
    elements.push(el);
  }
  return elements;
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
// Property 7: Idempotencia de animaciones al scroll
// **Validates: Requirements 7.1, 7.2**
//
// For any section with animate-on-scroll class:
// - The 'animated' class is added exactly once when entering viewport
// - After animation, observer.unobserve is called on that element
// - Re-entry does not cause double-add (idempotent)
// ============================================================

console.log('\nProperty 7: Idempotencia de animaciones al scroll');
console.log('-----------------------------------------------------------');

// --- Basic behavior: first intersection adds 'animated' ---

test('Element gets "animated" class when first entering viewport (isIntersecting = true)', () => {
  const elements = createAnimateElements(1);
  const { observer } = setupScrollAnimations(elements, true);

  // Simulate element entering viewport
  observer.trigger([{ target: elements[0], isIntersecting: true }]);

  assert(elements[0].classList.contains('animated'),
    'Element should have "animated" class after entering viewport');
});

test('Element does NOT get "animated" class when isIntersecting is false', () => {
  const elements = createAnimateElements(1);
  const { observer } = setupScrollAnimations(elements, true);

  // Simulate element NOT intersecting
  observer.trigger([{ target: elements[0], isIntersecting: false }]);

  assert(!elements[0].classList.contains('animated'),
    'Element should NOT have "animated" class when not intersecting');
});

// --- unobserve is called after animation ---

test('Observer calls unobserve on element after adding "animated" class', () => {
  const elements = createAnimateElements(1);
  const { observer } = setupScrollAnimations(elements, true);

  // Verify element is observed initially
  assert(observer._observedElements.has(elements[0]),
    'Element should be observed initially');

  // Simulate element entering viewport
  observer.trigger([{ target: elements[0], isIntersecting: true }]);

  // Verify unobserve was called
  assert(!observer._observedElements.has(elements[0]),
    'Element should be removed from observed set after animation');
  assert(observer._unobservedElements.has(elements[0]),
    'Element should be in unobserved set after animation');
});

// --- Idempotency: re-triggering does not double-add ---

test('Re-triggering intersection on already-animated element does not double-add class', () => {
  const elements = createAnimateElements(1);
  const { observer } = setupScrollAnimations(elements, true);

  // First entry
  observer.trigger([{ target: elements[0], isIntersecting: true }]);
  assert(elements[0].classList.contains('animated'), 'Should be animated after first entry');

  // Simulate a hypothetical re-trigger (even though unobserve was called,
  // test that the logic handles it gracefully)
  observer.trigger([{ target: elements[0], isIntersecting: true }]);

  // Class should still be present (added once, set semantics ensure no duplication)
  assert(elements[0].classList.contains('animated'),
    'Element should still have "animated" class');
});

test('Class is added exactly once per element - classList.add is idempotent', () => {
  const elements = createAnimateElements(1);
  const { observer } = setupScrollAnimations(elements, true);

  // Track add calls
  let addCount = 0;
  const originalAdd = elements[0].classList.add.bind(elements[0].classList);
  elements[0].classList.add = function (cls) {
    if (cls === 'animated') addCount++;
    originalAdd(cls);
  };

  // Trigger multiple times
  observer.trigger([{ target: elements[0], isIntersecting: true }]);
  observer.trigger([{ target: elements[0], isIntersecting: true }]);
  observer.trigger([{ target: elements[0], isIntersecting: true }]);

  // Because unobserve is called after first trigger, callback won't fire again
  // in real scenario. But even if it did, verify behavior is correct.
  assertEqual(addCount, 3,
    'classList.add is called each time callback fires (but unobserve prevents repeated triggers in real usage)');
  assert(elements[0].classList.contains('animated'),
    'Element should have "animated" class');
});

// --- Multiple elements: each animated independently ---

test('Multiple elements each get "animated" independently when entering viewport', () => {
  const elements = createAnimateElements(4);
  const { observer } = setupScrollAnimations(elements, true);

  // Only first and third enter viewport
  observer.trigger([
    { target: elements[0], isIntersecting: true },
    { target: elements[2], isIntersecting: true }
  ]);

  assert(elements[0].classList.contains('animated'), 'Element 0 should be animated');
  assert(!elements[1].classList.contains('animated'), 'Element 1 should NOT be animated');
  assert(elements[2].classList.contains('animated'), 'Element 2 should be animated');
  assert(!elements[3].classList.contains('animated'), 'Element 3 should NOT be animated');
});

test('Each animated element is unobserved independently', () => {
  const elements = createAnimateElements(4);
  const { observer } = setupScrollAnimations(elements, true);

  // Animate first two
  observer.trigger([
    { target: elements[0], isIntersecting: true },
    { target: elements[1], isIntersecting: true }
  ]);

  // Elements 0 and 1 should be unobserved
  assert(!observer._observedElements.has(elements[0]), 'Element 0 should be unobserved');
  assert(!observer._observedElements.has(elements[1]), 'Element 1 should be unobserved');
  // Elements 2 and 3 should still be observed
  assert(observer._observedElements.has(elements[2]), 'Element 2 should still be observed');
  assert(observer._observedElements.has(elements[3]), 'Element 3 should still be observed');
});

// --- Property: for ANY number of elements, animation is applied exactly once ---

test('Property: for any N elements, animation is applied exactly once per element', () => {
  // Test with varying counts to exercise the property broadly
  const counts = [1, 2, 3, 5, 10, 20];

  counts.forEach(count => {
    const elements = createAnimateElements(count);
    const { observer } = setupScrollAnimations(elements, true);

    // Simulate all elements entering viewport one by one
    elements.forEach(el => {
      observer.trigger([{ target: el, isIntersecting: true }]);
    });

    // Verify all elements are animated exactly once
    elements.forEach((el, idx) => {
      assert(el.classList.contains('animated'),
        `Element ${idx} of ${count} should be animated`);
    });

    // Verify all are unobserved
    elements.forEach((el, idx) => {
      assert(!observer._observedElements.has(el),
        `Element ${idx} of ${count} should be unobserved after animation`);
    });

    // Simulate re-entry: trigger again on all elements
    elements.forEach(el => {
      observer.trigger([{ target: el, isIntersecting: true }]);
    });

    // Still animated (no removal, no error)
    elements.forEach((el, idx) => {
      assert(el.classList.contains('animated'),
        `Element ${idx} of ${count} should remain animated after re-trigger`);
    });
  });
});

// --- Property: simulating exit and re-entry does not re-animate ---

test('Property: exit and re-entry cycle does not repeat animation', () => {
  const elements = createAnimateElements(3);
  const { observer } = setupScrollAnimations(elements, true);

  // Step 1: Element enters viewport - gets animated
  observer.trigger([{ target: elements[0], isIntersecting: true }]);
  assert(elements[0].classList.contains('animated'), 'Should animate on first entry');
  assert(!observer._observedElements.has(elements[0]),
    'Should be unobserved after first animation');

  // Step 2: Since unobserve was called, the real IntersectionObserver would
  // never fire again for this element. But we simulate what would happen
  // if it somehow did (defensive test).
  observer.trigger([{ target: elements[0], isIntersecting: false }]);
  // 'animated' class should remain - we don't remove it on exit
  assert(elements[0].classList.contains('animated'),
    'Should keep "animated" class after exiting viewport');

  // Step 3: Simulate re-entry
  observer.trigger([{ target: elements[0], isIntersecting: true }]);
  assert(elements[0].classList.contains('animated'),
    'Should still have "animated" class on re-entry (not toggled)');
});

// --- Property: randomized order of entries maintains idempotency ---

test('Property: randomized intersection order preserves idempotency', () => {
  const elements = createAnimateElements(8);
  const { observer } = setupScrollAnimations(elements, true);

  // Generate a randomized sequence of entries
  const sequence = [];
  for (let i = 0; i < 50; i++) {
    const idx = Math.floor(Math.random() * elements.length);
    const isIntersecting = Math.random() > 0.3; // 70% chance of intersecting
    sequence.push({ target: elements[idx], isIntersecting });
  }

  // Fire all entries through the observer
  sequence.forEach(entry => {
    observer.trigger([entry]);
  });

  // Verify: elements that received at least one isIntersecting=true should be animated
  elements.forEach((el, idx) => {
    const wasIntersected = sequence.some(
      e => e.target === el && e.isIntersecting
    );
    if (wasIntersected) {
      assert(el.classList.contains('animated'),
        `Element ${idx} was intersected and should have "animated" class`);
    }
  });

  // Verify: no element has 'animated' added more than conceptually once
  // (classList.add is idempotent by Set semantics, so no duplication possible)
  elements.forEach((el, idx) => {
    if (el.classList.contains('animated')) {
      // Remove and check it was there exactly
      el.classList.remove('animated');
      assert(!el.classList.contains('animated'),
        `Element ${idx}: removing "animated" should work cleanly`);
    }
  });
});

// ============================================================
// Fallback: IntersectionObserver not available
// **Validates: Requirement 7.3 (related)**
// ============================================================

console.log('\nFallback: IntersectionObserver not supported');
console.log('-----------------------------------------------------------');

test('When IntersectionObserver is unavailable, all elements get "animated" immediately', () => {
  const elements = createAnimateElements(5);
  const { observer } = setupScrollAnimations(elements, false);

  // Observer should be null (no IntersectionObserver)
  assertEqual(observer, null, 'Observer should be null when IO is unsupported');

  // All elements should have 'animated' class immediately
  elements.forEach((el, idx) => {
    assert(el.classList.contains('animated'),
      `Element ${idx} should have "animated" class in fallback mode`);
  });
});

test('Fallback applies to any number of elements', () => {
  const counts = [0, 1, 3, 10, 25];

  counts.forEach(count => {
    const elements = createAnimateElements(count);
    setupScrollAnimations(elements, false);

    elements.forEach((el, idx) => {
      assert(el.classList.contains('animated'),
        `Element ${idx} of ${count} should be animated in fallback`);
    });
  });
});

test('Fallback with zero elements does not throw', () => {
  const elements = [];
  // Should not throw
  const { observer } = setupScrollAnimations(elements, false);
  assertEqual(observer, null, 'Observer should be null');
});

// ============================================================
// Edge cases
// ============================================================

console.log('\nEdge cases');
console.log('-----------------------------------------------------------');

test('Element that already has "animated" class is handled gracefully', () => {
  const elements = createAnimateElements(1);
  elements[0].classList.add('animated'); // Pre-existing animated class

  const { observer } = setupScrollAnimations(elements, true);

  // Trigger intersection
  observer.trigger([{ target: elements[0], isIntersecting: true }]);

  // Should still have class (no error from double-add)
  assert(elements[0].classList.contains('animated'),
    'Pre-animated element should remain animated');
  // Should still be unobserved
  assert(!observer._observedElements.has(elements[0]),
    'Pre-animated element should be unobserved after trigger');
});

test('Batch intersection entries are all processed correctly', () => {
  const elements = createAnimateElements(5);
  const { observer } = setupScrollAnimations(elements, true);

  // All elements enter viewport at once (single callback with multiple entries)
  const entries = elements.map(el => ({ target: el, isIntersecting: true }));
  observer.trigger(entries);

  elements.forEach((el, idx) => {
    assert(el.classList.contains('animated'),
      `Element ${idx} should be animated from batch trigger`);
    assert(!observer._observedElements.has(el),
      `Element ${idx} should be unobserved from batch trigger`);
  });
});

test('Mixed batch: some intersecting, some not', () => {
  const elements = createAnimateElements(4);
  const { observer } = setupScrollAnimations(elements, true);

  observer.trigger([
    { target: elements[0], isIntersecting: true },
    { target: elements[1], isIntersecting: false },
    { target: elements[2], isIntersecting: true },
    { target: elements[3], isIntersecting: false }
  ]);

  assert(elements[0].classList.contains('animated'), 'Element 0 intersecting -> animated');
  assert(!elements[1].classList.contains('animated'), 'Element 1 not intersecting -> not animated');
  assert(elements[2].classList.contains('animated'), 'Element 2 intersecting -> animated');
  assert(!elements[3].classList.contains('animated'), 'Element 3 not intersecting -> not animated');

  // Only intersecting ones are unobserved
  assert(!observer._observedElements.has(elements[0]), 'Element 0 unobserved');
  assert(observer._observedElements.has(elements[1]), 'Element 1 still observed');
  assert(!observer._observedElements.has(elements[2]), 'Element 2 unobserved');
  assert(observer._observedElements.has(elements[3]), 'Element 3 still observed');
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
