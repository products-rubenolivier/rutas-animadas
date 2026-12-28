// Trazo · genera el HTML portátil sin dependencias ni descargas.
const fs = require('node:fs');
const path = require('node:path');
const file = name => path.join(__dirname, name);
const read = name => fs.readFileSync(file('src/' + name), 'utf8');
const modules = ['draw', 'camera', 'parts', 'fonts', 'labels', 'project', 'edit', 'viewport', 'inspector', 'welcome', 'export', 'mp4'];
const script = modules.map(name => read(name + '.js')).join('\n') + '\nwindow.ready=restoreFonts();';
let html = read('index.html')
  .replace('@@CSS@@', () => read('base.css') + read('layout.css')+read('studio.css'))
  .replace('@@SCRIPT@@', () => script);
for (const [key, name] of Object.entries({ IMAGE: 'Bahia', LOT: 'Lote', COAST: 'Costa' })) {
  const data = fs.readFileSync(file('assets/' + name + '.png')).toString('base64');
  html = html.replace('@@' + key + '@@', () => data);
}
html=html.replace('@@LOGO@@',()=>fs.readFileSync(file('assets/ro.svg')).toString('base64'));
for (let i=0;i<3;i++) html=html.replace('@@DEMO'+i+'@@',()=>fs.readFileSync(file('assets/demo'+i+'.jpg')).toString('base64'));
if (/@@[A-Z0-9]+@@/.test(html)) throw Error('Faltan recursos para construir Trazo');
fs.writeFileSync(file('Rutas.html'), html);
console.log('Rutas.html generado');

