/**
 * Map popup markup for a hotspot. Kept separate from mapView.js so it has no
 * dependency on the store or the global Leaflet object.
 */

import { escapeHtml } from '../utils/escapeHtml.js';

/**
 * @param {{lat: number, lon: number, name: string, speciesCount?: number}} h
 * @returns {string}
 */
export function buildHotspotPopupHtml(h) {
    return `
            <strong>${escapeHtml(h.name)}</strong><br>
            ${escapeHtml(h.speciesCount || '?')} species<br>
            <button class="btn btn--primary" style="margin-top:8px;padding:4px 8px;font-size:12px;cursor:pointer;"
                    data-hotspot-lat="${escapeHtml(h.lat)}" data-hotspot-lon="${escapeHtml(h.lon)}" data-hotspot-name="${escapeHtml(h.name)}">
                Check Weather
            </button>
        `;
}
