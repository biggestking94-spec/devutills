import { $, $$ } from "./dom.js";
export function setActiveNavigation(view, category = null) { $$(".nav-link").forEach(link => { link.classList.toggle("active", (link.dataset.view === view && !category) || (category && link.dataset.category === category)); }); }
export function showView(viewId) { $$(".page-view").forEach(view => view.classList.toggle("hidden", view.id !== viewId)); window.scrollTo({top:0, behavior:"smooth"}); }
export function closeSidebar() { $("#sidebar").classList.remove("open"); }