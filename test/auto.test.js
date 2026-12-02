const assert = require('node:assert');
const { afterEach, test } = require('node:test');
const { JSDOM } = require('jsdom');

let dom;
let instance;

const tick = (ms = 10) => new Promise((resolve) => setTimeout(resolve, ms));

const setup = (html) => {
    dom = new JSDOM(html, { url: 'http://localhost/', pretendToBeVisual: true });
    global.window = dom.window;
    global.document = dom.window.document;
    global.location = dom.window.location;
    global.CustomEvent = dom.window.CustomEvent;
    global.FormData = dom.window.FormData;
    global.URLSearchParams = dom.window.URLSearchParams;
    global.confirm = () => true;
    global.IntersectionObserver = class {
        observe() {}
        disconnect() {}
    };
    return dom;
};

const respond = (html) => {
    const calls = [];
    global.fetch = async (url, options = {}) => {
        calls.push({ url, options });
        return new Response(html, { status: 200, headers: {} });
    };
    return calls;
};

afterEach(() => {
    try {
        if (instance) instance.destroy();
    } catch (error) {
        // already destroyed
    }
    instance = null;
    delete global.fetch;
    if (dom) dom.window.close();
    dom = null;
});

test('auto build initializes on DOM ready without an explicit init call', async () => {
    setup('<div id="app" minu-get="/frag"><div minu-content></div></div>');
    const calls = respond('<b>auto</b>');

    instance = require('../dist/minu.auto.js');
    if (document.readyState === 'loading') {
        await new Promise((resolve) => {
            document.addEventListener('DOMContentLoaded', resolve, { once: true });
            if (document.readyState !== 'loading') resolve();
        });
    }
    await tick();

    assert.equal(calls.length, 1);
    assert.equal(document.querySelector('[minu-content]').innerHTML, '<b>auto</b>');
});

test('auto build initializes immediately when the document is already loaded', async () => {
    const page = setup('<div id="app" minu-get="/frag"><div minu-content></div></div>');
    await new Promise((resolve) => {
        if (document.readyState === 'complete') resolve();
        else page.window.addEventListener('load', resolve, { once: true });
    });
    assert.equal(document.readyState, 'complete');
    const calls = respond('<b>ready</b>');

    delete require.cache[require.resolve('../dist/minu.auto.js')];
    instance = require('../dist/minu.auto.js');
    await tick();

    assert.equal(calls.length, 1);
    assert.equal(document.querySelector('[minu-content]').innerHTML, '<b>ready</b>');
});
