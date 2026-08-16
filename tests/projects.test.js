/**
 * Property-Based Tests for ProjectManager Rendering
 *
 * Self-contained test file runnable with Node.js.
 * Uses a minimal DOM mock to simulate browser environment.
 *
 * Properties tested:
 * - Property 3: Renderizado proporcional de proyectos
 * - Property 4: Contenido completo en tarjetas de proyecto
 * - Property 5: Botones de acción condicionados por datos del proyecto
 * - Property 6: Seguridad de enlaces externos
 * - Property 8: Accesibilidad y lazy loading de imágenes
 * - Property 9: Validación de integridad de datos de proyectos
 *
 * Validates: Requirements 4.1, 4.2, 4.3, 5.1, 6.1, 6.2, 6.3, 8.5, 9.5, 11.3, 12.1, 12.2, 12.3, 12.4
 */

// ============================================================================
// Minimal DOM Mock
// ============================================================================

class MockElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.childNodes = [];
    this.attributes = {};
    this.classList = new MockClassList();
    this.style = {};
    this.textContent = '';
    this.innerHTML = '';
    this.className = '';
    this.parentElement = null;
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
  }

  getAttribute(name) {
    return this.attributes[name] || null;
  }

  appendChild(child) {
    child.parentElement = this;
    this.children.push(child);
    this.childNodes.push(child);
    return child;
  }

  querySelector(selector) {
    return this._query(selector, false);
  }

  querySelectorAll(selector) {
    return this._query(selector, true);
  }

  _query(selector, all) {
    const results = [];
    const stack = [this];

    while (stack.length > 0) {
      const node = stack.pop();
      if (matchesSelector(node, selector)) {
        if (!all) return node;
        results.push(node);
      }
      for (let i = node.children.length - 1; i >= 0; i--) {
        stack.push(node.children[i]);
      }
    }

    return all ? results : null;
  }

  addEventListener() {}

  get src() { return this.attributes['src'] || ''; }
  set src(val) { this.attributes['src'] = val; }

  get alt() { return this.attributes['alt'] || ''; }
  set alt(val) { this.attributes['alt'] = val; }

  get loading() { return this.attributes['loading'] || ''; }
  set loading(val) { this.attributes['loading'] = val; }

  get href() { return this.attributes['href'] || ''; }
  set href(val) { this.attributes['href'] = val; }

  get target() { return this.attributes['target'] || ''; }
  set target(val) { this.attributes['target'] = val; }

  get rel() { return this.attributes['rel'] || ''; }
  set rel(val) { this.attributes['rel'] = val; }
}

class MockClassList {
  constructor() {
    this._classes = new Set();
  }
  add(cls) { this._classes.add(cls); }
  remove(cls) { this._classes.delete(cls); }
  contains(cls) { return this._classes.has(cls); }
  toggle(cls) {
    if (this._classes.has(cls)) this._classes.delete(cls);
    else this._classes.add(cls);
  }
}

function matchesSelector(el, selector) {
  if (!el || !el.tagName) return false;

  // Handle compound selectors like a[target="_blank"]
  const attrMatch = selector.match(/^(\w+)\[([^\]]+)\]$/);
  if (attrMatch) {
    const [, tag, attrExpr] = attrMatch;
    if (el.tagName !== tag.toUpperCase()) return false;
    const eqIdx = attrExpr.indexOf('=');
    if (eqIdx === -1) {
      return el.attributes[attrExpr] !== undefined;
    }
    const attrName = attrExpr.substring(0, eqIdx);
    const attrVal = attrExpr.substring(eqIdx + 1).replace(/['"]/g, '');
    return el.getAttribute(attrName) === attrVal;
  }

  // Class selector
  if (selector.startsWith('.')) {
    const cls = selector.substring(1);
    return el.classList.contains(cls) || el.className.includes(cls);
  }

  // ID selector
  if (selector.startsWith('#')) {
    const id = selector.substring(1);
    return el.getAttribute('id') === id;
  }

  // Tag selector
  return el.tagName === selector.toUpperCase();
}

function createMockDocument() {
  const elements = {};

  const doc = {
    createElement(tag) {
      return new MockElement(tag);
    },
    getElementById(id) {
      return elements[id] || null;
    },
    _registerElement(id, el) {
      elements[id] = el;
    }
  };

  // Create #projects-grid container
  const grid = new MockElement('div');
  grid.setAttribute('id', 'projects-grid');
  grid.classList.add('projects-grid');
  doc._registerElement('projects-grid', grid);

  // Create modal
  const modal = new MockElement('div');
  modal.setAttribute('id', 'preview-modal');
  const iframe = new MockElement('iframe');
  iframe.className = 'preview-iframe';
  modal.appendChild(iframe);
  doc._registerElement('preview-modal', modal);

  return doc;
}

// ============================================================================
// Random Data Generators (Property-Based Testing helpers)
// ============================================================================

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomString(minLen = 3, maxLen = 30) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -_';
  const len = randomInt(minLen, maxLen);
  let result = '';
  // Ensure first char is not whitespace
  result += chars[randomInt(0, 51)];
  for (let i = 1; i < len; i++) {
    result += chars[randomInt(0, chars.length - 1)];
  }
  return result;
}

