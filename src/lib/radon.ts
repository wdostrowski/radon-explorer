export type ReportParam = {id:string; value?:unknown; defaultValue?:unknown[];enumValues?:{name:string;value:string|number}[]};
export type Report = {id:string;title:string;errors?:{message:string}[];params:ReportParam[];sections:{id:string;type:string;title?:string;datasets?:{label:string;data:{x:string|number;y:number|null}[]}[];text?:string}[]};
export const ORIGIN='https://radon.nauka.gov.pl';
const cache=new Map<string,{expires:number;data:unknown}>();
const pending=new Map<string,Promise<unknown>>();
export async function radon<T>(path:string,body?:unknown):Promise<T>{
 const key=path+JSON.stringify(body??null); const entry=cache.get(key);if(entry&&entry.expires>Date.now())return entry.data as T;
 if(pending.has(key))return pending.get(key) as Promise<T>;
 const work=(async()=>{const response=await fetch(ORIGIN+path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(55000)});if(!response.ok)throw Error(`RAD-on: HTTP ${response.status}. Spróbuj ponownie za chwilę.`);const data=await response.json() as T; if(cache.size>=16)cache.delete(cache.keys().next().value!);cache.set(key,{data,expires:Date.now()+3600000});return data;})();
 pending.set(key,work);try{return await work;}finally{pending.delete(key);}
}
export async function execute(id:string,params:{id:string;value:unknown[]}[]=[]):Promise<Report>{const r=await radon<Report>('/opendata/report/execute',{id,lang:'pl',params});if(r.errors?.length)throw Error(r.errors.map(e=>e.message).join('; '));return r;}
export async function latestReport(tag:string):Promise<Report>{const list=await radon<{data:{id:string;tags:string[]}[]}>('/opendata/report/list?published=true');const found=list.data.filter(d=>d.tags.includes(tag)).sort((a,b)=>b.id.localeCompare(a.id))[0];if(!found)throw Error('RAD-on nie udostępnia obecnie raportu '+tag);return execute(found.id);}
export const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/Ł/g,'L').toLowerCase().trim().replace(/\s+/g,' ');
