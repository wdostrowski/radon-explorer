type Row=Record<string,string|number|null>;
const dimensions=['name','institution','profile','sex','form','level'];
export function pivotYears(rows:Row[],metrics:{key:string;label:string}[]){
const years=[...new Set(rows.map(r=>Number(r.year)))].sort((a,b)=>a-b);
const groups=new Map<string,Row>();
for(const row of rows)for(const metric of metrics){
 const key=JSON.stringify(dimensions.map(k=>row[k]).concat(metric.key));
 let output=groups.get(key);
 if(!output){output=Object.fromEntries(dimensions.map(k=>[k,row[k]]));output.metric=metric.label;groups.set(key,output);}
 output['y'+row.year]=row[metric.key]??null;
}
return {years,rows:[...groups.values()]};
}
