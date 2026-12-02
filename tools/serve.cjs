'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..'), port=Number(process.env.PORT||4173);
const files=new Set(fs.readdirSync(root,{withFileTypes:true}).filter(entry=>entry.isFile()&&/\.(html|css|js)$/.test(entry.name)).map(entry=>entry.name));
const lan=process.argv.includes('--lan'),host=lan?'0.0.0.0':'127.0.0.1';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),name=url.pathname==='/'?'index.html':url.pathname.slice(1);
 if(!files.has(name)||!['GET','HEAD'].includes(req.method)){res.writeHead(404).end();return}
 res.writeHead(200,{'content-type':types[path.extname(name)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
 if(req.method==='HEAD')res.end();else fs.createReadStream(path.join(root,name)).on('error',()=>res.destroy()).pipe(res);
}).listen(port,host,()=>{console.log('Local http://127.0.0.1:'+port);if(lan)for(const list of Object.values(os.networkInterfaces()))for(const a of list)if(!a.internal&&a.family==='IPv4')console.log('LAN http://'+a.address+':'+port)});
