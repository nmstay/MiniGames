// Pack the same standalone game pages as the site. The APK has no network access
// or service worker and contains no browser installation or download prompts.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const out = process.argv[2];
const pages = JSON.parse(fs.readFileSync('sw.js','utf8').match(/assets=(\[.*\]);/)[1])
    .filter(p => p.endsWith('index.html'));
assert.equal(new Set(pages).size, 11);
for(const file of pages){
    assert.match(file, /^([a-z0-9-]+\/)?index\.html$/);
    const dest = path.join(out,'web',file);
    let data = fs.readFileSync(file, 'utf8')
        .replace(/<link rel="(?:icon|manifest)"[^>]+>\s*/g, '')
        .replace(/if\('serviceWorker' in navigator[^]*?\n}\r?\n/, '');
    if(file==='index.html'){
        data = data.replace(/<button id="install">.*?<\/button>/, '<small>Offline</small>')
            .replace(/<span id="offline">.*?<\/span>/, '<span id="offline">Ready offline</span>')
            .replace(/<dialog>.*?<\/dialog>/, '')
            .replace(/addEventListener\('beforeinstallprompt'[^]*?\nrefresh\(\);/, 'refresh();');
    }
    // Support older WebViews where Array.at and dynamic viewport units are absent.
    data = data.replaceAll('path.at(-1)', 'path[path.length-1]')
        .replaceAll('dvh','vh');
    assert(!/serviceWorker|<link |beforeinstallprompt|#install'\)/.test(data));
    new vm.Script(data.split('<script>')[1].split('</script>')[0]);
    fs.mkdirSync(path.dirname(dest), {recursive:true});
    fs.writeFileSync(dest, data);
}
console.log('Packaged '+pages.length+' local pages');
