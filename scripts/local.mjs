import {execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const home=resolve('.nguo-local')
mkdirSync(home,{recursive:true})
const path=resolve(home,'studio-token')
if(!existsSync(path))writeFileSync(path,randomBytes(32).toString('hex'),{mode:0o600})
const token=readFileSync(path,'utf8')
execFileSync('node',['node_modules/convex/bin/main.js','run','store:setup',JSON.stringify({token})],{env:{...process.env,HOME:home,CONVEX_AGENT_MODE:'anonymous'},stdio:'inherit'})
