// La biblioteca vive en el perfil local. El proyecto lleva solo la fuente en uso.
const fontList = $('font');
const faces = new Map();
const systemFonts = new Set(Array.from(fontList.options, option => option.value));
const customFonts = document.createElement('optgroup');
customFonts.label = 'Mis fuentes';
fontList.prepend(customFonts);
let fontDB;
function face() { return fontList.value || 'Arial' }

function openFontDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('trazo-ro-fonts', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('fonts');
      request.result.createObjectStore('settings');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = request.onblocked = () => reject(Error('Almacenamiento no disponible'));
  });
}

function writeFonts(selected, action) {
  return new Promise((resolve, reject) => {
    const tx = fontDB.transaction(['fonts', 'settings'], 'readwrite');
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    const fonts = tx.objectStore('fonts');
    if (action === 'save') fonts.put(faces.get(selected).data, selected);
    if (action === 'forget') fonts.delete(selected);
    tx.objectStore('settings').put(action === 'forget' ? 'Arial' : selected, 'active');
  });
}

function fontStatus(text = '') {
  const current = faces.get(face());
  $('fontStatus').textContent = text || (current ? (current.saved ? 'Guardada en este navegador' : 'Fuente de este proyecto') : '');
  $('forgetFont').hidden = !current;
  $('fontInfo').hidden = !current && !text;
}

async function installFace(obj, key, saved = false) {
  if (!obj || typeof obj.url !== 'string' || obj.url.length > 24001024 ||
      !/^data:[^,]*;base64,/.test(obj.url)) throw Error('Fuente incorrecta');
  const payload = obj.url.slice(obj.url.indexOf(',') + 1);
  for (const [id, row] of faces) {
    if (row.data.url.endsWith(',' + payload)) return id;
  }
  const family = key || 'TrazoLocal' + Date.now() + '_' + faces.size;
  const bytes = Uint8Array.from(atob(payload), c => c.charCodeAt(0));
  const font = await new FontFace(family, bytes).load();
  const name = String(obj.name || 'Mi fuente').slice(0,120);
  const names = Array.from(customFonts.children, o => o.textContent);
  let title = name, n = 2;
  while (names.includes(title)) title = name + ' (' + n++ + ')';
  const option = new Option(title, family);
  customFonts.append(option);
  document.fonts.add(font);
  faces.set(family, {font, option, data:{name, url:obj.url}, saved});
  return family;
}

async function rememberFont() {
  const selected = face(), row = faces.get(selected);
  fontStatus(row && !row.saved ? 'Guardando fuente…' : '');
  try {
    await writeFonts(selected, row && !row.saved ? 'save' : 'select');
    if (row) row.saved = true;
    if (face() === selected) fontStatus();
  } catch {
    if (face() === selected) fontStatus('No se pudo guardar en el navegador. Guarda el proyecto.');
  }
}

async function restoreFonts() {
  fontList.disabled = $('fontBtn').disabled = true;
  try {
    fontDB = await openFontDB();
    const tx = fontDB.transaction(['fonts', 'settings']);
    const table = tx.objectStore('fonts');
    const keys = table.getAllKeys(), data = table.getAll(), active = tx.objectStore('settings').get('active');
    await new Promise((ok, bad) => { tx.oncomplete = ok; tx.onabort = bad });
    for (let i = 0; i < keys.result.length; i++) {
      try { await installFace(data.result[i], keys.result[i], true) } catch {}
    }
    if (systemFonts.has(active.result) || faces.has(active.result)) fontList.value = active.result;
    fontStatus();
  } catch {
    fontStatus('Biblioteca local no disponible. Guarda la fuente con el proyecto.');
  } finally {
    fontList.disabled = $('fontBtn').disabled = false;
  }
}

fontList.addEventListener('change', rememberFont);
$('fontBtn').onclick = () => $('fontFile').click();
$('fontFile').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  fontList.disabled = $('fontBtn').disabled = true;
  try {
    if (!/\.(otf|ttf|woff2?)$/i.test(f.name) || f.size > 18000000) throw Error();
    const url = await new Promise((ok, bad) => {
      const reader = new FileReader();
      reader.onload = () => ok(reader.result);
      reader.onerror = bad;
      reader.readAsDataURL(f);
    });
    fontList.value = await installFace({url, name:f.name});
    paint();
    await rememberFont();
  } catch {
    fontStatus('Usa TTF, OTF, WOFF o WOFF2 de hasta 18 MB.');
  } finally {
    fontList.disabled = $('fontBtn').disabled = false;
  }
};
$('forgetFont').onclick = async () => {
  const selected = face(), row = faces.get(selected);
  if (!row || !confirm('¿Quitar «' + row.option.textContent + '» del editor? Los proyectos ya guardados conservarán su copia.')) return;
  try {
    if (row.saved) await writeFonts(selected, 'forget');
    row.option.remove();
    document.fonts.delete(row.font);
    faces.delete(selected);
    fontList.value = 'Arial';
    fontStatus();
    paint();
  } catch {
    fontStatus('No se pudo quitar la fuente del navegador.');
  }
};

