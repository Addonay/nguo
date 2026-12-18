import {v,ConvexError} from 'convex/values'
import {query,mutation,internalMutation,type QueryCtx} from './_generated/server'
import {initialOrders,initialStock,itemSizes,key,product,stages,type Line} from '../src/lib/catalog'
import {line} from './schema'
const session=v.string()
const token=v.string()
function check(valid:unknown,message:string):asserts valid{if(!valid)throw new ConvexError(message)}
function variant(l:Line){
 const p=product(l.id)
 check(p&&itemSizes(l.id).includes(l.size),'Invalid product or size')
 return p
}
async function state(ctx:QueryCtx){
 const row=await ctx.db.query('state').unique()
 check(row,'Local store is not initialized')
 return row
}
async function studio(ctx:QueryCtx,secret:string){
 const row=await state(ctx)
 check(row.token===secret,'Studio access required')
 return row
}
async function cart(ctx:QueryCtx,id:string){
 check(/^[a-f0-9-]{36}$/.test(id),'Invalid shopping session')
 return ctx.db.query('carts').withIndex('session',q=>q.eq('session',id)).unique()
}
export const setup=internalMutation({args:{token},handler:async(ctx,{token})=>{
 const row=await ctx.db.query('state').unique()
 if(row){if(row.token!==token)await ctx.db.patch('state',row._id,{token});return}
 let next=1021
 for(const o of [...initialOrders].reverse())await ctx.db.insert('orders',{...o,number:next++,session:'demo',phone:'',address:''})
 await ctx.db.insert('state',{token,stock:initialStock,next})
}})
export const stock=query({args:{},handler:async ctx=>(await state(ctx)).stock})
export const shopper=query({args:{session},handler:async(ctx,{session})=>{
 const c=await cart(ctx,session)
 const history=await ctx.db.query('orders').withIndex('session',q=>q.eq('session',session)).order('desc').take(50)
 return {bag:c?.bag??[],saved:c?.saved??[],history:history.map(({items,total,delivery,number,stage})=>({items,total,delivery,number,stage}))}
}})
export const change=mutation({args:{session,action:v.union(v.literal('add'),v.literal('remove'),v.literal('clear'),v.literal('save')),id:v.number(),size:v.string()},handler:async(ctx,{session,action,id,size})=>{
 const c=await cart(ctx,session)
 let bag=c?.bag??[],saved=c?.saved??[]
 check(product(id),'Unknown piece')
 if(action==='save') saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
 else {
 const l={id,size};variant(l)
 const matches=(b:Line)=>key(b)===key(l)
 if(action==='add'){
 const {stock}=await state(ctx)
 check(bag.length<100,'Your bag is full')
 check(bag.filter(matches).length<(stock[key(l)]??5),'This size is no longer available')
 bag.push(l)
 }else if(action==='clear')bag=bag.filter(x=>!matches(x))
 else {const i=bag.findIndex(matches);if(i>=0)bag.splice(i,1)}
 }
 if(c)await ctx.db.patch('carts',c._id,{bag,saved})
 else await ctx.db.insert('carts',{session,bag,saved})
}})
export const checkout=mutation({args:{session,bag:v.array(line),name:v.string(),phone:v.string(),address:v.string(),pickup:v.boolean()},handler:async(ctx,args)=>{
 const {session,name,phone,address,pickup}=args
 const c=await cart(ctx,session)
 check(c&&c.bag.length&&c.bag.length===args.bag.length&&c.bag.every((l,i)=>key(l)===key(args.bag[i])),'Your bag changed. Review it and try again.')
 check(name.trim()&&name.length<=100&&/^\+?\d{9,15}$/.test(phone),'Enter a valid name and phone number')
 check(pickup||address.trim()&&address.length<=300,'Enter a delivery address')
 const {stock,next,_id}=await state(ctx)
 let total=pickup?0:300
 const items=c.bag.map(l=>{
 const p=variant(l),k=key(l),left=stock[k]??5
 check(left>0,p[1]+' is sold out in '+l.size)
 stock[k]=left-1;total+=p[2]
 return p[1]+' / '+l.size
 }).join(', ')
 await ctx.db.patch('state',_id,{next:next+1,stock})
 await ctx.db.insert('orders',{session,number:next,items,total,name:name.trim(),phone,address:pickup?'':address.trim(),stage:0,delivery:pickup?'Pickup':'Nairobi'})
 await ctx.db.patch('carts',c._id,{bag:[]})
 return next
}})
export const orders=query({args:{token},handler:async(ctx,{token})=>{
 await studio(ctx,token)
 return (await ctx.db.query('orders').order('desc').take(500)).map(({session,...o})=>o)
}})
export const status=mutation({args:{token,id:v.id('orders'),stage:v.number()},handler:async(ctx,{token,id,stage})=>{
 await studio(ctx,token)
 check(Number.isInteger(stage)&&stages[stage],'Invalid order status')
 await ctx.db.patch('orders',id,{stage})
}})
export const adjust=mutation({args:{token,line,expected:v.number(),quantity:v.number()},handler:async(ctx,{token,line,expected,quantity})=>{
 const {_id,stock}=await studio(ctx,token);variant(line)
 check(Number.isInteger(quantity)&&quantity>=0&&quantity<=100000,'Invalid quantity')
 check((stock[key(line)]??5)===expected,'Stock changed. Please review the new count.')
 stock[key(line)]=quantity
 await ctx.db.patch('state',_id,{stock})
}})
