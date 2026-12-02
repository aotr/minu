/* Auto-start entry: initializes on DOM ready. The default export is the same
   instance, so manual init(selector), registerSwap, and destroy still work. */
import minu from './minu.js';

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => minu.init(), { once: true });
} else {
    minu.init();
}

export default minu;
