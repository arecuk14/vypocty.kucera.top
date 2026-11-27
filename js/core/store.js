/* ==========================================================================
   Strojařské výpočty – DATOVÁ VRSTVA
   Hybridní model dat pro statický hosting (GitHub Pages):
     1) vestavěná záložní data (js/core/data.js – SK.fallback)
     2) publikovaná konfigurace data/*.json (načítá se fetch, přepíše zálohu)
     3) lokální úpravy administrátora v localStorage (přepíší publikovaná data)
   Export z Admin režimu vytvoří JSON soubory pro nahrání do repozitáře.
   ========================================================================== */
(function () {
  'use strict';
  const SK = (window.SK = window.SK || {});

  /* bezpečný přístup k localStorage */
  const ls = (SK.ls = {
    get(k, d = null) { try { const s = localStorage.getItem(k); return s === null ? d : JSON.parse(s); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* nedostupné */ } },
  });

  const KINDS = {
    materials: { file: 'data/materials.json', key: 'sk:adm:materials', title: 'Materiály' },
    profiles: { file: 'data/profiles.json', key: 'sk:adm:profiles', title: 'Profily' },
    standards: { file: 'data/standards.json', key: 'sk:adm:standards', title: 'Normalizované tabulky' },
    custom: { file: 'data/custom-calculators.json', key: 'sk:adm:custom', title: 'Vlastní výpočty' },
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));

  const store = (SK.store = {
    KINDS,
    docs: {},        // aktuálně platné surové dokumenty
    published: {},   // dokumenty načtené z data/*.json
    source: {},      // 'local' | 'json' | 'fallback'
    jsonOk: true,

    async load() {
      await Promise.all(Object.entries(KINDS).map(async ([k, d]) => {
        try {
          const r = await fetch(d.file, { cache: 'no-cache' });
          if (!r.ok) throw new Error(r.status);
          this.published[k] = await r.json();
        } catch (e) { this.jsonOk = false; }
      }));
      Object.keys(KINDS).forEach((k) => {
        const local = ls.get(KINDS[k].key);
        if (local) { this.docs[k] = local; this.source[k] = 'local'; }
        else if (this.published[k]) { this.docs[k] = this.published[k]; this.source[k] = 'json'; }
        else { this.docs[k] = { version: 1 }; this.source[k] = 'fallback'; }
        this.apply(k);
      });
    },

    /** sloučení vestavěných dat s dokumentem: položky dokumentu přepisují / doplňují podle klíče, removed odebírá */
    merged(k) {
      const doc = this.docs[k] || {};
      const spec = { materials: ['materials', 'key'], profiles: ['series', 'id'], standards: ['tables', 'id'] }[k];
      if (!spec) return doc;
      const [list, key] = spec;
      const base = (SK.fallback[k] && SK.fallback[k][list]) || [];
      const removed = new Set(doc.removed || []);
      const map = new Map();
      base.forEach((x) => { if (x && !removed.has(x[key])) map.set(x[key], x); });
      (doc[list] || []).forEach((x) => { if (x && x[key] !== undefined && !removed.has(x[key])) map.set(x[key], x); });
      return { [list]: [...map.values()], removed: [...removed] };
    },
    /** promítnutí dokumentu do runtime dat */
    apply(k) {
      const m = this.merged(k);
      if (k === 'materials') {
        const M = {};
        (m.materials || []).forEach((x) => { M[x.key] = SK.normMaterial(x); });
        if (Object.keys(M).length) SK.data.materials = M;
      } else if (k === 'profiles') {
        const P = SK.normProfiles(m);
        SK.data.profiles = P.profiles;
        SK.data.profileSeries = P.meta;
      } else if (k === 'standards') {
        SK.data.standards = m.tables || [];
      } else if (k === 'custom') {
        if (SK.custom) SK.custom.sync(this.docs[k]);
      }
    },

    /** uložení lokální (admin) úpravy */
    save(k, doc) {
      this.docs[k] = doc;
      this.source[k] = 'local';
      const ok = ls.set(KINDS[k].key, doc);
      this.apply(k);
      if (SK.onDataChange) SK.onDataChange(k);
      return ok;
    },
    /** zahození lokálních úprav → návrat k publikovaným datům */
    revert(k) {
      ls.del(KINDS[k].key);
      this.docs[k] = this.published[k] ? this.published[k] : { version: 1 };
      this.source[k] = this.published[k] ? 'json' : 'fallback';
      this.apply(k);
      if (SK.onDataChange) SK.onDataChange(k);
    },
    hasLocal(k) { return this.source[k] === 'local'; },
    /** pracovní kopie pro Admin (sloučená s vestavěnými daty) */
    doc(k) { return clone(k === 'custom' ? this.docs[k] : Object.assign({}, this.docs[k], this.merged(k))); },

    /** stažení souboru */
    download(name, text, type = 'application/json') {
      const blob = new Blob([text], { type: type + ';charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    exportKind(k) {
      const doc = Object.assign({ version: 1, exported: new Date().toISOString() }, this.docs[k]);
      this.download(KINDS[k].file.split('/').pop(), JSON.stringify(doc, null, 2));
    },
    exportAll() {
      const all = { type: 'sk-config', version: 1, exported: new Date().toISOString() };
      Object.keys(KINDS).forEach((k) => { all[k] = this.docs[k]; });
      all.notes = ls.get('sk:notes', {});
      this.download('vypocty-konfigurace.json', JSON.stringify(all, null, 2));
    },
    /** import souboru – rozpozná celkovou konfiguraci i jednotlivé dokumenty */
    importText(text) {
      const o = JSON.parse(text);
      const done = [];
      if (o.type === 'sk-config') {
        Object.keys(KINDS).forEach((k) => { if (o[k]) { this.save(k, o[k]); done.push(KINDS[k].title); } });
        if (o.notes) { ls.set('sk:notes', Object.assign(ls.get('sk:notes', {}), o.notes)); done.push('Poznámky'); }
      } else if (o.materials) { this.save('materials', o); done.push(KINDS.materials.title); }
      else if (o.series) { this.save('profiles', o); done.push(KINDS.profiles.title); }
      else if (o.tables) { this.save('standards', o); done.push(KINDS.standards.title); }
      else if (o.calculators) { this.save('custom', o); done.push(KINDS.custom.title); }
      else if (o.type === 'sk-notes') { ls.set('sk:notes', Object.assign(ls.get('sk:notes', {}), o.notes || {})); done.push('Poznámky'); }
      if (!done.length) throw new Error('Soubor neobsahuje rozpoznatelnou konfiguraci.');
      return done;
    },
  });

  /* ---------------- oblíbené, naposledy použité, poznámky ---------------- */
  const listToggle = (key, id) => {
    const a = ls.get(key, []);
    const i = a.indexOf(id);
    if (i >= 0) a.splice(i, 1); else a.unshift(id);
    ls.set(key, a);
    return i < 0;
  };
  SK.fav = {
    list: () => ls.get('sk:fav', []),
    has: (id) => ls.get('sk:fav', []).includes(id),
    toggle: (id) => listToggle('sk:fav', id),
  };
  SK.recent = {
    list: () => ls.get('sk:recent', []),
    push(id) {
      const a = ls.get('sk:recent', []).filter((x) => x !== id);
      a.unshift(id);
      ls.set('sk:recent', a.slice(0, 12));
    },
    clear: () => ls.del('sk:recent'),
  };
  SK.notes = {
    all: () => ls.get('sk:notes', {}),
    get: (id) => ls.get('sk:notes', {})[id] || '',
    set(id, text) {
      const o = ls.get('sk:notes', {});
      if (text && text.trim()) o[id] = text; else delete o[id];
      ls.set('sk:notes', o);
    },
    export() { store.download('poznamky.json', JSON.stringify({ type: 'sk-notes', version: 1, notes: ls.get('sk:notes', {}) }, null, 2)); },
  };
})();
