import {spawn} from 'node:child_process'
import {resolve} from 'node:path'
import {existsSync,readFileSync} from 'node:fs'
const config='.convex/local/default/config.json'
const running=existsSync(config)&&await fetch('http://127.0.0.1:3210/instance_name').then(r=>r.text()).then(name=>name.trim()===JSON.parse(readFileSync(config,'utf8')).deploymentName).catch(()=>false)
const child=running?spawn('bun',['run','web'],{stdio:'inherit'}):spawn('node',['node_modules/convex/bin/main.js','dev','--start','bun run web'],{stdio:'inherit',env:{...process.env,HOME:resolve('.nguo-local'),CONVEX_AGENT_MODE:'anonymous'}})
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>child.kill(sig))
child.on('exit',code=>process.exitCode=code??0)
