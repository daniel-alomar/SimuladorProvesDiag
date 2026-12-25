// Bundle local modules for offline use. Run with node build.mjs [--check].
import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('./',import.meta.url);
const read=file=>readFileSync(new URL('src/'+file,root),'utf8');
const json=file=>JSON.parse(read('content/'+file+'.json'));
const languages=['ca','es','en'];
const byLanguage=f=>Object.fromEntries(languages.map(lang=>[lang,f(lang)]));
const translations=byLanguage(lang=>({...json('translations/'+lang),...json('guide')[lang],...json('quiz')[lang]}));
const handbook=byLanguage(lang=>read('content/handbook/'+lang+'.html'));
const encode=value=>JSON.stringify(value).replaceAll('</script','<\\/script');
const modules=names=>names.split(' ').map(n=>read('js/'+n+'.js')).join('\n');
const code=[
 modules('config'),read('content/scenarios.js'),modules('statistics storage'),
 '    const I18N = '+encode(translations)+';',read('content/questions.js'),
 '    const HANDBOOK = '+encode(handbook)+';',
 modules('language render charts controls samples model sequence compare navigation events demos quiz start')
].join('\n');
new Script(code);
const css='base learning panels samples workspace guide quiz'.split(' ').map(n=>read('styles/'+n+'.css')).join('\n');
const html=read('index.html').replace('<!--styles-->',()=>css).replace('<!--guide-->',()=>read('guide.html')).replace('<!--quiz-->',()=>read('quiz.html')).replace('/* scripts */',()=>code);
for(const file of ['index.html','simulador-diagnostic-firefox.html','simulador-resum-compatible.html','simulador-resum-revisat.html']){
 const url=new URL(file,root);
 if(process.argv.includes('--check'))assert.ok(html===readFileSync(url,'utf8'),file+' is stale');
 else writeFileSync(url,html);
}
