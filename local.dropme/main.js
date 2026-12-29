import * as social from './social.js'
import * as shop from './shop.js'
import * as commander from './commander.js'
import {features,portraitArt} from './portraits.js'
// Com Link. Only the host order mutates saved data. Navigation stays local.
const apps = ['Thrustr', 'Fumble', 'Cringe']
const prompts = [
  ['My green flag?','I return borrowed hoodies. Eventually.','You can keep mine.','Bold. What size are you?'],
  ['A perfect Sunday','Watching little ships go by and making up their cargo.','That one is full of soup.','Loose or in cans? This matters.'],
  ['Unpopular opinion','A first date should have a clear extraction plan.','Two seats by the exit?','You had me at two seats.'],
  ['My love language','Peeling the barcode off your ration before I heat it.','I saved you the good spoon.','So we are serious serious.'],
  ['Together we could','Tell everyone we met in a more respectable place.','Prison?','My mother will be thrilled.'],
  ['I fall for','Anyone who can fold a fitted bunk sheet.','I can roll it into a ball.','Finally. Someone honest.'],
  ['My toxic trait','I practise winning imaginary arguments in the shower.','Did you win today?','No. You made several good points.'],
  ['My ideal plus one','Someone who will hold my hand during turbulence.','I get scared too.','Good. I have two hands.']
]
const dates = [
 ['Mess hall','There is one fry left. I saw you looking.','Split it?','You got the bigger half. I measured.','Distract me and steal it.','Too late. I was looking at you.'],
 ['Observation deck','Quick, name that star before the survey team does.','Us.','Disgusting. I just filed the paperwork.','Steve.','I love what we have done for Steve.'],
 ['Karaoke','The mic is live. So is the bridge channel.','Dedicate a love song to me?','The captain just requested an encore.','Fake a distress call?','Too late, engineering is doing harmonies.'],
 ['Zero-G picnic','Our sandwiches are drifting apart.','Hold on to me.','Sandwiches lost. Priorities correct.','Race you to the mustard.','I have yellow hair now. Pick me up at eight?']
]
dates.push(
 ['Walk the hangar','My last date spent the whole walk answering messages.','Put my phone away.','Thanks. I wanted to hear about where you grew up.','Want to hold hands?','Sure. Let’s take the long way back.'],
 ['Dinner for two','They put our names on the menu. I’m keeping it.','Write the date on it.','I tucked it into my flight log.','Trade desserts?','Half of each. I like how you think.'],
 ['Shore leave','Our return shuttle leaves in ten minutes.','One last dance?','We swayed under the departures board until our gate was called.','Find a photo booth.','I kept the blurry one. We look happy.']
)
const prices=[6,0,18,30,0,45,75]
const interests=['Cooking together','Quiet nights','Live music','Trying new things']
const intents=['A serious relationship','Something casual','See where it goes']
const signature={kit:256,ren:257,door:258}
const escapeHtml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const bios=['Looking for a co-pilot','Here for the bit','Ready to settle down']
const names=['Vale','Sable','Juno','Pax','Echo','Sol','Nova','Bram','Iris','Ash','Lux','Rook']
const hash=s=>Array.from(s).reduce((n,x)=>(31*n+x.codePointAt(0))>>>0,0)
// Identity uses the full location, never a bounded hash or galaxy array index.
function mix(text){
  let x=2166136261
  for(const ch of text) x=Math.imul(x^ch.codePointAt(0),16777619)
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  return (x^(x>>>16))>>>0
}
const given='Ari Cora Tess Dara Leo Owen Ivo Eden Wynn Mira Silas Ana Cole Remy Mina Lark Quinn Zia Hugo Aya Orin Ellis Finn Nico Kira Felix Leon Nia Theo Max Ira Rae'.split(' ')
const roots='Ar Bell Cal Del El Fen Gar Hal Is Jun Kin Lan Mor Nor Or Perr Quin Ros Sar Tal Ul Van Wes Xen Yar Zen Bri Cor Dor Est Flor Grey'.split(' ')
const tails='den ley son ton field ford man well ling ren sen lo wood er in an on ett by es ar is ine en'.split(' ')
const jobs=['Dock mechanic','Survey pilot','Radio host','Clinic nurse','Greenhouse tech','Freight broker','Shuttle cook','Geologist','Habitat architect','Rescue diver','Port inspector','Relay engineer']
export function orbit(c){
  const ship=c?.ship
  if(ship?.state!=='orbit'||ship.system==null||ship.planet==null) return null
  const system=c.systems?.find(x=>x.id===ship.system)
  const planet=system?.planets?.find(x=>x.id===ship.planet)
  if(!planet) return null
  return {key:JSON.stringify([c.seed??null,system.id,planet.id]),label:(planet.name||'Planet '+planet.id)+' / '+(system.name||'System '+system.id)}
}
// These are the two halves of our fictional local name pool.
const localWomen=new Set('Ari Cora Tess Dara Eden Wynn Mira Ana Mina Lark Quinn Zia Aya Kira Nia Rae'.split(' '))
function localSex(name){return localWomen.has(name.split(' ')[0])?'f':'m'}
export function contacts(api,place=null,threads={}){

  const out=[], seen=new Set()
  function add(id,name,role,group,index=hash(id)%prompts.length,sex){
    if(seen.has(id)) return
    seen.add(id)
    const seed=group===0?mix('match/'+id):hash('match/'+id)
    out.push({id,sex,fav:seed%4,limit:[12,30,75][(seed>>>6)%3],goal:(seed>>>3)%3,slow:Boolean(seed&4),name:String(name),role:String(role),group,prompt:prompts[index]})
  }
  for(const u of api.crew.list()||[]){
    if(u && u.id!=null && u.name && !u.dead && !u.isVehicle && !(u.age!=null && Number(u.age)<18))
      add('c'+u.id,u.name,[u.rank,u.role].filter(Boolean).join(' / ')||'Dropnaut',1,undefined,u.sex)
  }
  const factions=api.getTable('FACTIONS')||{}
  for(const k of Object.keys(factions).sort()){
    const f=factions[k]
    if(!f || k.startsWith('//')) continue
    const label=typeof f.name==='string'?f.name:typeof f.short==='string'?f.short:k
    const choir=k==='choir'||/choir of the deep/i.test(label)
    add('f'+k,choir?'Vesper of the Choir':'Envoy '+names[hash(k)%names.length],label+' / '+(choir?'Choir of the Deep · Hive emissary':'Diplomat'),2)
    const envoy=out.at(-1)
    envoy.faction=k
    if(choir){
      envoy.choir=true;envoy.goal=0
      envoy.prompt=['A little about us','One heart. Four thousand voices. One shared password.','How many people are reading this?','Just us. All of us.']
    }
  }
  add('kit','Kit','Shuttle pilot / Parallel parks dropships',3,1)
  add('ren','Ren','Medic / Owns one real tomato',3,3)
  add('door','Door 7','Automatic / Recently separated from the wall',3,2)
  if(place){
    const start=mix(place.key)
    for(let i=0;i<8;i++){
      const id='local:'+place.key+':'+i, n=mix(id)
      const name=given[(start+13*i)%given.length]+' '+roots[n%roots.length]+tails[(n>>>8)%tails.length]
      add(id,name,jobs[(n>>>16)%jobs.length]+' · '+place.label,0,(start+3*i)%prompts.length,localSex(name))
      Object.assign(out.at(-1),{home:place.key,location:place.label})
    }
  }
  // Preserve only matched residents off-world. Passes remain small ID markers.
  for(const [id,t] of Object.entries(threads)){
    if(t.log && t.local?.id===id && !seen.has(id)) out.push({...t.local,sex:t.local.sex??localSex(t.local.name),away:true})
  }
  return out
}
const fresh=()=>({threads:{},bio:0})
const stages=['Matched','Dating','Official']
// Cycle each topic independently. No new campaign fields until the first reply.
const smallTalk=[
 [
  ['What made you smile today?', 'A tiny kid saluted a cleaning drone. It saluted back.'],
  ['How did you sleep?', 'Like a baby. Woke up every two hours and wanted food.'],
  ['What are you doing right now?', 'Trying to look busy so nobody asks me to help move a couch.'],
  ['Tell me one good thing.', 'My favourite mug turned up. Someone had planted basil in it.'],
  ['Anything you need to vent about?', 'Whoever moved the snooze button next to the emergency channel.'],
  ['How’s your evening going?', 'I made enough noodles for six. I live alone. Send help.']
 ],[
  ['I caught myself smiling at your photo.', 'Good. I took it hoping one specific person would notice.'],
  ['I like the way you laugh.', 'Even the little snort? That’s the deluxe version.'],
  ['You’re distracting me again.', 'I’m barely trying. Imagine if I sent a selfie.'],
  ['I had a dream about you.', 'Please tell me I knew how to park in this one.'],
  ['Wish you were here.', 'Save me the seat next to you. Even if it’s the bad one.'],
  ['You just made my day.', 'I was going to play it cool but I’ve read this four times.']
 ],[
  ['Send a terrible space pun.', 'I need some space. About five minutes to stop laughing.'],
  ['Send a picture of your lunch.', 'Is that gravy or is the tray melting?'],
  ['Send a sleepy voice note.', 'You said goodnight twice and then apologised to the pillow.'],
  ['Send a photo of the stars.', 'I can see that same little triangle from here.'],
  ['Send a playlist.', 'Track three is perfect for dramatically staring out a window.'],
  ['Send a cat video.', 'The way he floats away at the end. I’m crying.']
 ]
]
const memories=[
 ['Still thinking about that last fry.', 'I ordered two portions today. It wasn’t the same.'],
 ['Remember our star?', 'I check for it every night before bed.'],
 ['Heard our karaoke song today.', 'Did you do the harmonies? The engineers still do.'],
 ['Found mustard on my sleeve.', 'That picnic is going to follow us for the rest of our lives.'],
 ['Walked past the hangar today.', 'Funny how much shorter that walk is on my own.'],
 ['Did you keep the menu?', 'It’s tucked inside my favourite book.'],
 ['Remember that last shuttle?', 'I almost let it leave without us.']
]
function ongoing(t,p){
  const rows=smallTalk.map((pool,i)=>{
    const count=t.chats?.[i]||0
    const index=(mix(p.id+'topic'+i)+count)%pool.length
    return [...pool[index],'talk'+i+'-'+index]
  })
  if(memories[t.last] && t.recalled!==t.dates)rows.unshift([...memories[t.last],'recall'])
  return rows
}
function choices(t,p){
  if(t.confrontation&&!t.closed)return social.conflictOptions(t)
  const options=conversation(t,p)
  if(!t.closed && !t.plan && t.scene==null && (t.dates || options.length<=4)) options.push(...ongoing(t,p))
  if(!p.away || t.scene!=null) return options
  return options.filter(([, ,a])=>!a.startsWith('go') && !['plan','kiss','hold'].includes(a))
}
function conversation(t,p){
  if(t.closed) return []
  if(t.stage===3) return [
    ['Take my hand.','Fingers interlocked. Formation holding.','hold'],
    ['I love you.','I love you too. Even with the haircut.','love'],
    ['Plan another date','Pick a spot. I have the night off.','plan'],
    ['We should break up.','I understand. Take care of yourself.','end']]
  if(t.scene!=null){
    const d=dates[t.scene]
    return [[d[2],d[3],'finish0'],[d[4],d[5],'finish1']]
  }
  if(t.plan) return dates.map((d,i)=>[d[0]+' · '+(prices[i]?prices[i]+' cr':'Free'),d[1],'go'+i])
    .concat([['Maybe another night','Of course. Text me when you’re free.','later']])
  const options=[
    ['What are you looking for?', ['Someone I can build a life with. Slowly.','Something light. I don’t want to promise more.','No checklist. Let’s see how it feels.'][p.goal],'intent'],
    ['Your ideal night?', ['Cooking for two. I even do dishes.','A quiet spot where we can hear each other.','Live music. Terrible singing encouraged.','Something we haven’t tried before. Surprise me.'][p.fav],'taste'],
    ['Tell me something personal','I save voice messages from home. Sometimes I play them while I cook.','share'],
    ['Can I kiss you?',t.dates && (t.bond||0)>=3?'Yes. I was hoping you’d ask.':'I’d like a little more time first.','kiss'],
    ['How was your shift?',p.group===2?'We negotiated a ceasefire over lunch. The lunch negotiations continue.':p.id==='door'?'Open. Shut. Open. Shut. Then you walked by.':'Long. I kept checking my messages like an idiot.','ask'],
    ['Are you always this cute?',p.id==='door'?'Only when my proximity sensor goes off.':'No, I took 83 photos for that one.','flirt'],
    ['Send a meme','[Image: two escape pods touching noses] Us?','meme'],
    ['Send a heart','Sending one back. Please sign for it.','heart'],
    ['Want to call?','[Voice note] Hi. Wow. Forgot what I was going to say. Hi.','call'],
    [p.prompt[2],p.prompt[3],'prompt']
  ].filter(x=>!t.used.includes(x[2]))
  if(t.used.length>=2 && (!t.used.includes('wait') || t.used.length>3)) options.unshift(['Want to go out?','Yes. Pick somewhere we can talk.','plan'])
  if(t.dates>=Math.max(2,t.waitUntil||0) && !t.used.includes('commit')) options.unshift(['Make it official?','Yes! Updating my emergency contact as we speak.','commit'])
  return options
}
function apply(s,p,action,list){
  if(social.partner(s,p.id)&&!s.threads[p.id]&&!['pass','undo'].includes(action))return
  const id=p.id, t=s.threads[id]
  if(action==='undo' && t?.pass) delete s.threads[id]
  if(action==='pass' && !t) s.threads[id]={pass:true}
  if(action==='remove' && t) delete s.threads[id]
  if(!t && ['like','super','first','comment','photo'].includes(action)){
    const pair={
      photo:['Liked your photo','That was taken on my first day aboard!'],
      like:['Liked your profile','It’s a match!'],
      super:['Super Like ★','I screenshotted the star. My group chat approves.'],
      first:[null,['Do you need a co-pilot or can I just sit close?','Is this a bit or can I actually take you out?','How settled are we talking? I own a plant.'][s.bio]],
      comment:p.prompt.slice(2)
    }[action]
    if(s.commander && action==='first')pair[1]=commander.greeting(s.commander,p)
    const incompatible=action!=='first' && ((s.bio===2 && p.goal===1)||(s.bio===1 && p.goal===0))
    if(incompatible) pair[1]='Thanks for the like. We’re looking for different things. Good luck out there!'
    s.threads[id]={...(p.home?{local:p}:{}),closed:incompatible,source:action==='first'?1:['comment','photo'].includes(action)?2:0,bond:action==='comment'?1:0,stage:1,dates:0,used:action==='comment'?['prompt']:[],log:[pair],unread:true}
  }
  if(!t&&p.choir&&s.threads[id]?.log&&!s.threads[id].closed)social.choir(s,s.threads[id])
  if(!t || t.pass) return
  if(action==='quiet'&&p.choir){t.quiet=!t.quiet;return}
  if(t.confrontation&&action.startsWith('give:'))return
  if(action.startsWith('give:'))return shop.give(s,t,p,action)
  if(action==='read') t.unread=false
  const option=choices(t,p).find(x=>x[2]===action)
  if(!option) return
  t.bond??=t.dates*2
  if(t.confrontation)social.resolve(s,p,t,action,option)
  else if(action.startsWith('talk')){
    const i=Number(action[4])
    t.chats??=[0,0,0]
    t.chats[i]++
  }
  else if(action==='recall'){t.recalled=t.dates}
  else if(action==='plan'){
    if(p.slow && !t.dates && t.used.length<3){
      option[1]='Can we chat a bit longer? I’d like to get to know you first.'
      t.used.push('wait')
    } else {t.plan=true;t.stage=1}
  }
  else if(action==='later'){t.plan=false;t.stage=t.committed?3:t.dates?2:1}
  else if(action.startsWith('go')){
    const i=Number(action[2]),cost=prices[i]
    if(!t.dates && cost>p.limit) return
    if(cost && (!Number.isSafeInteger(s.wallet?.balance)||s.wallet.balance<cost)) return
    if(cost) s.wallet.balance-=cost
    t.spent=(t.spent||0)+cost
    t.plan=false;t.scene=i
    t.dateLook=s.wearing||null
    const outfit=shop.item(t.dateLook)
    if(outfit?.look)option[1]=outfit.reply+' '+option[1]
    if(i===p.fav) option[1]='You picked my favourite! '+option[1]
  }
  else if(action.startsWith('finish')){
    const repeat=t.last===t.scene
    t.bond+=repeat?0:t.scene===p.fav?2:1
    if(repeat) option[1]+=' Can we try somewhere different next time?'
    else if(t.scene===p.fav) option[1]+=' I had a great time. I’d like to see you again.'
    t.last=t.scene
    delete t.scene;t.dates++;t.stage=t.committed?3:2
  }
  else if(action==='commit'){
    if(p.goal===1){option[1]='I like you, but I’m only looking for casual dates.';t.used.push('commit')}
    else if(t.bond<4 || (p.slow && t.dates<3)){
      option[1]='I’m not ready yet. Let’s take it slowly.';t.waitUntil=t.dates+1
    } else {t.committed=true;t.stage=3}
  }
  else if(action==='end'){delete s.threads[id];return}
  else if(!t.used.includes(action)){
    t.used.push(action)
    if(['ask','share','taste','intent','prompt'].includes(action)) t.bond++
    if(action==='flirt' && p.slow && t.bond<2) option[1]='Ha. Maybe ask me about my day first?'
  }
  t.log.push(option.slice(0,2))
  t.log=t.log.slice(-32)
  t.unread=false
  if(action.startsWith('finish'))social.afterDate(s,p,t,list)
}
export default function setup(api){
  const key=api.registerCampaignField('comlink',fresh)
  let campaign, view='home', app=0, group=0, pos=0, selected='', offset=0
  let draft=null,page=0,error='',archiveIndex=0,archiveId='',creatingReplacement=false
  let socialTab=0
  let section=0,product=null,returnChat=false
  const today=()=>commander.clock(api,campaign)
  const send=api.registerOrder('comlink',(id,action)=>{
    const s=campaign?.[key]
    if(!s || typeof action!=='string') return
    const now=today()
    if(id==='me'&&action.startsWith('save:')){
      if(action.length>1600)return
      try{commander.commit(s,JSON.parse(action.slice(5)),now)}catch{}
      return
    }
    s.wallet=commander.account(s,now)
    if(s.wallet.expired)return
    if(id==='shop')return shop.order(s,action)
    if(id==='me' && !s.commander && /^bio[0-2]$/.test(action)){s.bio=Number(action[3]);return}
    if(id==='social'&&action==='seen'){s.newGossip=false;return}
    const list=contacts(api,orbit(campaign),s.threads)
    const p=list.find(x=>x.id===id)
    if(p)apply(s,p,action,list)
  })
  function adopt(c){
    if(c!==campaign){draft=null;campaign=c;group=0;view='home';selected='';pos=offset=0;lastPass=null;booking=null}
  }

  let actions=[], booking=null, lastPass=null, locationKey
  function render(ctx){
    adopt(ctx.campaign)
    const s=campaign?.[key]
    actions=[]
    if(!s) return '<p>Waiting for campaign data.</p>'
    const e=x=>ctx.esc(String(x))
    function button(label,fn){
      const n=actions.push(fn)-1
      return '<button data-do="cl'+n+'">'+e(label)+'</button> '
    }
    const place=orbit(campaign)
    if(locationKey!==place?.key){
      locationKey=place?.key
      group=pos=offset=0;lastPass=booking=null
      if(view==='book') view='chat'
    }
    const list=contacts(api,place,s.threads), thread=p=>s.threads[p.id]
    const now=today(), funds=commander.account(s,now), expired=funds.expired
    const nearby=list.filter(p=>p.group===0&&!p.away&&commander.accepts(s.commander,p))
    const where=place?place.label+' · '+nearby.filter(p=>!thread(p)).length+' nearby':'Enter orbit for nearby profiles'
    const matches=list.filter(p=>thread(p)?.log)
    const passed=list.filter(p=>thread(p)?.pass)
    const unread=matches.filter(p=>thread(p).unread).length
    const nav=(label,to)=>button(label,()=>{view=to;offset=0})
    const open=p=>{selected=p.id;view='chat';offset=0;send(p.id,'read')}
    const title=x=>'<h3 class="ui-t-accent">'+e(x)+'</h3>'
    const line=x=>'<p>'+e(x)+'</p>'
    const muted=x=>'<p class="ui-t-muted">'+e(x)+'</p>'
    const socialButton=button((s.newGossip?'● ':'')+'Social',()=>{view='social';offset=0;socialTab=s.newGossip?1:0;send('social','seen')})
    const head='<p>'+nav('Apps','home')+nav('Messages '+unread,'inbox')+nav('Me','me')+button('Shop',()=>{section=0;view='shop';returnChat=false;product=null})+socialButton+'</p><hr>'
    const pic=(n,alt)=>'<figure style="display:block;width:100%;min-width:0;margin:8px 0;padding:0"><img style="display:block;width:100%;max-width:100%;height:auto;object-fit:contain" src="'+e(api.url)+'pics/'+n+'.png" alt="'+e(alt)+'"></figure>'
    const banner=i=>pic('app'+i,apps[i])
    const thumb=p=>p.group===3?'<img src="'+e(api.url)+'pics/m'+signature[p.id]+'.png" alt="'+e(p.name)+'"> ':portraitArt(features(p.id,p.sex),true)
    const photo=p=>p.group===3?pic(signature[p.id],p.name):portraitArt(features(p.id,p.sex))
    const about=p=>title(p.name)+muted(p.role)+line(interests[p.fav]+' · '+intents[p.goal])
    const prompt=p=>'<section class="mod-card"><h4>'+e(p.prompt[0])+'</h4>'+line(p.prompt[1])+'</section>'
    const known=p=>social.connections(s,p,list).map(q=>q.name+' ('+social.relation(s,p,q)+')')
    const network=p=>{
      const friends=known(p)
      return friends.length?muted('Knows · '+friends.slice(0,5).join(', ')+(friends.length>5?' and '+(friends.length-5)+' more':'')):''
    }
    const card=p=>photo(p)+about(p)+prompt(p)+network(p)
    const balance=funds.balance
    const wallet=()=>line('Commander wallet · '+balance+' cr')+
      muted(now.now==null?'GDS clock unavailable. Show the calendar to catch up.':
        'Next pay +'+commander.pay+' cr in '+funds.remaining+(funds.remaining===1?' day':' days')+' · '+(now.kind==='gds'?'GDS':'15 min/day'))
    function paginate(rows,format){
      offset=Math.min(offset,Math.max(0,Math.floor((rows.length-1)/6)*6))
      return rows.slice(offset,offset+6).map(format).join('')+
        (offset?button('Previous',()=>offset-=6):'')+(rows.length>offset+6?button('Next',()=>offset+=6):'')
    }
    const editProfile=()=>{
      creatingReplacement=expired
      draft=expired||!s.commander?commander.newProfile(String(campaign.seed)+'/'+(s.generation||0)+'/'+expired,expired?0:s.bio):{...s.commander}
      error='';page=0;view='create'
    }
    if(view==='create' && draft && creatingReplacement===expired){
      const save=()=>{
        if(!commander.valid(draft)){error='Enter a name and a whole starting age from 18 to 99.';return}
        send('me','save:'+JSON.stringify({generation:s.generation||0,replace:expired,profile:draft}))
        view='me';draft=null;offset=0;pos=0;selected='';booking=null
      }
      const roll=()=>{
        const f=features('roll/'+draft.face+'/'+draft.skin,draft.gender?'m':'f')
        draft.face=(draft.face+1)%64
        for(const k of ['skin','hair','iris','dye','scene','outfit','pose','expression','cloth'])draft[k]=f[k]
      }
      return title(expired?'New Commander':'Commander creator')+
        commander.creator({d:draft,page,setPage:i=>page=i,button,e,error,save,editing:!!s.commander&&!expired,
          cancel:()=>{draft=null;view='me'},roll})
    }
    if(expired)return title('Command complete')+line((s.commander?.name||'Commander')+' has served 20 years.')+
      line('Create a successor to continue. Previous conversations will be archived. The new wallet starts with '+commander.pay+' cr.')+button('Create successor',editProfile)
    if(view==='social'){
      const top=head+title('Social links')+['Squad','Gossip','Circles'].map((name,i)=>button((socialTab===i?'✓ ':'')+name,()=>{socialTab=i;offset=0})).join('')
      const byId=new Map(list.map(p=>[p.id,p]))
      if(socialTab===1)return top+(paginate(s.gossip||[],text=>line(text)+'<hr>')||muted('The mess hall is quiet.'))
      if(socialTab===2)return top+muted('Dates can get back to a partner through friends, rivals or a mutual acquaintance.')+
        paginate(list,p=>title(p.name)+(network(p)||muted('No known connections here.')))
      const crew=list.filter(p=>p.group===1)
      const links=Object.values(s.links||{}).filter(x=>byId.has(x.a)&&byId.has(x.b)).sort((a,b)=>Number(b.kind==='Dating')-Number(a.kind==='Dating')||b.count-a.count)
      return top+muted(crew.length+' crew · '+links.length+' bonds · Deploy together to build relationships.')+
        (paginate(links,x=>line(byId.get(x.a).name+' + '+byId.get(x.b).name)+muted(x.kind+' · '+x.count+(x.count===1?' drop':' drops')))||line('No shared drops yet.'))
    }
    const worn=shop.item(s.wearing)
    const serial=s.purchaseId||0
    const giftCount=shop.goods.reduce((n,g)=>n+(g.look?0:shop.count(s,g)),0)
    const outfitPreview=g=>'<div style="max-width:230px;margin:auto">'+commander.portrait({...s.commander,outfit:g.look})+'</div>'
    if(view==='shop'){
      const categories=['Flowers','Gifts','Outfits','Bag']
      const top=head+title('Com Link Shop')+wallet()+
        categories.map((label,i)=>button((section===i?'✓ ':'')+label,()=>{product=null;section=i})).join('')+
        (returnChat?'<p>'+nav('Back to chat','chat')+'</p>':'')
      const g=shop.item(product)
      if(g){
        const owned=shop.count(s,g)
        return top+title(g.name)+(g.look?outfitPreview(g):line(g.icon+' · '+owned+' in bag'))+
          (g.look&&owned?(worn===g?line('Wearing on dates'):button('Wear on dates',()=>{send('shop','wear:'+g.id+':'+serial);product=null})):
          balance<g.price?line('Need '+(g.price-balance)+' more credits.'):
          line('After purchase · '+(balance-g.price)+' cr')+
          button('Buy for '+g.price+' cr',()=>{send('shop','buy:'+g.id+':'+serial);product=null;section=3}))+
          button('Back',()=>product=null)
      }
      if(section===2&&!s.commander)return top+line('Create your Commander to try on date outfits.')+profileButton
      const rows=shop.goods.filter((g,i)=>section===3?shop.count(s,g):section===2?g.look:section===1?i>=3&&!g.look:i<3)
      return top+(section===3?muted('Choose Send a gift in a chat to deliver an item. Outfits are yours to keep.'):'')+
        (section>=2&&worn?line('Wearing · '+worn.name)+button('Wear original outfit',()=>send('shop','wear:default:'+serial)):'')+
        (rows.map(g=>{
          const owned=shop.count(s,g)
          const status=g.look&&owned?(worn===g?'Wearing':'Owned'):section===3?'× '+owned:g.price+' cr'
          return '<section style="padding:8px 0;border-bottom:1px solid #ffffff30">'+
            (g.look?'':g.icon+' ')+button(g.name,()=>product=g.id)+' '+status+'</section>'
        }).join('')||line('Your bag is empty.'))
    }
    if(view==='archive'&&s.archive?.length){
      const record=s.archive[archiveIndex],t=record.threads[archiveId]
      return head+title('Retired Commanders')+s.archive.map((r,i)=>button(r.profile.name,()=>{archiveIndex=i;archiveId='';offset=0})).join('')+
        muted('Read only · '+record.profile.name)+
        (t?.log?nav('All records','me')+t.log.map(([a,b])=>(a?muted(record.profile.name+' › '+a):'')+line(b)).join(''):
        paginate(Object.entries(record.threads).filter(([,item])=>item.log),([id,item])=>button(item.local?.name||list.find(p=>p.id===id)?.name||id,()=>archiveId=id))||line('No conversations.'))
    }
    const profileButton=button(s.commander?'Edit Commander':'Create Commander',editProfile)
    const admirers=nearby.filter(p=>!thread(p)&&hash(p.id+s.bio)%3===0)
    if(view==='likes') return head+title('Likes you')+(paginate(admirers,p=>card(p)+button('Match back',()=>{send(p.id,'first');view='inbox';offset=0})+button('Pass',()=>send(p.id,'pass')))||line('No new likes. Try changing your bio.'))
    if(view==='home') return head+title('Galactic Dating Sim')+(s.commander?nav('Commander · '+s.commander.name,'me'):profileButton)+wallet()+line(where)+muted('Shared campaign inbox / '+list.filter(p=>!p.away).length+' profiles')+
      apps.map((a,i)=>banner(i)+'<p>'+button(a,()=>{app=i;view='deck';pos=0})+'</p>'+line([
        'Swipe right before you get deployed left.',
        'They message first. You panic second.',
        'Reply to a prompt. Make it weird.'
      ][i])).join('')+'<hr>'+nav('Likes you ('+admirers.length+')','likes')+nav('Passed profiles ('+passed.length+')','passed')+button('Classic dates',()=>api.ui.open(api.id+':feed'))
    if(view==='me') return head+(s.commander?commander.summary(s.commander,funds,e,worn?.look):title('Commander'))+profileButton+
      (s.archive?.length?button('Archive',()=>{archiveIndex=0;archiveId='';view='archive';offset=0}):'')+
      wallet()+(!s.commander?line(bios[s.bio])+bios.map((b,i)=>button(b,()=>send('me','bio'+i))).join(''):'')+title('Relationships')+
      (matches.filter(p=>thread(p).committed).map(p=>button(p.name,()=>open(p))).join('')||muted('No official partners yet.'))
    if(view==='passed') return head+title('Second chances')+(paginate(passed,p=>line(p.name)+button('Restore',()=>send(p.id,'undo')))||line('Nobody here.'))
    if(view==='inbox') return head+title('Messages')+(paginate(matches,p=>{
      const t=thread(p)
      return thumb(p)+button((t.unread?'● ':'')+p.name,()=>open(p))+muted((t.closed?'Declined':t.committed?'Official':stages[t.stage-1])+' / '+t.log.at(-1)[1])
    })||line('Like someone to start a chat.'))
    if(view==='deck'){
      const deck=list.filter(p=>!thread(p)&&!social.partner(s,p.id)&&group===p.group&&commander.accepts(s.commander,p)).sort((a,b)=>Number(!!b.choir)-Number(!!a.choir))
      pos=deck.length?pos%deck.length:0
      const p=deck[pos]
      const top=head+banner(app)+muted(where)+['Nearby','Crew','Envoys','Wildcards'].map((x,i)=>button((group===i?'✓ ':'')+x,()=>{group=i;pos=0})).join('')
      if(!p) return top+line(!group&&!place?'Browse crew, envoys or wildcards in transit.':'Caught up here.')+nav('Revisit passes','passed')
      const like=(label,a)=>button(label,()=>{send(p.id,a);open(p)})
      const pass=button('✕ Pass',()=>{lastPass=p.id;send(p.id,'pass')})
      const body=app===0?
        photo(p)+about(p)+pass+like('★ Super Like','super')+like('♥ Like','like')+prompt(p):
        app===1?photo(p)+title(p.name)+muted(p.role)+line('Looking for · '+intents[p.goal])+line('My interests · '+interests[p.fav])+prompt(p)+
          muted('Opening move · '+(s.commander?.bio||bios[s.bio]))+pass+like('Let them open','first'):
        about(p)+photo(p)+like('♥ Like photo','photo')+prompt(p)+like(p.prompt[2],'comment')+pass
      return top+muted((pos+1)+' / '+deck.length)+body+network(p)+
        '<hr>'+button('Browse next',()=>pos++)+button('Previous',()=>pos=(pos+deck.length-1)%deck.length)+(app===0 && s.threads[lastPass]?.pass?button('↶ Rewind',()=>{send(lastPass,'undo');lastPass=null;pos=Math.max(0,pos)}):'')
    }
    const p=list.find(x=>x.id===selected),t=p&&thread(p)
    if(!t?.log) return head+line('No active chat.')+nav('Back to matches','inbox')
    if(view==='gifts'&&!t.closed&&!t.confrontation){
      const gifts=shop.goods.filter(g=>!g.look&&shop.count(s,g))
      return head+title('For '+p.name)+muted('Send one item from your bag.')+
        (gifts.map(g=>'<p>'+g.icon+' '+button('Send '+g.name,()=>{send(p.id,'give:'+g.id+':'+serial);view='chat';offset=0})+' × '+shop.count(s,g)+'</p>').join('')||line('Your gift bag is empty.'))+
        button('Shop for gifts',()=>{section=0;product=null;returnChat=true;view='shop'})+nav('Back to chat','chat')
    }
    if(view==='confirm') return head+line('Clear your entire chat with '+p.name+' and return them to discovery?')+
      button('Unmatch',()=>{send(p.id,'remove');view='inbox'})+nav('Cancel','chat')
    if(view==='profile') return head+card(p)+nav('Chat','chat')+nav('Unmatch','confirm')
    if(view==='book' && !t.confrontation && t.plan && booking?.id===p.id){
      const {i}=booking, cost=prices[i]
      if(!t.dates && cost>p.limit) return head+title(dates[i][0])+line(p.name+' › That feels like too much for a first date. Could we cap it at '+(p.limit)+' credits?')+nav('Pick another spot','chat')
      return head+title(dates[i][0])+line('With '+p.name)+wallet()+line('Total for two · '+cost+' cr')+
        (Number.isFinite(balance)&&balance>=cost?
          line('After payment · '+Math.floor(balance-cost)+' cr')+button('Pay '+cost+' cr',()=>{view='chat';booking=null;send(p.id,'go'+i)}):
          line('Insufficient Commander funds. The observation deck is free.'))+nav('Cancel','chat')
    }
    return head+banner(t.source??0)+thumb(p)+title(p.name)+(p.home?muted((p.away?'Long distance · ':'Nearby · ')+p.location):'')+muted((t.closed?'Declined':t.committed?'Official':stages[t.stage-1])+' / '+t.dates+(t.dates===1?' date':' dates'))+
      (!t.closed&&!t.committed?muted(t.used.includes('commit')?'Prefers casual dates only':t.waitUntil>t.dates?'Wants to take it slowly':intents[p.goal]):'')+
      (t.scene!=null&&s.commander&&shop.item(t.dateLook)?.look?outfitPreview(shop.item(t.dateLook)):'')+
      (t.plan&&s.commander?line('Date outfit · '+(worn?.name||'Original'))+button('Wardrobe',()=>{section=2;product=null;returnChat=true;view='shop'}):'')+
      (p.choir?button(t.quiet?'Resume transmissions':'Mute transmissions',()=>send(p.id,'quiet')):'')+
      (t.confrontation?title('Caught · '+t.confrontation.trail)+line(t.confrontation.source+' told '+p.name+' about the date.'):'')+
      nav('Profile','profile')+(!t.closed&&!t.confrontation?nav('Send a gift ('+giftCount+')','gifts'):'')+(t.log.length>offset+3?button('Older',()=>offset+=3):'')+(offset?button('Newer',()=>offset-=3):'')+
      t.log.slice(-offset-3,offset?-offset:undefined).map(([a,b])=>(a?muted('You › '+a):'')+line(p.name+' › '+b)).join('')+
      '<hr>'+(t.plan&&p.away?line('Return to '+p.location+' for a date, or choose another night.'):t.plan?wallet()+(!t.dates?muted('First date comfort zone · up to '+p.limit+' cr'):''):'')+(t.closed?line('Conversation ended.'):offset?button('Latest',()=>offset=0):choices(t,p).map(([label,,a])=>button(label,()=>{
        if(a.startsWith('go') && prices[Number(a[2])]){
          booking={id:p.id,i:Number(a[2])};view='book';return
        }
        send(p.id,a)
        if(a==='end') view='inbox'
      })).join(''))
  }
  // The bundled Standing Orders example uses this hook for custom ship UI.
  // Only redraw our own tab. Never insert unescaped campaign strings.
  let mounted=null, lastRefresh=0
  const content=()=>'<style>.local-dropme button{max-width:100%;white-space:normal;overflow-wrap:anywhere;margin-bottom:3px}</style>'+render({campaign,esc:escapeHtml})
  function refresh(){
    if(!mounted?.isConnected){mounted=null;return}
    const html=content()
    if(mounted.lastComLink!==html){
      mounted.innerHTML=html
      mounted.lastComLink=html
    }
  }
  function bind(view,el){
    const root=el?.querySelector?.('.local-dropme')
    if(!root)return
    mounted=root
    if(root.comLinkBound)return
    root.comLinkBound=true
    root.addEventListener('input',event=>{
      const k=event.target?.dataset?.cmd
      if(draft&&['name','age','bio'].includes(k))draft[k]=k==='age'?Number(event.target.value):event.target.value
    })
    root.addEventListener('keydown',event=>{if(event.target?.dataset?.cmd)event.stopPropagation()})
    root.addEventListener('click',event=>{
      const b=event.target.closest?.('button[data-do]')
      if(!b || !root.contains(b) || root!==mounted)return
      const name=b.dataset.do
      if(!/^cl[0-9]+$/.test(name))return
      event.preventDefault()
      actions[Number(name.slice(2))]?.()
      refresh()
    })
  }
  let scan=0,teamSignature=''
  api.on?.('extracted',g=>{
    const state=g?.campaign?.[key]
    if(state)delete state.deployment
    teamSignature=''
  })
  api.registerSystem({
    name:'comlink',campaignInit:adopt,campaignLoaded:adopt,
    siteLoaded(){teamSignature='';scan=0},
    update(g,dt){
      const c=g?.campaign,s=c?.[key]
      if(!s||!g.site?.id||!g.squad?.length)return
      scan+=dt
      if(scan<1)return
      scan=0
      const ids=new Set(g.squad.filter(u=>u.alive&&!u.dead&&!u.away&&!u.inbound&&!u.extracted&&!u.boarded&&g.units?.includes(u)).map(u=>'c'+u.id))
      const site=JSON.stringify([g.planet?.id,g.site.id])
      const next=site+JSON.stringify([...ids].sort())
      if(teamSignature===next)return
      teamSignature=next
      const all=contacts(api)
      social.roster(s,all)
      const team=all.filter(p=>p.group===1&&ids.has(p.id))
      social.deployed(s,team,site,c.seed)
    },
    campaignUpdate(c,dt){
      if(!mounted || c!==campaign || view==='create')return
      lastRefresh+=dt
      if(lastRefresh>=2){lastRefresh=0;refresh()}
    },
    shipTabs(game,view){
      const c=view?.campaign||game?.campaign
      if(!c?.ship)return []
      adopt(c)
      return [{key:api.id+':comlink',label:'Com Link',group:'command',icon:'log',order:6,
        html:()=>'<div class="local-dropme" style="box-sizing:border-box;width:100%;min-width:0;padding:0 6px;overflow-wrap:anywhere">'+content()+'</div>',bind}]
    }
  })
}