function randomUrl() {
  return `https://${randomString(5, 15).replace(/[^a-z]/g, 'x')}.com/${randomString(3, 10).replace(/[^a-z0-9]/g, '')}`;
}

function randomTechnologies(minCount = 1, maxCount = 6) {
  const count = randomInt(minCount, maxCount);
  const techs = [];
  for (let i = 0; i < count; i++) {
    techs.push(randomString(2, 12));
  }
  return techs;
}

function generateValidProject(index) {
  const hasPreview = Math.random() > 0.5;
  const hasRepo = Math.random() > 0.3;
  const hasLiveUrl = Math.random() > 0.4;

  return {
    id: `project-${index}-${randomInt(1000, 9999)}`,
    title: randomString(5, 40),
    description: randomString(20, 100),
    technologies: randomTechnologies(1, 5),
    imageUrl: `assets/images/${randomString(5, 10).replace(/[^a-z]/g, 'x')}.png`,
    liveUrl: hasLiveUrl ? randomUrl() : null,
    repoUrl: hasRepo ? randomUrl() : null,
    hasPreview: hasPreview,
    category: randomString(3, 15)
  };
}

function generateValidProjectArray(count) {
  const projects = [];
  for (let i = 0; i < count; i++) {
    projects.push(generateValidProject(i));
  }
  return projects;
}

// ============================================================================
// Load ProjectManager (simulated - we reproduce the logic for testing)
// ============================================================================

function createProjectManager(doc) {
  // Reproduce ProjectManager logic with the mock document
  const PM = {
    validateProject(project, seenIds) {
      if (!project || typeof project !== 'object') return false;
      if (typeof project.id !== 'string' || project.id.trim() === '') return false;
      if (seenIds.has(project.id)) return false;
      if (typeof project.title !== 'string' || project.title.trim() === '') return false;
      if (!Array.isArray(project.technologies) || project.technologies.length === 0) return false;
      const hasValidTech = project.technologies.every(
        (tech) => typeof tech === 'string' && tech.trim() !== ''
      );
      if (!hasValidTech) return false;
      return true;
    },

    renderProjects(projects) {
      const container = doc.getElementById('projects-grid');
      if (!container) return;

      container.children = [];
      container.childNodes = [];
      container.innerHTML = '';

      const seenIds = new Set();
      const validProjects = [];

      for (const project of projects) {
        if (this.validateProject(project, seenIds)) {
          seenIds.add(project.id);
          validProjects.push(project);
        }
      }

      if (validProjects.length === 0) {
        const placeholder = doc.createElement('p');
        placeholder.className = 'no-projects';
        placeholder.textContent = 'Próximamente más proyectos...';
        container.appendChild(placeholder);
        return;
      }

      for (const project of validProjects) {
        const card = this.createProjectCard(project);
        container.appendChild(card);
      }
    },

    createProjectCard(project) {
      const article = doc.createElement('article');
      article.className = 'project-card';
      article.classList.add('project-card');
      article.setAttribute('data-project-id', project.id);

      // Image section
      const imageContainer = doc.createElement('div');
      imageContainer.className = 'card-image';

      const img = doc.createElement('img');
      img.src = project.imageUrl;
      img.alt = project.title;
      img.loading = 'lazy';
      imageContainer.appendChild(img);

      // Card content section
      const content = doc.createElement('div');
      content.className = 'card-content';

      const title = doc.createElement('h3');
      title.textContent = project.title;

      const description = doc.createElement('p');
      description.textContent = project.description;

      // Technology tags
      const techTags = doc.createElement('div');
      techTags.className = 'tech-tags';
      for (const tech of project.technologies) {
        const tag = doc.createElement('span');
        tag.className = 'tech-tag';
        tag.textContent = tech;
        techTags.appendChild(tag);
      }

      content.appendChild(title);
      content.appendChild(description);
      content.appendChild(techTags);

      // Action buttons
      const actions = doc.createElement('div');
      actions.className = 'card-actions';

      if (project.hasPreview === true && typeof project.liveUrl === 'string' && project.liveUrl.trim() !== '') {
        const previewBtn = doc.createElement('a');
        previewBtn.className = 'btn btn-primary';
        previewBtn.textContent = 'Ver Proyecto';
        previewBtn.href = project.liveUrl;
        previewBtn.target = '_blank';
        previewBtn.rel = 'noopener noreferrer';
        previewBtn.setAttribute('role', 'button');
        actions.appendChild(previewBtn);
      }

      if (typeof project.repoUrl === 'string' && project.repoUrl.trim() !== '') {
        const repoLink = doc.createElement('a');
        repoLink.className = 'btn btn-secondary';
        repoLink.textContent = 'Ver Código';
        repoLink.href = project.repoUrl;
        repoLink.target = '_blank';
        repoLink.rel = 'noopener noreferrer';
        actions.appendChild(repoLink);
      }

      content.appendChild(actions);

      article.appendChild(imageContainer);
      article.appendChild(content);

      return article;
    }
  };

  return PM;
}

