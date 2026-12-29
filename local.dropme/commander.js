import {features,portraitArt} from './portraits.js'

// This mod never changes the roster or consumes the simulation RNG.
const labels={
  gender:['Woman','Man'],preference:['Everyone','Women','Men'],
  goal:['Open to possibilities','Casual dates','Serious relationship'],
  trait:['Adventurous','Witty','Thoughtful','Romantic','Reserved','Outgoing'],
  interest:['Cooking','Stargazing','Live music','Exploring','Reading','Engineering','Hiking','Photography'],
  beard:['Clean shave','Stubble','Full beard','Mustache'],
  glasses:['None','Round','Oval'],freckles:['Off','On'],jewelry:['None','Pair','Single'],
  dye:['Midnight','Espresso','Chestnut','Copper','Honey','Blond','Slate','Silver','Berry','Teal','Walnut','Black'],
  iris:['Brown','Hazel','Teal','Blue','Green','Violet','Amber','Dark'],
  outfit:['Hoodie','Evening jacket','Stripes','Roll neck','Overalls','Scarf','Floral','Moto jacket','Cardigan','Necklace','Varsity','Open collar'],
  scene:['Orbit','Neon district','Alpine trail','Greenhouse','Dunes','Coffee shop','Beach','Night market','Library','Spaceport','Aurora','Concert'],
  expression:['Smile','Laugh','Wink','Smirk','Grin','Surprise','Kiss','Soft smile'],
  pose:['Peace sign','Wave','Coffee','Snapshot','Close up','Side glance','Selfie','Lean','Tilt','Three-quarter'],
  side:['Left','Right'],cloth:['Coral','Mint','Gold','Blue','Lilac','Pink','Sky','Amber']
}
const limits={skin:24,hair:24,face:64,...Object.fromEntries(Object.entries(labels).map(([k,v])=>[k,v.length]))}
const tabs=['Identity','Face','Style','Dating']
const panels=[['gender','trait','interest'],['face','skin','iris','hair','dye','beard','freckles'],['outfit','cloth','glasses','jewelry','pose','side','expression','scene'],['preference','goal']]
const captions={face:'Face shape',dye:'Hair color',iris:'Eyes',cloth:'Color',scene:'Backdrop',side:'Facing',preference:'Show me',goal:'Looking for',trait:'Personality',interest:'Interest',hair:'Hairstyle',beard:'Facial hair'}
const day=86400000
export const pay=100
const period=14
// Query GDS when available. The 0.1.3 calendar exposes only a displayed date.
export function clock(api,c){
  const seconds=Math.max(0,c?.time||0)
  if(!api.mods?.has('local.gds'))return {kind:'simulation',now:seconds/900}
  let now=null
  api.emit?.('local.gds:date',seconds,c?.seed,value=>{if(Number.isSafeInteger(value))now=value})
  if(now!==null)return {kind:'gds',now}
  const doc=globalThis.document
  const text=doc?.querySelector('#local-gds-clock')?.textContent ||
    Array.from(doc?.querySelectorAll('button[data-do="history"]')||[]).find(b=>b.parentElement?.textContent.includes('GDS Day'))?.textContent
  const date=text?.trim().match(/^(\d{4}-\d\d-\d\d|\d{1,2} [A-Za-z]{3} \d{4})/)
  if(date){
    const ms=Date.parse(date[1].includes('-')?date[1]+'T00:00:00Z':date[1]+' 00:00:00 UTC')
    if(Number.isFinite(ms))now=ms/day
  }
  return {kind:'gds',now}
}
export function years(start,now){
  if(!Number.isFinite(start)||!Number.isFinite(now)||now<start)return 0
  const a=new Date(start*day),b=new Date(now*day)
  let y=b.getUTCFullYear()-a.getUTCFullYear()
  a.setUTCFullYear(b.getUTCFullYear())
  return y-(a>b?1:0)
}
// Read-only projection for UI. Host orders checkpoint the ledger before spending.
// No recurring timers, wall time or bank transfers. Reloading never pays twice.
export function account(s,time){
  const {kind,now}=time
  const old=s.wallet
  const legacy=kind==='gds'&&Number.isFinite(s.commander?.since)?s.commander.since:null
  let since=old?.since??legacy??now
  // GDS may be hidden on the first order after switching calendars.
  // Anchor the saved service time once a date becomes available.
  if(old && (old.kind!==kind || old.since==null))since=now==null?null:now-(old.elapsed||0)
  const span=kind==='simulation'?7300:termDays(since)
  const elapsed=Math.min(span,Math.max(old?.elapsed||0,now==null||since==null?0:now-since))
  const periods=Math.max(old?.periods||0,Math.floor((elapsed+1e-9)/period))
  const balance=(old?.balance??pay)+(periods-(old?.periods||0))*pay
  const expired=old?.expired===true||elapsed>=span
  const age=expired?20:kind==='simulation'?Math.floor(elapsed/365):since==null?(old?.age||0):years(since,since+elapsed)
  return {kind,since,elapsed,periods,balance,age,expired,
    remaining:Math.max(1,Math.ceil((periods+1)*period-elapsed))}
}
function termDays(start){
  if(!Number.isFinite(start))return 7305
  const date=new Date(start*day)
  date.setUTCFullYear(date.getUTCFullYear()+20)
  return date.getTime()/day-start
}
export function retired(s,time){return account(s,time).expired}
export function newProfile(seed,goal=0){
  const f=features('commander/'+seed)
  return {name:'Commander',age:30,gender:f.sex==='m'?1:0,bio:'',goal,trait:0,interest:1,preference:0,
    face:0,skin:f.skin,iris:f.iris,hair:f.hair,dye:f.dye,beard:0,freckles:0,glasses:0,jewelry:0,
    pose:f.pose,side:0,expression:0,outfit:f.outfit,scene:f.scene,cloth:f.cloth}
}
export function valid(d){
  return d && typeof d.name==='string' && d.name.trim().length>0 && d.name.length<=28 &&
    typeof d.bio==='string' && d.bio.length<=144 && Number.isInteger(d.age)&&d.age>=18&&d.age<=99 &&
    Object.entries(limits).every(([k,count])=>Number.isInteger(d[k])&&d[k]>=0&&d[k]<count)
}
export function commit(s,data,time){
  const d=data?.profile
  if(!valid(d)||data.generation!==(s.generation||0)||data.replace!==retired(s,time))return
  if(data.replace){
    ;(s.archive??=[]).push({profile:s.commander||{name:"Commander"},threads:s.threads,wallet:account(s,time),bag:s.bag||{},wearing:s.wearing})
    s.generation=(s.generation||0)+1
    s.threads={}
    delete s.commander;delete s.wallet;delete s.bag;delete s.wearing
    s.purchaseId=(s.purchaseId||0)+1
  }
  s.wallet=account(s,time)
  const old=s.commander
  s.commander={name:d.name.trim(),bio:d.bio.trim(),age:old?.age??d.age,since:s.wallet.since}
  for(const key of Object.keys(limits))s.commander[key]=d[key]
  if(!d.gender)s.commander.beard=0
  s.bio=d.goal
}
export function portrait(d){
  const f=features('commander/'+d.face,d.gender?'m':'f')
  for(const k of ['skin','iris','hair','dye','outfit','scene','pose','expression','cloth'])f[k]=d[k]
  f.beard=d.gender?[7,1,0,2][d.beard]:null
  f.glasses=[3,0,1][d.glasses]
  f.freckles=d.freckles?0:4
  f.jewelry=d.jewelry
  f.side=d.side?1:-1
  return portraitArt(f)
}
export function accepts(d,p){
  if(!d?.preference || p.group===3)return true
  return (p.sex||features(p.id).sex)===(d.preference===1?'f':'m')
}
export function greeting(d,p){
  const topic=['swap recipes','watch the stars','catch a show','get lost on purpose','trade books','fix something','hit a trail','take photos'][d.interest]
  return 'Hi '+d.name+'! '+(d.interest===p.fav?'We have that in common. ':'')+'Want to '+topic+' sometime?'
}
export function creator({d,page,setPage,button,e,error,save,cancel,editing,roll}){
  const input=(k,label,max)=>'<label style="display:block;margin:6px 0">'+label+
    '<input class="ui-input" style="display:block;width:100%;box-sizing:border-box" data-cmd="'+k+'" maxlength="'+max+'" value="'+e(d[k])+'"></label>'
  const row=k=>{
    const change=delta=>{d[k]=(d[k]+limits[k]+delta)%limits[k];if(k==='gender')d.beard=0}
    return '<div style="display:grid;grid-template-columns:1fr auto 36% auto;align-items:center;gap:3px"><span>'+e(captions[k]||k[0].toUpperCase()+k.slice(1))+'</span>'+
      button('‹',()=>change(-1))+'<b style="text-align:center">'+e(labels[k]?.[d[k]]??d[k]+1)+'</b>'+button('›',()=>change(1))+'</div>'
  }
  return '<div style="max-width:265px;margin:auto">'+portrait(d)+'</div><p>'+
    tabs.map((t,i)=>button((i===page?'✓ ':'')+t,()=>setPage(i))).join('')+'</p>'+
    (page===0?input('name','Commander name',28)+(editing?'':input('age','Starting age (18–99)',2)):'')+
    panels[page].filter(k=>k!=='beard'||d.gender).map(row).join('')+
    (page===3?input('bio','Bio (144 characters)',144):'')+
    (page===1||page===2?button('Shuffle look',roll):'')+
    '<hr>'+button('Save Commander',save)+button('Cancel',cancel)+(error?'<p class="ui-t-warning">'+e(error)+'</p>':'')
}
export function summary(d,wallet,e,look=d.outfit){
  const age=wallet.age
  return portrait({...d,outfit:look})+'<h3>'+e(d.name)+' · '+(d.age+age)+'</h3><p>'+[labels.gender[d.gender],labels.trait[d.trait],labels.interest[d.interest]].join(' · ')+'</p><p>'+
    e(d.bio||labels.goal[d.goal])+'</p><p>'+labels.goal[d.goal]+' / '+labels.preference[d.preference]+'</p><p>'+
    (wallet.kind==='gds'?'GDS':'15-minute days')+' · '+age+' of 20 years served'+'</p>'
}
