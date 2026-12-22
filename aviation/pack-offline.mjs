// Generate a portable, local-only practice edition from the versioned course files.
import {readFileSync,writeFileSync} from 'node:fs'
const src=name=>readFileSync(new URL('../retired-training/aviation/'+name,import.meta.url),'utf8')
const bundle=['data','practice','lessons','ground','cases','mock','workbench','lab','study']
  .map(name=>src(name+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
  .replace('<a href="#7">Save with academy account</a>','<a href="#10">Return to labs</a>')
  .replace('<a href="https://dispatchdeck.co.uk/academy" referrerpolicy="no-referrer">Continue separately in DispatchDeck ↗</a>','')
if(/<\/script/i.test(bundle)||/\bfetch\s*\(/.test(bundle))throw Error('Unexpected network or script marker')
writeFileSync(process.argv[2]||'Aviation-Academy-Practice.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Aviation Academy • Classroom edition</title><style>${src('style.css')}</style>
<header><div class="wrap"><div class="row"><strong class="brand">iTech Education / iTech Travel</strong><select aria-label="Study country" id="country"><option value="PK">Pakistan</option><option value="UK">United Kingdom</option><option value="DE">Germany</option></select></div>
<h1>Aviation Academy</h1><p>Classroom edition · 29 routes · Independent practice</p>
<nav><a href="#10">Practice labs</a><a href="#9">Study and exams</a><a href="#10/desk">Booking desk</a><a href="#10/plan">Lesson studio</a><a href="#10/review">Review practice</a></nav></div></header>
<main class="wrap" id="main"></main><footer class="wrap">Fictional data only. Download work before leaving an exercise. No sign-in, automatic saving, credit or live booking.</footer>
<script type="module">
${bundle}
const panel=document.querySelector('#main'),regionPicker=document.querySelector('#country')
function paint(){
 clearStudy()
 if(/^#9(?:\\/|$)/.test(location.hash))library(panel,regionPicker.value,()=>{})
 else lab(panel)
 window.scrollTo(0,0)
}
window.onhashchange=paint
regionPicker.onchange=()=>{location.hash='10';paint()}
paint()
</script></html>`)
