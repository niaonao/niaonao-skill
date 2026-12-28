import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const read=p=>JSON.parse(readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const write=(p,x)=>writeFileSync(p,JSON.stringify(x,null,2)+'\n');
const team=read(fileURLToPath(new URL('../references/team.json',import.meta.url)));
const [cmd,file]=process.argv.slice(2);
if(cmd==='scan'){
 const bin=join(homedir(),'.mirasim','bin',process.platform==='win32'?'mirasim.exe':'mirasim');
 const run=(...args)=>JSON.parse(execFileSync(existsSync(bin)?bin:'mirasim',['ui-cli',...args],{encoding:'utf8',timeout:45000,maxBuffer:16777216,stdio:['ignore','pipe','pipe']}));
 const inventory=[];
 for(const a of run('agents').agents.filter(x=>x.installed)){
  try{
   const c=run('catalog','--agent',a.id);
   const models=c.models.map(m=>({model:m.id,label:m.label,levels:(c.effortByModel?.[m.id]??c.effort??[]).filter(e=>!e.unavailable).map(e=>e.id)}));
   inventory.push({app:a.id,models});console.log(a.id,models.length);
  }catch{inventory.push({app:a.id,error:'目录读取失败'});console.warn(a.id,'目录读取失败')}
 }
 write('inventory.json',inventory);
}else if(cmd==='plan' && file){
 const resources=read(file);
 const inv=process.argv[4]?read(process.argv[4]):null;
 const decisions=process.argv[5]?read(process.argv[5]):{};
 const warnings=[],pools=Object.create(null),plan=[],questions=[];
 const apps=new Set(resources.filter(x=>x.priority!=='off').map(x=>x.app));
 for(const app of apps){
  if(inv&&!inv.some(a=>a.app===app)&&!Object.hasOwn(decisions,app)){
   const roles=team.roles.filter(r=>resources.some(x=>x.app===app&&x.priority!=='off'&&x.roles.includes(r.key))).map(r=>r.name);
   questions.push({app,roles,choices:['planned','download','install','exclude'],default:'local-only'});
  }
 }
 for(const r of team.roles){
  const rank=x=>['planned','download','install'].includes(decisions[x.app])?0:x.priority==='reserve'?2:1;
  const candidates=resources.filter(x=>x.roles.includes(r.key)&&x.priority!=='off'&&decisions[x.app]!=='exclude').sort((x,y)=>rank(x)-rank(y));
  let assigned=false;
  for(const x of candidates){
   const local=inv?.find(a=>a.app===x.app);
   const hits=local?.models?.filter(m=>x.profileLabel?m.model.startsWith('profile:')&&m.label===x.profileLabel:m.model===x.model)??[];
   const match=hits.length===1?hits[0]:null;
   const levels=match?.levels??x.levels??[];
   const issue=!inv?'未提供本机清单':!local?'本地未检测到应用':local.error?'目录读取失败':hits.length>1?'同名配置不唯一':!match?'模型不可用':x.version&&!String(match.label).includes(x.version)?'版本待核对':x.preferred&&!levels.includes(x.preferred)?'缺少指定档位':'';
   if(issue&&rank(x)!==0)continue;
   if(!x.pool)throw Error('缺少共享额度池 '+x.app);
   (pools[x.pool]??=[]).push(r.name);
   plan.push({id:'tech-'+r.key,name:r.name,agent:x.app,model:match?.model??x.model,version:x.version,effort:x.preferred||null,pool:x.pool,status:issue?'planned':'catalog-match',pending:issue||undefined,skillsToCheck:r.skills,job:'你是'+r.name+'。'+team.common+r.job});
   assigned=true;break;
  }
  if(!assigned)warnings.push(r.name+' 暂缺，请补充候选资源');
 }
 for(const [a,b] of [['product','review'],['lead','senior'],['primary','qa']]){
  const pair=[a,b].map(k=>plan.find(p=>p.id==='tech-'+k));
  if(pair.every(Boolean)&&pair[0].model===pair[1].model)warnings.push(pair.map(x=>x.name).join('与')+'使用相同模型，需隔离会话，优先考虑跨模型复核');
 }
 const planned=plan.filter(p=>p.status==='planned');
 const pendingApps=[...new Set(planned.map(p=>p.agent))].map(app=>({app,decision:decisions[app],roles:planned.filter(p=>p.agent===app).map(p=>p.name)}));
 write('plan.json',{checkedAgainstInventory:!!inv,questions,pendingApps,pools,warnings,plan});
 console.log('目录匹配',plan.length-planned.length,'规划中',planned.length,'待补位',team.roles.length-plan.length,'集中确认清单',questions.map(q=>q.app),warnings);
}else console.log('node team.mjs scan | node team.mjs plan resources.json inventory.json [decisions.json]');
