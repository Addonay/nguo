import {defineSchema,defineTable} from 'convex/server'
import {v} from 'convex/values'
export const line=v.object({id:v.number(),size:v.string()})
export default defineSchema({
 state:defineTable({token:v.string(),stock:v.record(v.string(),v.number()),next:v.number()}),
 carts:defineTable({session:v.string(),bag:v.array(line),saved:v.array(v.number())}).index('session',['session']),
 orders:defineTable({session:v.string(),number:v.number(),name:v.string(),phone:v.string(),address:v.string(),total:v.number(),stage:v.number(),delivery:v.string(),items:v.string()}).index('session',['session'])
})
