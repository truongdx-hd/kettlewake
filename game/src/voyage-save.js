// One voyage at a time is kept in the browser, so a closed tab is only a pause.
const SHELF = 'kettlewake-voyage';

export function keepVoyage(v) { try { localStorage.setItem(SHELF, JSON.stringify(v)); } catch { /* private windows may refuse; the voyage simply is not kept */ } }
export function forgetVoyage() { try { localStorage.removeItem(SHELF); } catch { /* nothing was kept */ } }
export function keptVoyage() { try { return JSON.parse(localStorage.getItem(SHELF)); } catch { return null; } }