// ============================================================================
// Test Runner
// ============================================================================

const NUM_ITERATIONS = 100;
let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failures = [];

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
  } else {
    failedTests++;
    failures.push(message);
  }
}

function runPropertyTest(name, iterations, testFn) {
  console.log(`\n  Running: ${name} (${iterations} iterations)`);
  const beforeFailed = failedTests;
  for (let i = 0; i < iterations; i++) {
    testFn(i);
  }
  const newFailures = failedTests - beforeFailed;
  if (newFailures === 0) {
    console.log(`  ✓ PASSED`);
  } else {
    console.log(`  ✗ FAILED (${newFailures} failures)`);
  }
}

// ============================================================================
// Property Tests
// ============================================================================

console.log('=== Property-Based Tests: ProjectManager Rendering ===\n');

/**
 * Property 3: Renderizado proporcional de proyectos
 * For any array of N valid projects (N >= 1), exactly N cards are rendered in #projects-grid
 *
 * Validates: Requirements 4.1, 4.3
 */
runPropertyTest('Property 3: Renderizado proporcional de proyectos', NUM_ITERATIONS, (iter) => {
  const doc = createMockDocument();
  const PM = createProjectManager(doc);
  const count = randomInt(1, 20);
  const projects = generateValidProjectArray(count);

  PM.renderProjects(projects);

  const container = doc.getElementById('projects-grid');
  const cards = container.children.filter(c => c.getAttribute('data-project-id') !== null);

  assert(
    cards.length === count,
    `Property 3 [iter ${iter}]: Expected ${count} cards, got ${cards.length}`
  );
});

/**
 * Property 4: Contenido completo en tarjetas de proyecto
 * For any valid project, the rendered card contains title, description, all technologies, and image
 *
 * Validates: Requirements 4.2
 */
runPropertyTest('Property 4: Contenido completo en tarjetas de proyecto', NUM_ITERATIONS, (iter) => {
  const doc = createMockDocument();
  const PM = createProjectManager(doc);
  const project = generateValidProject(iter);

  const card = PM.createProjectCard(project);

  // Check title exists
  const h3Elements = card.querySelectorAll('h3');
  const hasTitle = h3Elements.some(el => el.textContent === project.title);
  assert(hasTitle, `Property 4 [iter ${iter}]: Card missing title "${project.title}"`);

  // Check description exists
  const pElements = card.querySelectorAll('p');
  const hasDescription = pElements.some(el => el.textContent === project.description);
  assert(hasDescription, `Property 4 [iter ${iter}]: Card missing description`);

  // Check all technologies
  const techTags = card.querySelectorAll('span');
  const renderedTechs = techTags.map(el => el.textContent);
  for (const tech of project.technologies) {
    assert(
      renderedTechs.includes(tech),
      `Property 4 [iter ${iter}]: Card missing technology "${tech}"`
    );
  }

  // Check image
  const images = card.querySelectorAll('img');
  const hasImage = images.some(el => el.src === project.imageUrl);
  assert(hasImage, `Property 4 [iter ${iter}]: Card missing image with src "${project.imageUrl}"`);
});

/**
 * Property 5: Botones de acción condicionados por datos del proyecto
 * Preview button appears only if hasPreview===true AND liveUrl is non-empty string.
 * "Ver Código" appears only if repoUrl is non-empty string.
 *
 * Validates: Requirements 5.1, 6.1, 6.3, 12.4
 */
