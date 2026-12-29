/** Pure vector portraits. Independent streams keep features stable across UI sizes.
 * All markup uses only numeric parameters and palette constants.
 */
function drawIndex(key, limit){
  let a=0x811c9dc5,b=0x9e3779b9
  for(const c of key){
    a=Math.imul(a^c.charCodeAt(0),16777619)
    b=Math.imul(b+c.charCodeAt(0),0x85ebca6b)
    b=b<<13|b>>>19
  }
  a^=b
  a=Math.imul(a^(a>>>16),0x7feb352d)
  a=Math.imul(a^(a>>>15),0x846ca68b)
  return ((a^(a>>>16))>>>0)%limit
}
const cuts={
  f:[2,3,4,5,6,9,12,13,14,15,16,17],
  m:[0,1,7,8,10,11,18,19,20,21,22,23]
}
export function features(id,sex){
  if(sex!=='m'&&sex!=='f') sex=drawIndex('profile/'+id,2)?'f':'m'
  const female=sex==='f'
  const n=(key,max)=>drawIndex(key+'/'+id,max)
  return {
    skin:n('tone',tones.length),sex,hair:cuts[sex][n('cut',12)],dye:n('dye',12),iris:n('eye',8),
    width:(female?40:44)+n('width',8),jaw:(female?11:23)+n('jaw',10),chin:(female?119:125)+n('chin',7),
    space:17+n('space',7),lid:(female?6:4)+n('lid',3),brow:n('brow',9)-4,
    nose:90+n('nose',10),smile:n('smile',9),lip:10+n('lip',8),
    fringe:n('fringe',14),glasses:n('frames',6),beard:female?null:n('beard',8),
    jewelry:n('jewelry',4),freckles:n('spots',5),cloth:n('coat',8),sky:n('sky',8),
    outfit:n('wardrobe',12),scene:n('location',12),detail:n('setting',31),
    pose:n('selfie',10),expression:n('mood',8),side:n('angle',2)?1:-1,gaze:n('glance',5)
  }
}
// Six depth ranges with rose, neutral, golden and olive undertones.
const tones=[
  'ffe1df','ffebdc','ffedcc','f5e4cc',
  'efb9af','f6ceb6','ffdaaa','e5c9a4',
  'd69888','d8ac8a','dcb575','c2aa78',
  'bd7c6b','bb8866','c88f54','ab855b',
  '884e49','89583f','9d623c','795437',
  '4f2b34','492e2b','613923','493326'
]
const dyes='211c32 41273a 633939 a44931 d3995d f5d880 303348 c3c6d6 7a3864 255564 502e23 282027'.split(' ')
const eyes='593529 824731 287071 425b93 869048 654992 aa672f 283447'.split(' ')
const colors='f78c76 8ce2d0 fbd268 a7baf7 d7a8fa ff95b0 85dcff ffad68'.split(' ')
const dark='60344f 155957 674052 293563 4b336f 713858 225479 753f38'.split(' ')
export function portraitArt(f,mini=false){
  const female=f.sex==='f'
  const {width:w,chin:c,jaw:j,space:s,lid:h,brow:b,nose:n,lip:l,smile:m}=f
  const skin=tones[f.skin],hair=dyes[f.dye],ink='17172c',white='fff5e8',accent=colors[f.sky]
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(mini?'36 0 168 168':'0 0 240 176')+'" style="'+
    (mini?'width:52px;height:52px;border-radius:50%;vertical-align:middle':'width:100%;display:block;border-radius:12px')+'" aria-hidden="true">'
  const path=(color,d,extra='')=>{svg+='<path fill="#'+color+'" d="'+d+'" '+extra+'/>'}
  const line=(color,d,r=2)=>{svg+='<path fill="none" stroke="#'+color+'" stroke-width="'+r+'" stroke-linecap="round" d="'+d+'"/>'}
  const oval=(color,x,y,rx,ry=rx,extra='')=>{svg+='<ellipse fill="#'+color+'" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" '+extra+'/>'}
  const shade='opacity=".22"'
  const box=(color,x,y,w,h)=>path(color,'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z')
  const stars=()=>{for(let k=1;k<=38;k++) oval(white,(k*73+f.detail)%240,(k*47)%145,k%4===0?1.45:.65)}
  const lights=(color,y)=>{for(let x=0;x<240;x+=17) oval(color,x,y+5*Math.sin(x/19),2)}
  const ridge='M0 102L39 35 71 77 140 95 198 42 240 85V176H0Z'
  const horizon='M0 129Q61 75 135 111T240 93V176H0Z'
  const dx=f.detail/3
  box(dark[f.sky],0,0,240,176)
  switch(f.scene){
    case 0: // Orbit
      box('151934',0,0,240,176);stars()
      oval(accent,203,42+dx,26)
      path('171634','M197 17Q217 52 185 65Q222 75 231 43Q232 21 197 17Z',shade)
      line(white,'M159 61L239 32',2)
      oval('569bc4',58,251,150,145);oval('225076',58,256,150,145)
      break
    case 1: // Neon district
      box('47215d',0,0,240,176)
      for(let i=0;i<11;i++){
        const y=(i*47+f.detail)%83
        box(i%2?ink:'332559',i*23,y,22,176)
        for(let k=y+6;k<157;k+=11)box((i+k)%2?'ff61b7':'6dedfc',i*23+3,k,10,2)
      }
      box('fb51a5',13,39,16,61);line(white,'M21 46V92',3)
      box('57e9f9',199,78,41,8)
      break
    case 2: // Alpine trail
      box('90cce1',0,0,240,176);oval('fff3c5',202,29,18)
      path('5072a0',ridge);path('f4f7ef','M16 75L39 35 64 68 40 56 34 69 32 60ZM176 62L198 42 228 73 202 60 198 67 194 56Z')
      path('315876',horizon)
      for(let x=0;x<256;x+=16)path('173d50','M'+x+' '+(68+(x+f.detail)%37)+'l-22 81h44Z')
      break
    case 3: // Greenhouse
      box('b2e0ca',0,0,240,176)
      for(let x=10;x<240;x+=42)box('639590',x,0,4,176)
      box('639590',0,37,240,4)
      for(let i=0;i<33;i++){
        const x=(i*43+f.detail)%240,y=55+i*3.6
        oval(['368765','216251','72a552'][i%3],x,y,10,30,'transform="rotate('+(i%2?37:-44)+' '+x+' '+y+')"')
      }
      for(let x=17;x<240;x+=42)oval('ffd386',x,98+(x%29),5)
      break
    case 4: // Dunes
      box('ffac77',0,0,240,176);oval('fff1b4',39,48+dx,29)
      path('da6951','M0 93L38 76 92 99 195 52 240 75V176H0Z')
      path('af4251',horizon);path('692e45','M0 132Q77 84 155 139L240 91V176H0Z')
      break
    case 5: // Coffee shop
      box('703f42',0,0,240,176)
      for(const x of [31,206]){
        box(ink,x,0,2,40);oval('fff0ae',x,44,10)
        path('daa05a','M'+x+' 24l-20 18h40Z')
      }
      for(let y=87;y<165;y+=37){
        for(let x=4;x<240;x+=16)box((x+y)%3?white:'86bfc7',x,y-14,11,14)
        box('412332',0,y,240,6)
      }
      break
    case 6: // Lunar beach
      box('78d1e2',0,0,240,176);oval('fff7da',204,33,19)
      for(const x of [24,185])oval(white,x,56+dx,32,4)
      box('238ea3',0,88,240,88)
      for(let i=0;i<28;i++)box('a1f2e7',(i*37)%240,90+i*2,18,2)
      path('f7ce95','M0 120Q110 158 240 112V176H0Z')
      break
    case 7: // Night market
      box('252043',0,0,240,176);stars()
      for(let y=28;y<122;y+=51){
        line('b07166','M0 '+y+'q120 54 240 0',1)
        for(let x=8;x<240;x+=27){
          const v=y+108*x*(240-x)/57600
          oval(x%2?'ff8658':'ffca71',x,v+9,8,11)
          box('fff1a5',x-4,v+7,8,3)
        }
      }
      lights('fac466',139);break
    case 8: // Reading room
      box('372a41',0,0,240,176)
      for(let y=44;y<181;y+=45){
        for(let x=0;x<240;x+=10){
          const h=20+(x*3+y+f.detail)%20
          box(dark[(x+y)%7],x,y-h,9,h);box(colors[(x+y)%7],x,y-h+3,8,2)
        }
        box('b77951',0,y,240,5)
      }
      break
    case 9: // Spaceport
      box('3f5469',0,0,240,176)
      for(const x of [0,181]){
        box('162439',x,0,59,176)
        for(let y=7;y<165;y+=31)box('40546d',x,y,59,26)
        box('99e7ff',x+23,13,6,104)
        box('eda847',x,130,59,8)
      }
      break
    case 10: // Aurora
      box('19214b',0,0,240,176)
      path('145377','M0 8Q60 112 134 38T240 0V92H0Z')
      path('28aea5','M0 18Q52 109 132 46T240 11V42Q176 21 132 70T0 47Z')
      line('8ffbbd','M0 44Q60 119 135 65T240 38',3)
      stars();path('293358',horizon);break
    case 11: // Music venue
      box('392549',0,0,240,176)
      path('923d86','M8 0L34 0 99 176H44ZM209 0H234L207 176H126Z')
      for(const x of [30,210])for(const y of [40,112]){
        oval(ink,x,y,27);oval(accent,x,y,21);oval('34264a',x,y,18);oval(ink,x,y,9)
      }
      lights('ffa556',154)
  }
  // Shoulder roll, head tilt, side turn, framing, camera distance.
  const [roll,tilt,yaw,offset,zoom]=[
    [8,-12,7,-14,1.01],[-9,9,-8,-13,1.03],[4,4,10,-11,1.06],
    [-6,-8,6,-17,1.02],[9,13,-9,2,1.1],[-8,3,12,-8,1.04],
    [5,-6,-6,9,1.14],[-7,-11,5,-4,1.06],[6,8,9,-6,1.02],[3,-3,-12,11,1.08]
  ][f.pose]
  const sign=f.side,turn=yaw*sign,mood=f.expression
  const head='<g transform="rotate('+tilt*sign+' 0 113)">'
  const center=mini?120-tilt*sign*.65:120+offset*sign
  svg+='<g transform="translate('+center+' 5) scale('+(mini?1:zoom)+')">'+head
  if([2,5,9].includes(f.hair)) path(hair,'M-53 54Q-57 94 -65 144H65Q57 94 53 54Z')
  if(f.hair===3||f.hair===4) for(const side of [-1,1]) oval(hair,side*45,35,23,24)
  if(f.hair===6) oval(hair,7,24,29,23)
  if(f.hair===7) oval(hair,0,66,64,61)
  // Rear silhouettes: bob, high pony, curls, braids, waves, mullet.
  if(f.hair===12) path(hair,'M-49 50Q-59 69 -55 111Q0 125 55 111Q59 69 49 50Z')
  if(f.hair===13) path(hair,'M2 22C71 -29 91 61 69 87Q58 110 77 130Q32 124 46 65Z')
  if(f.hair===14) for(let i=0;i<18;i++) oval(hair,54*Math.cos(i*.349),75+53*Math.sin(i*.349),18,22)
  if(f.hair===15) for(const side of [-1,1]) oval(hair,side*48,72,13,36)
  if(f.hair===16) path(hair,'M-48 38C-73 69 -44 93 -77 130Q-54 156 0 136Q54 156 77 130C44 93 73 69 48 38Z')
  if(f.hair===22) path(hair,'M-49 60L-60 132 0 111 60 132 49 60Z')
  svg+='</g><g transform="rotate('+roll*sign+' 0 128)">'
  const fabric=dark[f.cloth],trim=colors[f.cloth]
  const torso='M-89 178Q-85 144 -57 139L-19 124H19L57 139Q85 144 89 178Z'
  path(fabric,'M-87 169H87L95 214H-95Z')
  path(fabric,torso)
  path(skin,'M-19 96H19V129L31 135Q0 169 -31 135L-19 129Z')
  path(ink,'M-19 96H19V123L-19 140Z',shade)
  switch(f.outfit){
    case 0: // Hoodie
      path(trim,'M-33 176Q-86 112 -26 124L0 154 26 124Q86 112 33 176Z')
      path(fabric,'M-35 129L0 158 35 129 0 173Z')
      for(const x of [-16,16])line(white,'M'+x+' 154v20',2)
      break
    case 1: // Evening jacket
      path(white,'M-21 130L0 149 21 130 14 176H-14Z')
      path(ink,'M-21 125L-50 143 -36 145 -45 152 -9 176ZM21 125L50 143 36 145 45 152 9 176Z')
      path(trim,'M-13 140L13 154V140L-13 154Z');oval(fabric,0,147,4);break
    case 2: // Breton stripes
      path(white,'M-72 149H72L78 155H-78ZM-82 161H82L85 167H-85ZM-88 173H88L89 177H-89Z')
      line(trim,'M-31 137Q0 169 31 137',5);break
    case 3: // Ribbed roll neck
      box(trim,-25,124,50,27)
      path(trim,'M-25 146Q0 162 25 146Z')
      for(let x=-21;x<24;x+=6)line(fabric,'M'+x+' 129v17',1)
      line(trim,'M-50 144L-62 176M50 144L62 176',2);break
    case 4: // Denim overalls
      path(trim,torso);path(skin,'M-19 123H19V130L23 131Q0 165 -23 131L-19 130Z')
      path('274a69','M-47 135H-31L-25 154H25L31 135H47L41 176H-41Z')
      for(const x of [-34,34])oval('ffcc68',x,157,4)
      line('81a4bc','M-19 176V164H19V176',2);break
    case 5: // Scarf
      path(trim,'M-38 127Q-4 145 38 127L44 151 -30 178 -23 155 -46 145Z')
      line(fabric,'M-34 139Q0 159 32 139',3)
      line(white,'M-23 164L36 145',2);break
    case 6: // Floral print
      for(const [x,y] of [[-51,151],[42,148],[-20,166],[65,169],[13,161],[-69,170]]){
        for(let k=0;k<5;k++)oval(trim,x+5*Math.cos(k*1.257),y+5*Math.sin(k*1.257),3.5)
        oval('ffe189',x,y,3)
      }
      line(white,'M-28 136Q0 168 28 136',2);break
    case 7: // Moto jacket
      path(ink,torso);path(trim,'M-24 126L6 161 24 126 56 140 24 153 31 160 6 176 -52 142Z')
      path(fabric,'M-50 142L-26 126 12 176H-6Z')
      line(white,'M26 148L-5 176',2);oval(white,-30,143,3);break
    case 8: // Knit cardigan
      path(white,'M-27 135Q0 165 27 135L6 176H-6Z')
      line(trim,'M-28 132L-6 176M28 132L6 176',8)
      for(const x of [-48,48])line(trim,'M'+x+' 148l-6 10 6 9 6 -9Z',3)
      break
    case 9: // Draped top and necklace
      path(skin,'M-46 136L-19 125H19L46 136Q0 185 -46 136Z')
      line(trim,'M-55 138Q0 192 55 138',5)
      line('ffd48a','M-23 130Q0 163 23 130',1.7);oval('ffc05e',0,149,4,6);break
    case 10: // Varsity jacket
      for(const side of [-1,1]){
        svg+='<g transform="scale('+side+' 1)">'
        path(white,'M55 139Q84 141 90 176H57Z')
        line(trim,'M58 151L79 157M60 159L84 166',3)
        svg+='</g>'
      }
      line(trim,'M-29 134Q0 165 29 134',6);line(white,'M0 150V176',2)
      oval(trim,34,160,9);oval(fabric,34,160,5);break
    case 12: // Solar bomber
      path('cd4923',torso)
      path('f88233','M-83 159L-48 141 -40 176H-90ZM83 159L48 141 40 176H90Z')
      path(ink,'M-21 125Q0 151 21 125L34 131 6 157H-6L-34 131Z')
      line(white,'M0 150V176M-52 147L-71 154M52 147L71 154',3)
      oval('ffd15d',32,153,10);line(ink,'M27 158L37 148',3);break
    case 13: // Velvet eclipse
      path('5b173a',torso)
      path('b73560','M-46 132L-29 110 0 167 29 110 46 132 0 177Z')
      path('290f30','M-25 121Q0 150 25 121L0 162Z')
      line('eaba82','M-36 128L0 171 36 128',2)
      path('f5c982','M-6 144L0 137 6 144 0 153Z');break
    case 14: // Lagoon silk
      path('087476',torso)
      for(const side of [-1,1]){
        svg+='<g transform="scale('+side+' 1)">'
        path('6ce0c2','M8 176Q22 145 44 152T78 150Q67 165 46 162T8 176')
        line('fbe5ad','M26 176Q37 164 55 168T82 161',2)
        path('9ff7d8','M0 164L21 125 45 138 33 149 18 142Z')
        svg+='</g>'
      }
      oval(white,0,168,2);break
    case 15: // Starlight gala
      path('1d2356',torso)
      path('394391','M-64 143L-31 123 0 158 31 123 64 143 0 176Z')
      line('ffd87e','M-53 137L0 166 53 137M-33 131Q0 165 33 131',2)
      for(const x of [-59,-34,0,34,59]){
        const y=x===0?155:160+(x%7)
        path('fff1a1','M'+x+' '+y+'l2 6 5 2 -5 2 -2 6 -2 -6 -5 -2 5 -2Z')
      }
      break
    case 11: // Open collar
      path(trim,'M-21 125L-45 137 -32 158 -13 145 0 164ZM21 125L45 137 32 158 13 145 0 164Z')
      oval(white,0,169,2);line(trim,'M30 163H54',3);break
  }
  svg+='</g>'+head
  for(const side of [-1,1]){
    svg+='<g transform="scale('+side+' 1)">'
    oval(skin,w,83,10,14)
    oval(ink,w+1,83,5,8,shade)
    if(f.jewelry===1||f.jewelry===2&&side===1) oval('ffe28e',w+2,97,3,6)
    svg+='</g>'
  }
  const face='M-'+w+' 64Q-'+w+' 20 0 20T'+w+' 64L'+(w-4)+' 96Q'+(w-7)+' 109 '+j+' '+(c-7)+'Q0 '+(c+8)+' -'+j+' '+(c-7)+'Q-'+(w-7)+' 109 -'+(w-4)+' 96Z'
  path(skin,face)
  path(ink,'M-'+w+' 63L-'+(w-4)+' 96Q-'+(w-7)+' 109 -'+j+' '+(c-7)+'L-32 94 -34 59Z',shade)
  if(!female && f.beard<2) path(hair,'M-'+(w-4)+' 92Q-22 115 0 105Q22 115 '+(w-4)+' 92L'+j+' '+(c-7)+'Q0 '+(c+9)+' -'+j+' '+(c-7)+'Z','opacity=".72"')
  // Move the features together, foreshortening the far eye.
  svg+='<g transform="translate('+turn+' 0) scale('+(1-Math.abs(turn)*.007)+' 1)">'
  for(const side of [-1,1]){
    const closed=mood===1 || mood===2&&side===sign || mood===6
    const glance=(f.gaze<2?0:f.gaze===2?-3:3)*side*sign
    const lift=mood===3&&side===sign?-6:mood===5?-4:closed?2:0
    svg+='<g transform="scale('+side+' 1) translate('+s+' 78) scale('+(1-side*turn*.012)+' 1)">'
    if(closed){
      line(ink,mood===6?'M-10 0Q0 8 11 -1':'M-10 2Q0 -8 11 2',3)
      if(female)line(ink,'M8 0L14 -3',2)
    }else{
    path(white,'M-11 0Q0 -'+(h*2)+' 12 -1Q0 '+(h*2)+' -11 0')
    oval(eyes[f.iris],glance,0,h-1,h)
    oval(ink,glance,0,2.7,h-1)
    oval(white,glance+side*2,-2,1.45)
    line(ink,'M-11 0Q0 -'+(h*2)+' 12 -1',2)
    if(female) line(ink,'M7 -4L15 -7 11 -2',1.7)
    }
    line(hair,'M-11 '+(-12+b+lift)+'Q0 '+(-17+lift)+' 11 '+(-12-b+lift),female?2.5:5)
    if([1,2,4,6].includes(mood))oval('f06069',5,12,10,4,'opacity=".32"')
    if(f.freckles<2) for(let i=0;i<6;i++) oval('692820',i*3-7,12+(i*5)%7,1,'1','opacity=".55"')
    if(f.glasses<2) oval(ink,0,0,17,f.glasses?12:16,'fill-opacity=".08" stroke="#202134" stroke-width="2.4"')
    svg+='</g>'
  }
  if(f.glasses<2) line(ink,'M-'+(s-17)+' 77H'+(s-17),2)
  path('762e32','M0 80L-5 '+(n-2)+' 4 '+n+'Z','opacity=".4"')
  if(!female && f.beard===2) path(hair,'M-18 106Q-9 94 0 100Q9 94 18 106L0 103Z')
  const lip=female?(f.skin>=16?'df8191':'b04861'):(f.skin>=16?'d48a85':'632f3e')
  const y=f.beard===2?108:104
  svg+='<g transform="translate('+(turn*.12)+' '+y+')">'
  switch(mood){
    case 1: // laugh
    case 4: // toothy grin
      svg+='<g transform="scale('+((l+3)/17)+' '+(mood===1 ? .88 : .57)+')">'
      path('492039','M-17 -2Q0 3 17 -2C11 20 -10 20 -17 -2')
      path(white,'M-16 -1Q0 3 16 -1L13 4Q0 8 -13 4Z')
      if(mood===1)path('ef8487','M-9 10Q0 5 9 10Q0 18 -9 10')
      svg+='</g>';break
    case 2: // wink
      line(lip,'M-12 0Q0 11 14 -3',3)
      line(lip,'M12 -4L16 -2',2);break
    case 3: // crooked smile
      line(lip,'M-10 2Q6 5 13 -3',3);break
    case 5: // surprised
      oval(lip,0,3,6,7);oval('361d30',0,3,4,5);break
    case 6: // blowing a kiss
      path('c74464','M-9 0Q-4 -6 0 -2Q5 -6 9 0Q3 10 -9 0')
      line('792438','M-4 0Q0 2 4 0',1.4);break
    default:
      line(lip,'M-'+l+' 0Q0 '+(mood===0?8:3+m*.5)+' '+l+' -1',female?3:2.3)
  }
  svg+='</g></g>'
  const r=f.fringe
  if(f.hair!==11){
    path(hair,'M-'+(w+3)+' 78Q-'+(w+16)+' 14 0 13Q'+(w+16)+' 14 '+(w+3)+' 78L'+(w-9)+' 51Q0 36 -'+(w-9)+' 51Z')
    const styles=[
      'M-44 41L-54 11 -19 22 12 4 42 29 41 52 20 41 -17 60Z',
      'M-42 37Q0 8 41 37L44 55H-42Z',
      'M-50 92Q-65 16 15 16Q6 49 -32 61Z',
      'M-44 39Q0 3 44 39L39 65 0 39 -39 63Z',
      'M-49 56L-35 28 15 21 49 61 4 46 -14 57 -7 42Z',
      'M-49 63Q-23 9 20 22Q8 60 -49 63M23 26L52 47 46 104Z',
      'M-39 45Q0 13 39 45L0 54Z',
      'M-44 54Q-14 21 44 54Z',
      'M-45 54Q-51 1 35 12L23 22 54 16 37 44Z',
      'M-47 63Q-38 6 34 24L48 72 18 45 -31 56 -41 111Z',
      'M-25 43L-11 1 9 12 20 0 24 48Z'
      ,null, // 11 is shaved
      'M-46 42Q0 4 46 42L45 55 15 55 10 44 9 55 -45 55Z',
      'M-45 57Q-46 5 23 16Q0 45 -45 57M21 22L45 54 48 32Z',
      'M-48 50Q0 12 48 50L38 40 3 51 -24 40Z',
      'M-45 67Q-45 8 0 19Q-10 45 -45 67M0 19Q45 8 45 67Q10 45 0 19',
      'M-51 92Q-66 6 27 17Q15 49 -31 52L-48 117ZM25 21Q50 32 48 68L27 46Z',
      'M-44 78Q-70 19 10 10L46 26 22 24 47 42 4 33 -34 61 -25 45Z',
      'M-45 47L-41 13Q0 5 41 13L45 47 28 39 -31 39Z',
      'M-44 46C-68 8 -32 0 12 11Q58 22 44 54L26 38Q-25 54 -44 29Z',
      'M-42 43Q0 4 42 43L27 43 -30 43Z',
      'M-46 51Q-17 5 33 17L51 40 20 30 -14 52 -7 41Z',
      'M-46 57L-55 19 -37 23 -24 5 -10 21 21 4 25 18 46 11 43 52 8 39 -13 54 -26 42Z',
      'M-48 54Q-36 8 33 17L50 38 28 32 0 47 -24 40Z'
    ]
    path(hair,styles[f.hair])
    if(f.hair===7||f.hair===4) for(let k=-3;k<=3;k++) oval(hair,k*14,36+((k+4)*r)%10,13)
    if(f.hair===14) for(let k=-3;k<=3;k++) oval(hair,k*15,31+(k*k*1.6),15)
    if(f.hair===15) for(const side of [-1,1]){
      for(let i=0;i<7;i++) oval(hair,side*(48+(i%2)*5),98+i*9,10-i*.65,9)
      oval(accent,side*48,150,7,3)
    }
    if(f.hair===16) for(const side of [-1,1]) line(hair,'M'+(side*44)+' 55q'+(side*14)+' 19 0 43t'+(side*4)+' 45',9)
    if(f.hair===20) for(let k=-3;k<=3;k++) for(let row=0;row<2;row++) oval(hair,k*13,21+row*14+k*k,10)
    if(f.hair===21) line(skin,'M18 17L29 40',2.5)
    if(f.hair===23) for(let i=0;i<7;i++) line(hair,'M'+(i*13-38)+' 26l'+(i-5)+' '+(23+(i*7)%17),8)
    line(white,'M-32 35Q-17 '+(14+r)+' 4 23',1.2)
  }
  svg+='</g>'
  // Foreground gestures are drawn in camera space, independent of head tilt.
  const heart=(x,y)=>path('ff5474','M'+x+' '+y+'c-16 -9 -10 -19 0 -12c10 -7 16 3 0 12')
  svg+='<g transform="scale('+sign+' 1)">'
  if(mood===6)heart(43,101)
  if(f.pose===0||f.pose===1){
    const peace=f.pose===0
    svg+='<g transform="translate(78 114) rotate('+(peace?14:-14)+')">'
    line(skin,'M0 8L-6 52',19)
    line(fabric,'M-5 38L-9 81',28)
    line(trim,'M-15 37L6 41',5)
    if(peace){
      line(skin,'M-7 -3L-15 -33M4 -2L11 -35',8)
    }else{
      line(skin,'M-11 1L-15 -21M-4 -3L-6 -29M3 -4L4 -32M10 0L15 -23',7)
    }
    oval(skin,0,2,14,18)
    if(peace){
      line(ink,'M-1 0L10 5M-3 6L9 11',1.4)
      line(skin,'M-12 7L1 0',8)
    }else line(skin,'M-9 8L-22 -5',8)
    svg+='</g>'
  }else if(f.pose===2){
    line(white,'M76 119Q98 116 93 129Q91 138 76 137',5)
    path(white,'M40 113H80L77 146Q61 153 44 146Z')
    oval('774432',60,113,20,4);oval('f6cb93',60,113,12,2)
    line(white,'M56 104q-6 -6 0 -12t0 -12',1.6)
    line(skin,'M78 157L77 133',16)
    line(skin,'M78 129L68 129M78 137L67 137',6)
    line(fabric,'M78 157L83 188',26)
  }else if(f.pose===3){
    // A tiny instant photo held at the corner.
    svg+='<g transform="translate(76 118) rotate(12)">'
    box(white,-21,-23,42,51);box('493b77',-17,-19,34,34)
    oval('f9ab82',7,-8,7);path('82c4bf','M-17 5L-5 -8 9 8 17 1V15H-17Z')
    line(skin,'M11 20L18 59',15);line(skin,'M13 22L4 13',7)
    line(fabric,'M16 40L21 70',24);svg+='</g>'
  }
  return svg+'</g></g></svg>'
}




