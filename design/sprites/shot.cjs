// PUPPETEER_CORE=/path/to/node_modules/puppeteer-core node sprites/shot.cjs <tv.html|logos.html> <out.png>
// → a 1920x1080 still of the sprite sheet. Write the PNG outside the repo.
const path = require('path')
const p = require(process.env.PUPPETEER_CORE || 'puppeteer-core')
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
;(async () => {
  const b = await p.launch({ executablePath: chrome, headless: 'new', args: ['--allow-file-access-from-files'] })
  const pg = await b.newPage(); pg.on('console', (m) => console.log(m.text()))
  await pg.setViewport({ width: 1920, height: 1080 })
  await pg.goto('file://' + path.resolve(__dirname, process.argv[2]), { waitUntil: 'load' })
  await pg.evaluate(() => window.ready)
  await pg.screenshot({ path: path.resolve(process.argv[3]) })
  await b.close()
})()
