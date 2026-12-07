import{THEMES}from'./config.js';
import{$}from'./db.js';
export function applyTheme(n){const t=THEMES[n]?n:'default';document.documentElement.dataset.theme=t;$('#badge').textContent=THEMES[t][1]}
