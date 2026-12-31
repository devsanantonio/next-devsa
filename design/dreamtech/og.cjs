// PUPPETEER_CORE=/path/to/node_modules/puppeteer-core node design/dreamtech/og.cjs
// → public/dreamtech/og-schedule.png, /events/dreamtech's share image (see og.html)
const path = require('path'), p = require(process.env.PUPPETEER_CORE || 'puppeteer-core')
;(async () => {
  const b = await p.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] })
  const pg = await b.newPage(); await pg.setViewport({ width: 1200, height: 630 })
  await pg.goto('file://' + path.join(__dirname, 'og.html'), { waitUntil: 'load' })
  await pg.evaluate(() => window.ready)
  const out = path.join(__dirname, '../../public/dreamtech/og-schedule.png')
  await pg.screenshot({ path: out }); console.log(out)
  await b.close()
})()
