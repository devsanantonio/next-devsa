// PUPPETEER_CORE=/path/to/node_modules/puppeteer-core node stickers/dreamtech.cjs <outdir> [variant ...]
// → <variant>.png for each variant in dreamtech.html (all of them when none are named)
const path = require('path'), fs = require('fs'), p = require(process.env.PUPPETEER_CORE || 'puppeteer-core')
;(async () => {
  const out = path.resolve(process.argv[2] || '.'); fs.mkdirSync(out, { recursive: true })
  const b = await p.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] })
  const pg = await b.newPage(); pg.on('pageerror', e => console.log('ERR', e.message))
  await pg.goto('file://' + path.join(__dirname, 'dreamtech.html'), { waitUntil: 'load' })
  const names = process.argv.slice(3).length ? process.argv.slice(3) : await pg.evaluate(() => window.VARIANTS)
  for (const name of names) {
    const [w, h] = await pg.evaluate(n => window.render(n), name)
    await pg.setViewport({ width: w, height: h })
    await (await pg.$('#c')).screenshot({ path: path.join(out, name + '.png'), omitBackground: true })
    console.log(name, w, h)
  }
  await b.close()
})()
