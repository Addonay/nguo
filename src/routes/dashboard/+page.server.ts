import {redirect} from '@sveltejs/kit'
import type {PageServerLoad} from './$types'
export const load:PageServerLoad=({url})=>{
 if(url.port!=='5174') redirect(307,'http://localhost:5174/dashboard'+url.search)
}
