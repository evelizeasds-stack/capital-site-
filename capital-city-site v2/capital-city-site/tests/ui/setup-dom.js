const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
global.window = dom.window; global.document = dom.window.document; global.navigator = dom.window.navigator;
global.HTMLElement = dom.window.HTMLElement; global.Node = dom.window.Node; global.MutationObserver = dom.window.MutationObserver;
global.getComputedStyle = dom.window.getComputedStyle; global.IS_REACT_ACT_ENVIRONMENT = true;
global.Event = dom.window.Event; global.KeyboardEvent = dom.window.KeyboardEvent;
window.scrollTo = () => {};
