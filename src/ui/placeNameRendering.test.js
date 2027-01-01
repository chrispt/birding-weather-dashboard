import { describe, expect, test } from 'vitest';
import { buildLocationListHtml } from './locationListRenderer.js';
import { buildHotspotCardsHtml } from './hotspotsView.js';
import { buildHotspotPopupHtml } from './hotspotPopup.js';

const builders = [
  {
    label: 'location list',
    attr: 'data-name',
    build: (loc) => buildLocationListHtml([loc], false)
  },
  {
    label: 'saved location list',
    attr: 'data-name',
    build: (loc) => buildLocationListHtml([loc], true)
  },
  {
    label: 'hotspot cards',
    attr: 'data-name',
    build: (loc) => buildHotspotCardsHtml([loc])
  },
  {
    label: 'hotspot popup',
    attr: 'data-hotspot-name',
    build: (loc) => buildHotspotPopupHtml(loc)
  }
];

const place = (overrides) => ({ lat: 40.7, lon: -73.9, name: 'Central Park', speciesCount: 12, ...overrides });

// Mirrors what the browser does when it parses an attribute value.
const decode = (value) => value
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&amp;/g, '&');

const squash = (html) => html.replace(/\s+/g, ' ').trim();

describe.each(builders)('$label', ({ attr, build }) => {
  test('renders a hostile name as text, not markup', () => {
    const html = build(place({ name: '"><img src=x onerror=alert(1)><script>alert(2)</script>' }));

    expect(html).not.toContain('<img');
    expect(html).not.toContain('<script');
    expect(html).toContain('&lt;img');
    expect(html).toContain('&quot;&gt;');
  });

  test('does not let a name break out of an attribute', () => {
    const html = build(place({ name: 'x" onmouseover="alert(1)' }));

    expect(html).not.toContain('" onmouseover="');
  });

  test('keeps a name with & and quotes intact', () => {
    const name = 'Smith & Sons "Big" Marsh (O\'Neil)';
    const escaped = 'Smith &amp; Sons &quot;Big&quot; Marsh (O&#39;Neil)';
    const html = build(place({ name }));

    expect(html).toContain(`${attr}="${escaped}"`);
    expect(html).toMatch(/>\s*Smith &amp; Sons &quot;Big&quot; Marsh \(O&#39;Neil\)\s*</);
    expect(decode(html.match(new RegExp(`${attr}="([^"]*)"`))[1])).toBe(name);
  });

  test('escapes the non-name fields', () => {
    const html = build(place({ lat: '1" onclick="x', lon: '2" onfocus="y', speciesCount: '<b>9</b>' }));

    expect(html).not.toContain('" onclick="');
    expect(html).not.toContain('" onfocus="');
    expect(html).not.toContain('<b>');
  });
});

describe('ordinary names render the same markup as before', () => {
  test('location list', () => {
    expect(squash(buildLocationListHtml([place()], false))).toBe(
      '<button class="location-dropdown__item" data-lat="40.7" data-lon="-73.9" data-name="Central Park"> Central Park </button>'
    );
  });

  test('saved location list', () => {
    expect(squash(buildLocationListHtml([place()], true))).toBe(
      '<div class="location-dropdown__item location-dropdown__item--saved" data-lat="40.7" data-lon="-73.9" data-name="Central Park"> <span>Central Park</span> <button class="delete-btn" data-name="Central Park">\u00d7</button> </div>'
    );
  });

  test('hotspot cards', () => {
    expect(squash(buildHotspotCardsHtml([place()]))).toBe(
      '<div class="hotspot-card" data-lat="40.7" data-lon="-73.9" data-name="Central Park"> <div class="hotspot-card__name">Central Park</div> <div class="hotspot-card__species">12 species</div> </div>'
    );
  });

  test('hotspot popup', () => {
    expect(squash(buildHotspotPopupHtml(place()))).toBe(
      '<strong>Central Park</strong><br> 12 species<br> <button class="btn btn--primary" style="margin-top:8px;padding:4px 8px;font-size:12px;cursor:pointer;" data-hotspot-lat="40.7" data-hotspot-lon="-73.9" data-hotspot-name="Central Park"> Check Weather </button>'
    );
  });
});
