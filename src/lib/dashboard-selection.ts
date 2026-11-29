type Row=Record<string,string|number|null>;
export const courseKey=(r:Row)=>JSON.stringify([r.name,r.institution,r.level,r.profile]);
export function selectCourses(rows:Row[],selected:string[]|null){const wanted=selected===null?null:new Set(selected);return rows.filter(r=>!wanted||wanted.has(courseKey(r)));}
export function groupCourses(rows:Row[],assignments:Record<string,string>,groups:{id:string;name:string}[]){
 const valid=new Set(groups.map(g=>g.id));
 return rows.flatMap(row=>{const id=assignments[courseKey(row)];return valid.has(id)?[{...row,custom:id}]:[];});
}
export function expandGroupMetrics(rows:Row[],metrics:string[]){
 return rows.flatMap(row=>metrics.map(metric=>({...row,customMetric:JSON.stringify([row.custom,metric]),chartValue:row[metric]})));
}
