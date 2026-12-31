/* Runs api/latest-video.js on the church server, where there is no Vercel to
   run it. PM2 starts it (ecosystem.config.js) and Apache or Nginx forwards to
   it (deploy/apache.conf, deploy/nginx.conf).

   It keeps each good answer for five minutes, so YouTube is not asked on
   every visit. When YouTube fails, it waits 30 seconds before asking again
   and meanwhile gives the last good answer if it has one. */
import { createServer } from 'node:http'
import latestVideo from '../api/latest-video.js'

const KEEP_MS = 5 * 60 * 1000
const RETRY_MS = 30 * 1000
let kept = null // { at, body, cacheControl }: the last good answer
let failed = null // { at, code, body }: the last failure

const send = (response, code, body, cacheControl) => {
  response.statusCode = code
  response.setHeader('Content-Type', 'application/json')
  response.setHeader('Cache-Control', cacheControl)
  response.end(JSON.stringify(body))
}

createServer((request, response) => {
  const now = Date.now()
  if (kept && now - kept.at < KEEP_MS) {
    send(response, 200, kept.body, kept.cacheControl)
    return
  }
  if (failed && now - failed.at < RETRY_MS) {
    if (kept) send(response, 200, kept.body, 'no-store')
    else send(response, failed.code, failed.body, 'no-store')
    return
  }
  // The two helpers Vercel adds to a response
  response.status = (code) => {
    response.statusCode = code
    return response
  }
  response.json = (body) => {
    if (response.statusCode === 200) {
      kept = { at: Date.now(), body, cacheControl: response.getHeader('Cache-Control') ?? 'no-store' }
      failed = null
      send(response, 200, body, kept.cacheControl)
    } else {
      failed = { at: Date.now(), code: response.statusCode, body }
      if (kept) send(response, 200, kept.body, 'no-store')
      else send(response, failed.code, body, 'no-store')
    }
  }
  latestVideo(request, response)
}).listen(Number(process.env.PORT ?? 3003), '127.0.0.1')
