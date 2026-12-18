import {createContext} from 'svelte'
import {ConvexClient} from 'convex/browser'
import {ConvexError} from 'convex/values'
import type {FunctionReturnType} from 'convex/server'
import {api} from '../../convex/_generated/api.js'
import {product,key,type Line} from './catalog'
const PUBLIC_CONVEX_URL=import.meta.env.VITE_CONVEX_URL ?? 'http://127.0.0.1:3210'
import * as Effect from 'effect/Effect'
export * from './catalog'

type Order=FunctionReturnType<typeof api.store.orders>[number]
type Shopper=FunctionReturnType<typeof api.store.shopper>
type Checkout={name:string;phone:string;pickup:boolean;address:string}
export class Shop {
 private client!:ConvexClient
 private session=''
 private token=''
 private connected=$state(false)
 private hasStock=$state(false)
 private loaded=$state(false)
 ready=$derived(this.hasStock&&this.connected&&this.loaded)
 error=$state('')
 saved=$state<number[]>([])
 bag=$state<Line[]>([])
 stock=$state<Record<string,number>>({})
 orders=$state<Order[]>([])
 history=$state<Shopper['history']>([])
 total=$derived(this.bag.reduce((a,l)=>a+product(l.id)[2],0))
 count(l:Line){return this.stock[key(l)]??5}
 canAdd(l:Line){return this.ready&&this.count(l)>this.bag.filter(b=>key(b)===key(l)).length}
 available=$derived(this.ready&&this.bag.every(l=>this.count(l)>=this.bag.filter(b=>key(b)===key(l)).length))
 private failure=(e:unknown)=>{
 this.error=e instanceof ConvexError?String(e.data):'Unable to sync with the local store. Check Convex and retry.'
 return false
 }
 connect(){
 const client=this.client=new ConvexClient(PUBLIC_CONVEX_URL)
 this.session=localStorage.getItem('nguo-session')||crypto.randomUUID()
 localStorage.setItem('nguo-session',this.session)
 const stop=client.subscribeToConnectionState(state=>this.connected=state.isWebSocketConnected)
 client.onUpdate(api.store.stock,{},stock=>{this.stock=stock;this.hasStock=true;this.connected=true},this.failure)
 if(location.port==='5174'){
 fetch('/studio-session',{headers:{'X-Nguo-Studio':'1'}}).then(async r=>{
 if(!r.ok)throw Error()
 this.token=await r.text()
 client.onUpdate(api.store.orders,{token:this.token},orders=>{this.orders=orders;this.loaded=true},this.failure)
 }).catch(this.failure)
 }else{
 client.onUpdate(api.store.shopper,{session:this.session},value=>{
 this.saved=value.saved;this.bag=value.bag;this.history=value.history;this.loaded=true
 },this.failure)
 }
 return ()=>{stop();void client.close()}
 }
 async change(action:'add'|'remove'|'clear'|'save',line:Line){
 if(!this.ready)return this.failure(null)
 this.error=''
 try{await this.client.mutation(api.store.change,{session:this.session,action,id:line.id,size:line.size});return true}catch(e){return this.failure(e)}
 }
 toggle(id:number){return this.change('save',{id,size:''})}
 async adjust(line:Line,quantity:number){
 if(!this.ready)return this.failure(null)
 this.error=''
 try{await this.client.mutation(api.store.adjust,{token:this.token,line,quantity,expected:this.count(line)});return true}catch(e){return this.failure(e)}
 }
 async status(id:Order['_id'],stage:number){
 if(!this.ready)return this.failure(null)
 this.error=''
 try{await this.client.mutation(api.store.status,{id,stage,token:this.token});return true}catch(e){return this.failure(e)}
 }
 async checkout(input:Checkout){
 this.error=''
 const args={...input,session:this.session,phone:input.phone.replace(/\s/g,''),bag:$state.snapshot(this.bag)}
 const submit=Effect.gen({self:this},function*(){
 if(!this.available||!args.bag.length)return yield* Effect.fail('Review your bag and available stock.')
 if(!args.name.trim()||!/^\+?\d{9,15}$/.test(args.phone))return yield* Effect.fail('Enter a valid name and phone number.')
 if(!input.pickup&&!input.address.trim())return yield* Effect.fail('Enter a delivery address.')
 return yield* Effect.tryPromise({try:()=>this.client.mutation(api.store.checkout,args),catch:e=>e instanceof ConvexError?String(e.data):'Checkout failed. Check your orders before retrying.'})
 })
 return Effect.runPromise(Effect.match(submit,{onFailure:message=>{this.error=message;return null},onSuccess:number=>number}))
 }
}
export const [shop,setShop]=createContext<Shop>()
