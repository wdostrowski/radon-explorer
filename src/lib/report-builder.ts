import { execute,latestReport,normalize,ORIGIN,type Report } from './radon';
export type Course={id:string;name:string;institution:string;level:string;profile:string;city?:string};
export type Options={courses:Course[];from:number;to:number;sex:string;form:string;level:string;metrics:string[]};
type Row=Record<string,string|number|null>;
const match=(r:Report,id:string,name:string)=>r.params.find(p=>p.id===id)?.enumValues?.find(e=>normalize(e.name)===normalize(name))?.value;
const years=(r:Report)=>{const chartYears=r.sections.find(s=>s.id==='chart_1.0')?.datasets?.[0]?.data.map(p=>Number(p.x)).filter(y=>Number.isInteger(y)&&y>=2000&&y<=2100);return chartYears?.length?chartYears:r.params.find(p=>p.id==='year')?.enumValues?.map(e=>Number(e.value))||[];};
function point(r:Report,section:string,label:string|undefined,x:string):number|null{const s=r.sections.find(s=>s.id===section);const ds=label?s?.datasets?.find(d=>normalize(d.label)===normalize(label)):s?.datasets?.[0];const p=ds?.data.find(p=>normalize(String(p.x))===normalize(x));return typeof p?.y==='number'&&Number.isFinite(p.y)?p.y:null;}
export function validate(o:Options){if(!o||!Array.isArray(o.courses)||!o.courses.length||o.courses.length>1)throw Error('Każde zapytanie powinno zawierać jeden kierunek.');if(!Number.isInteger(o.from)||!Number.isInteger(o.to)||o.from>o.to||o.from<2000||o.to>2100||o.to-o.from>30)throw Error('Wybierz poprawny zakres, maksymalnie 31 lat.');if(!['all','split','detailed','female','male'].includes(o.sex)||!['all','split','detailed','full','part'].includes(o.form)||!['all','split','first','second','long'].includes(o.level))throw Error('Niepoprawne filtry.');if(!Array.isArray(o.metrics)||!o.metrics.length||o.metrics.some(m=>!['candidates','admitted','students','graduates'].includes(m)))throw Error('Niepoprawne wskaźniki.');for(const c of o.courses)if(['id','name','institution','level','profile'].some(k=>typeof c[k as keyof Course]!=='string'||String(c[k as keyof Course]).length>500))throw Error('Niepoprawny kierunek.');}
export async function buildReport(o:Options,onProgress:(message:string)=>void=()=>{}){
 validate(o);const course=o.courses[0];const rows:Row[]=[];const notes=new Set<string>();const sources:{label:string;url:string}[]=[];
 const levelCode=({'pierwszego stopnia':1,'drugiego stopnia':2,'jednolite magisterskie':3} as Record<string,number>)[normalize(course.level)];
 const wantedLevel=({first:1,second:2,long:3} as Record<string,number>)[o.level];
 if(wantedLevel&&levelCode!==wantedLevel)return {rows,notes:[],sources};
 if(!levelCode)throw Error('Nieznany poziom studiów: '+course.level);
 const profileCode=normalize(course.profile)==='praktyczny'?0:normalize(course.profile)==='ogolnoakademicki'?1:undefined;
 if(profileCode===undefined)throw Error('Nieznany profil studiów: '+course.profile);
 const forms=o.form==='detailed'?['all','full','part']:o.form==='split'?['full','part']:[o.form];const sexes=o.sex==='detailed'?['all','female','male']:o.sex==='split'?['female','male']:[o.sex];
 const tasks=[['students','studenci_kierunki'],['graduates','absolwenci_kierunki'],['recruitment','rekrutacja']] as const;
 const reports:Partial<Record<'students'|'graduates'|'recruitment',Report>>={};
 for(const [key,tag] of tasks){if(key==='recruitment'?!o.metrics.some(m=>['candidates','admitted'].includes(m)):!o.metrics.includes(key))continue;
 onProgress("Odczyt raportu i słowników: "+key);
 try{let r:Report;if(key==='recruitment'){// Use the institution comparison, not the group comparison.
 const {radon}=await import('./radon');const list=await radon<{data:{id:string}[]}>('/opendata/report/list?published=true');const id=list.data.filter(x=>/^porownanie_uczelnie_rekrutacja_\d+$/.test(x.id)).sort((a,b)=>b.id.localeCompare(a.id))[0]?.id;if(!id)throw Error('Brak raportu rekrutacji.');r=await execute(id);
 }else r=await latestReport(tag);reports[key]=r;sources.push({label:r.title,url:ORIGIN+'/raporty/'+r.id});const available=years(r);notes.add(`${r.title}: dostępne lata ${available.sort().join(', ')}.`);
 }catch(e){notes.add(`Nie pobrano źródła ${key}: ${e instanceof Error?e.message:'błąd RAD-on'}. Wartości oznaczono b.d.`);}}
 for(const form of forms){
 const values:Record<string,Report|undefined>={};
 const formValue=form==='full'?1:form==='part'?0:undefined;
 for(const key of ['students','graduates'] as const){const base=reports[key];if(!base)continue;const hash=match(base,'studies_name_hash',course.name),institution=match(base,'main_institution_id',course.institution);
 if(hash===undefined||institution===undefined){notes.add(`Brak jednoznacznego dopasowania „${course.name}” / „${course.institution}” do słownika raportu ${key==='students'?'studentów':'absolwentów'}. Nie użyto przybliżonego dopasowania.`);continue;}
 const params=[{id:'studies_name_hash',value:[hash]},{id:'main_institution_id',value:[institution]},{id:'poziom_studiow',value:[levelCode]},{id:'profil_studiow',value:[profileCode]}];if(formValue!==undefined)params.push({id:'tryb_studiow',value:[formValue]});
 onProgress((key==='students'?'Studenci':'Absolwenci')+' · forma: '+(form==='full'?'stacjonarne':form==='part'?'niestacjonarne':'wszystkie'));
 try{values[key]=await execute(base.id,params);}catch(e){notes.add(`Błąd pobierania ${key} dla ${course.name}: ${e instanceof Error?e.message:'RAD-on'}.`);}}
 const recruitment=reports.recruitment;const recruitmentByYear=new Map<number,Report>();
 if(recruitment){const hash=match(recruitment,'studies_name',course.name),institution=match(recruitment,'institution_id_rou',course.institution);
 if(hash===undefined||institution===undefined)notes.add(`Brak jednoznacznego dopasowania „${course.name}” / „${course.institution}” w raporcie rekrutacji.`);
 else for(const year of years(recruitment).filter(y=>y>=o.from&&y<=o.to)){
 const params=[{id:'studies_name',value:[hash]},{id:'institution_id_rou',value:[institution]},{id:'education_level',value:[levelCode]},{id:'education_profile',value:[profileCode]},{id:'year',value:[year]}];if(formValue!==undefined)params.push({id:'education_form',value:[formValue]});
 onProgress('Rekrutacja '+year+' · forma: '+(form==='full'?'stacjonarne':form==='part'?'niestacjonarne':'wszystkie'));
 try{recruitmentByYear.set(year,await execute(recruitment.id,params));}catch(e){notes.add(`Błąd rekrutacji ${year} dla ${course.name}: ${e instanceof Error?e.message:'RAD-on'}.`);}}}
 for(let year=o.from;year<=o.to;year++)for(const sex of sexes){
 const sexLabel=sex==='female'?'kobieta':sex==='male'?'mężczyzna':undefined;
 const row:Row={name:course.name,institution:course.institution,year,sex:sexLabel||'Ogółem',form:form==='full'?'stacjonarne':form==='part'?'niestacjonarne':'Wszystkie',level:course.level,profile:course.profile,candidates:null,admitted:null,students:null,graduates:null};
 for(const key of ['students','graduates'] as const){const r=values[key];if(r)row[key]=point(r,sexLabel?'chart_1.01':'chart_1.0',sexLabel,String(year));}
 const rec=recruitmentByYear.get(year);if(rec){row.candidates=point(rec,sexLabel?'chart_2.1':'chart_1',sexLabel||'liczba osób kandydujących',course.institution);row.admitted=point(rec,sexLabel?'chart_2.2':'chart_1',sexLabel||'liczba osób przyjętych',course.institution);}
 rows.push(row);
 }}
 notes.add('Rok oznacza rok sprawozdawczy. Rekrutacja: nabór rozpoczynający się w danym roku (np. 2025 = 2025/2026). Studenci: stan na 31 grudnia. Absolwenci: ukończenia w danym roku, zgodnie z metodyką źródła.');
 notes.add('Studenci oznaczają studiowania, absolwenci — ukończone studia. Jedna osoba może występować na kilku kierunkach. Kandydaci mogą zgłaszać się na kilka kierunków; sumy nie oznaczają unikalnych osób.');
 notes.add('Dopasowanie obejmuje dokładną nazwę kierunku, uczelnię, poziom i profil. Identyczne grupy rejestru są łączone; raporty nie rozróżniają poszczególnych uruchomień ani filii. b.d. = brak opublikowanej wartości, brak dopasowania albo błąd źródła; nie oznacza zera.');
 return {rows,notes:[...notes],sources};
}
