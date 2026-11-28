import snapshot from '../data/courses.json';
import {normalize} from './radon';
export function searchCourses(q:string){
const groups=new Map<string,typeof snapshot.courses[number]>();
for(const c of snapshot.courses){if(!normalize(c.name).includes(normalize(q)))continue;const key=[c.name,c.institution,c.level,c.profile].map(normalize).join('|');if(!groups.has(key))groups.set(key,c);}
return {courses:[...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,'pl')||a.institution.localeCompare(b.institution,'pl')||a.level.localeCompare(b.level,'pl')),note:'Katalog RAD-on: '+new Date(snapshot.fetchedAt).toLocaleDateString('pl-PL')+'. Statystyki są pobierane bezpośrednio z RAD-on.'};
}
