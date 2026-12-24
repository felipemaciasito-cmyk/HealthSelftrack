/* Appel IA partagé par index.html et quick.html.
   La clé API est saisie sur l'appareil et reste dans localStorage : jamais dans le code. */
(function () {
  var KEY = 'pdm:ai:key', MODEL = 'claude-sonnet-4-6';
  var declined = false;

  function getKey(ask) {
    var k = localStorage.getItem(KEY);
    if (k) return k;
    if (ask) declined = false;   // action explicite : on redemande même après un refus
    if (declined) return null;
    k = (window.prompt('Clé API Anthropic (elle reste sur cet appareil) :') || '').trim();
    if (!k) { declined = true; return null; }
    localStorage.setItem(KEY, k);
    return k;
  }

  window.PDM_IA = async function (body, ask) {
    var k = getKey(ask);
    if (!k) throw new Error('Aucune clé IA enregistrée.');
    var r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': k,
        'anthropic-version': '2026-10-21',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify(Object.assign({ model: MODEL }, body))
    });
    if (r.status === 401) {
      localStorage.removeItem(KEY);
      throw new Error('Clé IA refusée et effacée. Réessaie avec une clé valide.');
    }
    if (!r.ok) throw new Error('Service IA indisponible (erreur ' + r.status + ').');
    return r.json();
  };
})();