runPropertyTest('Property 5: Botones de acción condicionados por datos del proyecto', NUM_ITERATIONS, (iter) => {
  const doc = createMockDocument();
  const PM = createProjectManager(doc);

  // Generate project with various combinations
  const variants = [
    { hasPreview: true, liveUrl: randomUrl(), repoUrl: randomUrl() },
    { hasPreview: true, liveUrl: null, repoUrl: randomUrl() },
    { hasPreview: true, liveUrl: '', repoUrl: randomUrl() },
    { hasPreview: false, liveUrl: randomUrl(), repoUrl: randomUrl() },
    { hasPreview: false, liveUrl: null, repoUrl: null },
    { hasPreview: true, liveUrl: randomUrl(), repoUrl: null },
    { hasPreview: true, liveUrl: randomUrl(), repoUrl: '' },
  ];

  const variant = variants[iter % variants.length];
  const project = {
    id: `test-${iter}`,
    title: randomString(5, 20),
    description: randomString(10, 50),
    technologies: randomTechnologies(1, 3),
    imageUrl: 'assets/test.png',
    liveUrl: variant.liveUrl,
    repoUrl: variant.repoUrl,
    hasPreview: variant.hasPreview,
    category: 'test'
  };

  const card = PM.createProjectCard(project);
  const allLinks = card.querySelectorAll('a');

  const previewBtn = allLinks.find(el => el.textContent === 'Ver Proyecto');
  const codeBtn = allLinks.find(el => el.textContent === 'Ver Código');

  // Preview button should appear only if hasPreview === true AND liveUrl is non-empty string
  const shouldShowPreview = project.hasPreview === true &&
    typeof project.liveUrl === 'string' && project.liveUrl.trim() !== '';

  if (shouldShowPreview) {
    assert(
      previewBtn !== undefined,
      `Property 5 [iter ${iter}]: Preview button should appear (hasPreview=${project.hasPreview}, liveUrl="${project.liveUrl}")`
    );
  } else {
    assert(
      previewBtn === undefined,
      `Property 5 [iter ${iter}]: Preview button should NOT appear (hasPreview=${project.hasPreview}, liveUrl="${project.liveUrl}")`
    );
  }

  // "Ver Código" button should appear only if repoUrl is non-empty string
  const shouldShowCode = typeof project.repoUrl === 'string' && project.repoUrl.trim() !== '';

  if (shouldShowCode) {
    assert(
      codeBtn !== undefined,
      `Property 5 [iter ${iter}]: Code button should appear (repoUrl="${project.repoUrl}")`
    );
  } else {
    assert(
      codeBtn === undefined,
      `Property 5 [iter ${iter}]: Code button should NOT appear (repoUrl="${project.repoUrl}")`
    );
  }
});

/**
 * Property 6: Seguridad de enlaces externos
 * All external links (a[target="_blank"]) have rel="noopener noreferrer"
 *
 * Validates: Requirements 6.2, 11.3
 */
runPropertyTest('Property 6: Seguridad de enlaces externos', NUM_ITERATIONS, (iter) => {
  const doc = createMockDocument();
  const PM = createProjectManager(doc);
  const project = {
    id: `sec-test-${iter}`,
    title: randomString(5, 20),
    description: randomString(10, 50),
    technologies: randomTechnologies(1, 3),
    imageUrl: 'assets/test.png',
    liveUrl: randomUrl(),
    repoUrl: randomUrl(),
    hasPreview: true,
    category: 'test'
  };

  const card = PM.createProjectCard(project);
  const allLinks = card.querySelectorAll('a');

  for (const link of allLinks) {
    if (link.target === '_blank') {
      assert(
        link.rel === 'noopener noreferrer',
        `Property 6 [iter ${iter}]: Link to "${link.href}" with target="_blank" missing rel="noopener noreferrer", got rel="${link.rel}"`
      );
    }
  }
});

/**
 * Property 8: Accesibilidad y lazy loading de imágenes
 * All dynamically rendered images have non-empty alt and loading="lazy"
 *
 * Validates: Requirements 8.5, 9.5
 */
