/* Comfort settings affect presentation only. The simulation keeps its own clock. */
'use strict';

window.HH_ACCESS = (() => {
  const system = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = false;
  let highContrast = false;

  function apply(prefs = {}) {
    reduceMotion = typeof prefs.reduceMotion === 'boolean' ? prefs.reduceMotion : !!(system && system.matches);
    highContrast = prefs.highContrast === true;
    document.documentElement.classList.toggle('hh-still', reduceMotion);
    document.documentElement.classList.toggle('hh-contrast', highContrast);
  }
  apply();
  return {
    apply,
    get reduceMotion() { return reduceMotion; },
    get highContrast() { return highContrast; }
  };
})();
