type Row=Record<string,string|number|null>;
const metrics=[{key:"candidates"},{key:"admitted"},{key:"students"},{key:"graduates"}];
export function chartData(rows:Row[],metric:string,group:string,selectedMetrics:string[]=metrics.map(m=>m.key)){
 const years=[...new Set(rows.map(r=>Number(r.year)))].sort((a,b)=>a-b);
 const series=group==="metrics"?selectedMetrics:[...new Set(rows.map(r=>String(r[group])))].sort((a,b)=>group==="sex"?(a==="mężczyzna"?-1:b==="mężczyzna"?1:a.localeCompare(b)):a.localeCompare(b));
 return {years,series,values:years.map(year=>series.map(s=>{const subset=rows.filter(r=>Number(r.year)===year&&(group==="metrics"||String(r[group])===s));const vs=subset.map(r=>r[group==="metrics"?s:metric]);const available=vs.filter((v):v is number=>typeof v==="number");return {value:available.length?available.reduce((a,b)=>a+b,0):null,partial:available.length<vs.length,count:available.length};}))};
}
