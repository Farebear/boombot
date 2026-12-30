import { existsSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const kit = 'Battle-Bonk-Presskit'
const film = kit + '/Trailer/battle-bonk-trailer-1080p.mp4'
const trailer = existsSync(film)
const mb = path => Math.round(statSync(path).size / 1e6) + ' MB'
const read = file => readFileSync(file, 'utf8')
const pages = ['site/battle-bonk.html','site/presskit/battle-bonk.html']
const video = trailer ? `<section class="band deep" id="trailer"><div class="wrap sec">
<h2>Trailer</h2>
<div class="frame"><video controls playsinline preload="none" poster="/site/assets/mir/poster.webp?v=bb1" width="1920" height="1080" aria-label="Battle Bonk trailer" src="/${film}"></video></div>
<a class="btn" href="/${film}" download>Download in 1080p, ${mb(film)}</a>
</div></section>` : ''
const updates = pages.map(page => {
  const press = page.includes('/presskit/')
  let html = read(page)
  function set(key, content) {
    const start = '<!-- ' + key + ':start -->', end = '<!-- ' + key + ':end -->'
    if (!html.includes(start) || !html.includes(end)) throw Error('Missing ' + key + ' in ' + page)
    html = html.replace(new RegExp(start + '.*?' + end, 's'), start + content + end)
  }
  set('film', video)
  set('film-nav', trailer ? `<a${press ? '' : ' class="hide"'} href="#trailer">Trailer</a>` : '')
  if (!press) set('film-cta', trailer ? '<a class="btn" href="#trailer">Watch the trailer</a>' : '<a class="btn" href="#decrees">See the decrees</a>')
  return [page, html]
})
const files = readdirSync(kit, {recursive:true}).filter(file => {
  if (file.split('/').some(p => p.startsWith('.'))) return false
  return statSync(kit+'/'+file).isFile()
}).map(file => kit + '/' + file).sort()
if (files.some(path => /make.it.reign|mir-presskit/i.test(path) || (/\/Trailer\/|\.mp4$/i.test(path) && path !== film))) throw Error('Unexpected press file')
for (const link of updates[1][1].matchAll(/href="\/(Battle-Bonk-Presskit\/[^"]+)"/g)) {
  if (!files.includes(decodeURIComponent(link[1]))) throw Error('Missing ' + link[1])
}
const facts = kit+'/README.txt'
const text = read(facts).replace(/^  Trailer .*\n/gm, '')
writeFileSync(facts, trailer ? text.replace('  Characters ', '  Trailer       1080p MP4\n  Characters ') : text)
const tmp = mkdtempSync('.kit-')
const zip = kit + '.zip'
try {
  execFileSync('zip',['-qX',tmp+'/'+zip, ...files], {env:{...process.env,COPYFILE_DISABLE:'1'}})
  execFileSync('unzip',['-tq',tmp+'/'+zip])
  const size = mb(tmp+'/'+zip)
  const re = /(Download it all(?: <small>|, ))\d+ MB/g
  if ([...updates[1][1].matchAll(re)].length !== 2) throw Error('Check press kit size labels')
  updates[1][1] = updates[1][1].replace(re, (_, label) => label + size)
  renameSync(tmp+'/'+zip, zip)
  for (const [page, html] of updates) writeFileSync(page, html)
  console.log(zip, size, files.length, 'files, trailer included:', trailer)
} finally {
  rmSync(tmp,{recursive:true,force:true})
}
