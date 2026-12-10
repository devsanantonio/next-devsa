// Renders packet.html to public/sponsor/devsa-sponsor-packet-2027.pdf: one 1920x1080 page per slide, vector text.
// Needs puppeteer-core and Chrome:  node design/sponsor-packet/pdf.cjs
//
// Photos are served to the page as JPEG, at most 1920 wide. Chrome writes a WebP into a PDF as decoded, losslessly
// compressed pixels, but a JPEG goes in as it is; with the photo-led slides that took the packet from 24 MB to a few.
// PNGs (the marks, which have transparency) pass through untouched.
const path = require('path')
const fs = require('fs')
const sharp = require('sharp')
const puppeteer = require(path.join(process.env.HOME, 'Downloads/devsa-fm/node_modules/puppeteer-core'))
;(async () => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files'] })
  const pg = await b.newPage(); await pg.setViewport({ width: 1920, height: 1080 })
  await pg.setRequestInterception(true)
  pg.on('request', async (req) => {
    const url = req.url()
    if (!url.startsWith('file://') || !/\.(webp|jpe?g)$/i.test(url)) return req.continue()
    try {
      const body = await sharp(fs.readFileSync(decodeURIComponent(new URL(url).pathname)))
        .resize({ width: 1920, withoutEnlargement: true })
        .jpeg({ quality: 78, mozjpeg: true })
        .toBuffer()
      req.respond({ status: 200, contentType: 'image/jpeg', body })
    } catch (e) {
      console.error('could not convert', url, e.message)
      req.continue()
    }
  })
  await pg.goto('file://' + path.join(__dirname, 'packet.html'), { waitUntil: 'networkidle0' })
  await pg.evaluate(() => document.fonts.ready)
  await pg.addStyleTag({ content: '@page { size: 1920px 1080px; margin: 0 } body { background: #0a0a0a !important } .slide { margin: 0 !important; break-after: page; page-break-after: always } .slide:last-child { break-after: auto }' })
  await pg.pdf({ path: path.join(__dirname, '../../public/sponsor/devsa-sponsor-packet-2027.pdf'), width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true })
  await b.close(); console.log('ok')
})()
