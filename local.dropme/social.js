// Social state is private to the campaign. No changes to combat AI or diplomacy.
const key=(a,b)=>JSON.stringify([a,b].sort())
const rank=text=>Array.from(text).reduce((x,c)=>Math.imul(x^c.charCodeAt(0),16777619)>>>0,2166136261)
function news(s,text){
  s.gossip=[text,...(s.gossip||[])].slice(0,30)
  s.newGossip=true
}
function message(t,text){
  t.log.push([null,text])
  t.log=t.log.slice(-32)
  t.unread=true
}
export function partner(s,id){
  return s.couples?.[id]
}
export function relation(s,a,b){
  if(a.id===b.id)return ''
  const link=s.links?.[key(a.id,b.id)]
  if(link)return link.kind
  if(a.group===2&&b.group===2)return 'Council colleagues'
  if(a.group===3&&b.group===3)return 'Shipmates'
  if(a.home&&a.home===b.home){
    const gap=Math.abs(Number(a.id.split(':').at(-1))-Number(b.id.split(':').at(-1)))
    if(gap===1||gap===7)return 'Neighbours'
    if(gap===4)return 'Old rivals'
  }
  if((a.group===1&&b.group===3)||(b.group===1&&a.group===3)){
    const crew=a.group===1?a:b,friend=a.group===3?a:b
    if(friend.id===['kit','ren','door'][rank(crew.id)%3])return 'Off-duty friends'
  }
  return ''
}
export function connections(s,p,list){
  return list.filter(q=>relation(s,p,q))
}
// Count each pair once per landing, even when a saved site is reloaded.
export function deployed(s,team,site,seed){
  if(!s||team.length<2)return
  const members=team.slice().sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  s.links??={};s.couples??={}
  if(s.deployment?.site!==site)s.deployment={site,seen:{}}
  const active=new Set(members.map(x=>x.id))
  const fresh=[]
  for(let i=0;i<members.length;i++)for(const b of members.slice(i+1)){
    const a=members[i],k=key(a.id,b.id)
    if(s.deployment.seen[k])continue
    s.deployment.seen[k]=true
    const score=rank(seed+'/'+k)
    const link=s.links[k]??={a:a.id,b:b.id,count:0,kind:'Friends'}
    link.count++
    if(link.count===1&&score%5===0)link.kind='Rivals'
    if(link.count===3&&link.kind==='Friends')link.kind='Close friends'
    if(link.count===4&&link.kind==='Rivals')link.kind='Grudging respect'
    if(link.count===1||link.count===3||link.count===4)
      fresh.push({a,b,link,score})
  }
  if(!fresh.length)return
  const rival=fresh.find(x=>x.link.kind==='Rivals')
  if(rival)news(s,rival.a.name+' and '+rival.b.name+' are arguing over who carried the drop. Again.')
  const friend=fresh.find(x=>x.link.kind==='Friends'||x.link.kind==='Close friends')
  if(friend)news(s,friend.a.name+' and '+friend.b.name+' saved each other a seat in the mess after the drop.')
  // A pair with mutual interest may start dating without the Commander.
  const available=p=>active.has(p.id)&&!s.couples[p.id]&&!s.threads[p.id]?.dates&&!s.threads[p.id]?.plan&&s.threads[p.id]?.scene==null
  const pair=fresh.filter(x=>x.link.kind.includes('riend')&&available(x.a)&&available(x.b)&&
    (x.link.count>=3||x.score%4===1)).sort((a,b)=>a.score-b.score)[0]
  if(pair){
    const {a,b,link}=pair
    link.kind='Dating'
    s.couples[a.id]=b.id;s.couples[b.id]=a.id
    news(s,a.name+' and '+b.name+' booked the observation deck for two. The whole squad knows.')
    for(const [p,q] of [[a,b],[b,a]]){
      const t=s.threads[p.id]
      if(t?.log&&!t.closed){message(t,'I started seeing '+q.name+'. I wanted you to hear it from me.');t.closed=true}
    }
  }
}
export function roster(s,list){
  if(!s?.couples)return
  const living=new Set(list.filter(p=>p.group===1).map(p=>p.id))
  for(const [id,other] of Object.entries(s.couples))if(!living.has(id)||!living.has(other)){
    delete s.couples[id];delete s.couples[other]
    delete s.links[key(id,other)]
  }
}
export function conflictOptions(t){
  return [
    ['Tell the truth','I appreciate the honesty. We need to talk about expectations.','honest'],
    ['Deny it','I’ve seen the messages. I’m done.','deny'],
    ['End things','Thanks for telling me. Take care.','leave']
  ]
}
export function resolve(s,p,t,action,option){
  if(action==='honest'){
    if(t.committed){
      t.committed=false;t.stage=2;t.waitUntil=t.dates+2
      option[1]='I need space. We’re no longer exclusive. Let’s rebuild trust before we try again.'
    }else{
      t.open=true
      option[1]='Thanks for being clear. I’m okay keeping things casual unless we agree to be exclusive.'
    }
  }else{
    t.closed=true;t.committed=false;t.stage=1
    news(s,p.name+' called it off with the Commander. The group chat is very busy.')
  }
  delete t.confrontation
}
export function choir(s,t){
  if(!t?.log||t.closed||t.quiet)return
  const lines=[
    'One voice liked your profile. The other 4,096 are rehearsing your name.',
    'We changed our orbital period so our lunch breaks overlap.',
    'We have dispatched a fleet. Of flowers. Please answer the door.',
    'Our entire hive is typing. We have agreed on one word: hey.'
  ]
  const i=t.chants||0
  if(i>=lines.length)return
  message(t,lines[i]);t.chants=i+1
  if(i===2)news(s,'The Choir requested docking clearance for 4,097 bouquets. Logistics declined.')
}
export function afterDate(s,p,t,list){
  if(p.group===2)news(s,'Diplomatic incident: '+p.name+' and the Commander were spotted on a date. The council wants the restaurant address.')
  if(p.choir)choir(s,t)
  const index=new Map(list.map(q=>[q.id,q]))
  for(const [id,other] of Object.entries(s.threads)){
    if(id===p.id||!other.log||other.closed)continue
    const q=index.get(id)
    if(!q)continue
    const direct=relation(s,p,q)
    const witness=direct?null:list.find(w=>w.id!==p.id&&w.id!==q.id&&relation(s,p,w)&&relation(s,q,w))
    if(!direct&&!witness)continue
    if(q.choir&&!other.quiet&&other.chants<4)choir(s,other)
    if(!other.dates||other.confrontation||other.open&&!other.committed)continue
    const source=direct?p.name:witness.name
    const trail=direct?direct:'Mutual friend · '+witness.name
    const text=(direct?source+' told me you two went out. ':source+' told me about your date with '+p.name+'. ')+(other.committed?'I thought we were exclusive.':'Are you seeing other people?')
    other.confrontation={date:p.name,source,trail}
    other.bond=Math.max(0,(other.bond??other.dates*2)-(other.committed?3:1))
    message(other,text)
    news(s,direct?source+' told '+q.name+' about your date. '+trail+' talk.':q.name+' found out about your date with '+p.name+' through '+source+'.')
  }
}

