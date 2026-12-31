const fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const routes=new Map()
for(const file of ['index.html','chapter-cover.jpg','signal.svg','style.css','signal.js','app.js','tracks.json'])
  routes.set('/'+file,path.join(__dirname,file))
const tracks=JSON.parse(fs.readFileSync(routes.get('/tracks.json'),'utf8').replace(/^\uFEFF/,''))
routes.set('/art/chapter-cover.webp',path.join(__dirname,'art','chapter-cover.webp'))
for(const t of tracks){
  const id=String(t.number).padStart(2,'0')+'-'+t.slug
  routes.set('/art/'+id+'.webp',path.join(__dirname,'art',id+'.webp'))
  routes.set('/audio/'+id+'.mp3',path.join(__dirname,'audio',id+'.mp3'))
  routes.set('/lyrics/'+id+'.txt',path.join(__dirname,'lyrics',id+'.txt'))
}
for(const [url,file] of routes) if(!fs.existsSync(file)) throw Error('Missing '+url)
const types={jpg:'image/jpeg',webp:"image/webp",svg:'image/svg+xml',html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',txt:'text/plain',mp3:'audio/mpeg'}
http.createServer((req,res)=>{
  const url=req.url.split('?')[0]
  if(url==='/' || url==='/contradiction')return res.writeHead(302,{Location:'/contradiction/'}).end()
  const file=url.startsWith('/contradiction/') && routes.get(url==='/contradiction/'?'/index.html':url.slice('/contradiction'.length))
  if(!file || req.headers.host!=='127.0.0.1:4174') return res.writeHead(404).end()
  const size=fs.statSync(file).size
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
  const start=range?Number(range[1]):0,end=Math.min(Number(range?.[2]||size-1),size-1)
  if(start>end)return res.writeHead(416).end()
  if(range)res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
  res.writeHead(range?206:200,{'Content-Type':types[file.split('.').pop()],'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'"})
  if(req.method==='HEAD')return res.end()
  fs.createReadStream(file,{start,end}).pipe(res)
}).listen(4174,'127.0.0.1')
