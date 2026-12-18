import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import type {Plugin} from 'vite'

// Both local ports share SvelteKit's middleware and one HMR connection.
// The studio capability is only available on the loopback studio server.
export function studio():Plugin{
return {name:'nguo-studio',apply:'serve',configureServer(vite){
 const server=createServer((req,res)=>{
 if(!['localhost:5174','127.0.0.1:5174','[::1]:5174'].includes(req.headers.host??'')){res.writeHead(403).end();return}
 if(req.url==='/studio-session'){
 if(req.headers['x-nguo-studio']!=='1'){res.writeHead(403).end();return}
 res.setHeader('Cache-Control','no-store')
 try{res.end(readFileSync('.nguo-local/studio-token'))}catch{res.writeHead(503).end()}
 return
 }
 if(req.url==='/'||req.url?.startsWith('/?')){res.writeHead(302,{location:'/dashboard'+req.url.slice(1)}).end();return}
 vite.middlewares(req,res)
 })
 server.on('error',e=>vite.config.logger.error('Dashboard startup failed: '+e.message))
 server.listen(5174,'localhost',()=>vite.config.logger.info('  Studio: http://localhost:5174/'))
 vite.httpServer?.once('close',()=>{server.close();server.closeAllConnections()})
}}
}
