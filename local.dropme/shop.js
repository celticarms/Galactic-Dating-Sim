// Prices and inventory changes are resolved here on the campaign host.
export const goods=[
  {id:'rose',name:'Single red rose',price:5,icon:'🌹',reply:'I put it in a spare oxygen gauge. It’s the nicest thing on my desk.'},
  {id:'lilies',name:'Moon lilies',price:14,icon:'💐',reply:'They glow when the lights go out! I’m leaving them by my bunk.'},
  {id:'orchid',name:'Glasshouse orchid',price:24,icon:'🌸',reply:'I named it after you. Please send watering instructions.'},
  {id:'cocoa',name:'Comet truffles',price:9,icon:'🍫',fav:0,reply:'I was going to save one for you. I have some bad news.'},
  {id:'stars',name:'Pocket planetarium',price:18,icon:'🌌',fav:1,reply:'There’s a whole galaxy on my ceiling. I found our system!'},
  {id:'tape',name:'Mixtape',price:12,icon:'🎧',fav:2,reply:'Track three is on repeat. My bunkmates have filed a complaint.'},
  {id:'camera',name:'Instant camera',price:28,icon:'📷',fav:3,reply:'First photo is my thumb. Second one is a smile for you.'},
  {id:'bomber',name:'Solar bomber',price:32,look:12,reply:'That orange jacket makes you easy to find in a crowd.'},
  {id:'velvet',name:'Velvet eclipse',price:48,look:13,reply:'That velvet collar is absolutely unfair.'},
  {id:'ocean',name:'Lagoon silk',price:40,look:14,reply:'I love the waves on your shirt. You look ready for shore leave.'},
  {id:'gala',name:'Starlight gala',price:75,look:15,reply:'You dressed up for me? I’m going to remember this.'}
]
export const item=id=>goods.find(g=>g.id===id)
export const count=(s,g)=>s.bag?.[g.id]||0
export function order(s,action){
  const [verb,id,serial]=action.split(':')
  if(serial!==String(s.purchaseId||0))return
  const g=item(id)
  if(verb==='wear'){
    if(id==='default')delete s.wearing
    else if(g?.look&&s.commander&&count(s,g))s.wearing=id
    return
  }
  if(!g||verb!=='buy'||!Number.isSafeInteger(s.wallet?.balance)||s.wallet.balance<g.price)return
  if(g.look&&(!s.commander||count(s,g)))return
  s.wallet.balance-=g.price
  s.bag??={}
  s.bag[id]=count(s,g)+1
  s.purchaseId=(s.purchaseId||0)+1
}
export function give(s,t,p,action){
  const [,id,serial]=action.split(':')
  const g=item(id)
  if(!g||g.look||!count(s,g)||t.closed||!t.log||serial!==String(s.purchaseId||0))return
  s.bag[id]--
  s.purchaseId++
  t.gifts??=[]
  const favorite=g.fav===p.fav
  const first=!t.gifts.includes(id)
  if(first)t.gifts.push(id)
  if(first&&favorite)t.bond=(t.bond??t.dates*2)+1
  const reply=first?g.reply:'Another one? You really do remember what I like.'
  t.log.push(['Sent '+g.name,(first&&favorite?'This is so me! ':'')+reply])
  t.log=t.log.slice(-32)
  t.unread=false
}