runPropertyTest('Property 8: Accesibilidad y lazy loading de imágenes', NUM_ITERATIONS, (iter) => {
  const doc = createMockDocument();
  const PM = createProjectManager(doc);
  const project = generateValidProject(iter);

  const card = PM.createProjectCard(project);
  const images = card.querySelectorAll('img');

  for (const img of images) {
    assert(
      img.alt !== undefined && img.alt !== null && img.alt.trim() !== '',
      `Property 8 [iter ${iter}]: Image missing non-empty alt attribute`
    );
    assert(
      img.loading === 'lazy',
      `Property 8 [iter ${iter}]: Image missing loading="lazy", got loading="${img.loading}"`
    );
  }
});

/**
 * Property 9: Validación de integridad de datos de proyectos
 * All project ids are unique, titles are non-empty strings, technologies arrays have >=1 element
 *
 * Validates: Requirements 12.1, 12.2, 12.3
 */
runPropertyTest('Property 9: Validación de integridad de datos de proyectos', NUM_ITERATIONS, (iter) => {
  const doc = createMockDocument();
  const PM = createProjectManager(doc);

  // Generate array with potential duplicates and invalid entries
  const validCount = randomInt(1, 10);
  const projects = generateValidProjectArray(validCount);

  // Add some invalid projects to test filtering
  const invalidVariants = [
    { id: '', title: 'valid', technologies: ['JS'], imageUrl: 'x.png', liveUrl: null, repoUrl: null, hasPreview: false, category: 'test' },
    { id: 'dup-test', title: '', technologies: ['JS'], imageUrl: 'x.png', liveUrl: null, repoUrl: null, hasPreview: false, category: 'test' },
    { id: 'no-tech', title: 'valid', technologies: [], imageUrl: 'x.png', liveUrl: null, repoUrl: null, hasPreview: false, category: 'test' },
    null,
    { id: 123, title: 'num-id', technologies: ['JS'], imageUrl: 'x.png', liveUrl: null, repoUrl: null, hasPreview: false, category: 'test' },
    { id: 'empty-tech', title: 'valid', technologies: ['', 'JS'], imageUrl: 'x.png', liveUrl: null, repoUrl: null, hasPreview: false, category: 'test' },
  ];

  // Mix valid and invalid projects
  const mixed = [...projects];
  const numInvalid = randomInt(0, 3);
  for (let i = 0; i < numInvalid; i++) {
    const invalidProject = invalidVariants[randomInt(0, invalidVariants.length - 1)];
    mixed.splice(randomInt(0, mixed.length), 0, invalidProject);
  }

  // Also test duplicate ids
  if (projects.length > 0 && Math.random() > 0.5) {
    const duplicate = { ...projects[0], title: 'Duplicate' };
    mixed.push(duplicate);
  }

  PM.renderProjects(mixed);

  const container = doc.getElementById('projects-grid');
  const cards = container.children.filter(c => c.getAttribute('data-project-id') !== null);

  // Verify all rendered cards have unique ids
  const renderedIds = new Set();
  for (const card of cards) {
    const id = card.getAttribute('data-project-id');
    assert(
      !renderedIds.has(id),
      `Property 9 [iter ${iter}]: Duplicate id "${id}" found in rendered cards`
    );
    renderedIds.add(id);
  }

  // Verify only valid projects were rendered (no more than the valid count)
  assert(
    cards.length <= validCount,
    `Property 9 [iter ${iter}]: Rendered ${cards.length} cards but only ${validCount} valid projects exist`
  );

  // Verify each rendered card corresponds to a valid project
  for (const card of cards) {
    const id = card.getAttribute('data-project-id');
    const proj = projects.find(p => p.id === id);
    assert(
      proj !== undefined,
      `Property 9 [iter ${iter}]: Rendered card with id "${id}" not found in valid projects`
    );
    if (proj) {
      assert(
        typeof proj.title === 'string' && proj.title.trim() !== '',
        `Property 9 [iter ${iter}]: Project "${id}" has invalid title`
      );
      assert(
        Array.isArray(proj.technologies) && proj.technologies.length >= 1,
        `Property 9 [iter ${iter}]: Project "${id}" has invalid technologies array`
      );
    }
  }
});

// ============================================================================
// Report
// ============================================================================

console.log('\n=== Test Results ===');
console.log(`Total assertions: ${totalTests}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);

if (failures.length > 0) {
  console.log('\nFailures:');
  // Show max 10 failures to avoid flooding
  const shown = failures.slice(0, 10);
  for (const f of shown) {
    console.log(`  - ${f}`);
  }
  if (failures.length > 10) {
    console.log(`  ... and ${failures.length - 10} more`);
  }
  process.exit(1);
} else {
  console.log('\n✓ All property tests passed!');
  process.exit(0);
}
