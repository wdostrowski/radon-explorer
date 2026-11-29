// Each worker awaits one course before taking another. Stop leaves in-flight work intact.
export async function runPool<T>(items:T[],limit:number,work:(item:T,index:number)=>Promise<void>,stopped:()=>boolean){
 if(!Number.isInteger(limit)||limit<1)throw Error('Invalid concurrency');
 let next=0;
 async function worker(){while(!stopped()){const index=next++;if(index>=items.length)return;await work(items[index],index);}}
 await Promise.all(Array.from({length:Math.min(limit,items.length)},worker));
}
