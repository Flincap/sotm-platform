/* Runs api/latest-video.js on the church server, where there is no Vercel to
   run it. PM2 starts it (ecosystem.config.js). Nginx forwards to it and keeps
   each answer for five minutes (deploy/nginx.conf). */
import { createServer } from 'node:http'
import latestVideo from '../api/latest-video.js'

createServer((request, response) => {
  // The two helpers Vercel adds to a response
  response.status = (code) => {
    response.statusCode = code
    return response
  }
  response.json = (body) => {
    response.setHeader('Content-Type', 'application/json')
    response.end(JSON.stringify(body))
  }
  latestVideo(request, response)
}).listen(Number(process.env.PORT ?? 3003), '127.0.0.1')
