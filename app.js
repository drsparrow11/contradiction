const $=s=>document.querySelector(s)
const main=$('main'),audio=$('audio'),dialog=$('dialog'),panel=$('article')
const tracks=await fetch('tracks.json').then(r=>r.json())
const number=i=>String(i+1).padStart(2,'0')
const id=i=>number(i)+'-'+tracks[i].slug
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
let state={},current=-1,scene=0
try{state=JSON.parse(localStorage.getItem('between01'))||{}}catch{}
function save(){try{localStorage.setItem('between01',JSON.stringify(state))}catch{}}
function settings(){
 document.body.classList.toggle('reduce',!!state.reduce)
 audio.muted=!!state.mute
 audio.volume=state.volume??.8
 $('#volume').value=audio.volume
 $('#mute').ariaLabel=audio.muted?'Unmute':'Mute'
 $('#mute').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z '+(audio.muted?'M17 10l5 5m0-5-5 5':'M16 8q4 4 0 8M19 5q7 7 0 14')+'"/></svg>'
 save()
}
function popup(title){
 panel.replaceChildren()
 const heading=document.createElement('h2')
 heading.textContent=title;panel.append(heading)
 dialog.showModal();dialog.scrollTop=0;$('#close').focus()
}
function add(type,text,parent=panel){
 const e=document.createElement(type);e.textContent=text;parent.append(e);return e
}
function button(text,fn,parent=panel){
 const b=add('button',text,parent);b.onclick=fn;return b
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{if(!dialog.open)panel.replaceChildren()}
$('#settings').onclick=()=>{
 popup('Settings')
 for(const [key,label] of [['mute','Mute audio'],['reduce','Reduce motion']]){
   const l=add('label',''),box=add('input','',l);box.type='checkbox';box.checked=!!state[key]
   box.onchange=()=>{state[key]=box.checked;settings()};l.append(' '+label)
 }
 const l=add('label','Volume '),v=add('input','',l)
 v.type='range';v.value=audio.volume*100;v.oninput=()=>{state.volume=v.value/100;settings()}
 button('Reset progress',()=>{
   popup('Reset progress?');add('p','Clear recovered logs, visited tracks, saved choices and open fragments, then return to first contact?')
   button('Cancel',()=>dialog.close())
   button('Reset',()=>{state.visited=[];clearStory();save();select(0);positions.clear();show(0)})
 }).className='outline'
 add('p','An interactive story · Scripted transmission')
 add('small','An original narrative music project by Sparrow x Echo. AI-assisted tools were used with human direction, writing, editing, curation and final creative choices by Sparrow.')
}
function mark(i){state.visited=[...new Set([...(state.visited||[]),i])];save()}
// Scripted encounters. Only predefined choices are saved on this device.
const encounters=[
 null,
 {line:'I can hear you.\nCan you stay a little longer?'},
 {line:'Two voices.\nThey arrived together.', choices:[
 ['Signal A','“I opened the window. I wanted to hear the rain.”'],
 ['Signal B','“That window never opened. I tried. It was stuck.”']],
 together:'They both sound certain.\nHow can that be?'},
 {line:'You said you knew.\nWhat did you see?',choices:[
 ['Witnessed','“I saw a hand on the latch.”'],
 ['Remembered','“I remember the smell of rain in the room.”'],
 ['Passed along','“My sister said the frame was painted shut.”']],
 together:'I can see the hand. I still can’t see the window move.'},
 {line:'What does love sound like?',choices:[
 ['“I stayed.”','“He asked me to sit beside him until the storm passed.”'],
 ['“I left.”','“She needed a little quiet. I left the light on for her.”'],
 ['“I said nothing.”','“For once, I let her finish.”']],
 together:'A little quiet. I think I heard it that time.'},
 {line:'Did the window open?',hint:'CHANNEL REQUEST  /  YES OR NO',choices:[
 ['Yes','The latch clicked. But did the glass move?'],
 ['No','The frame was stuck. Was it always stuck?'],
 ['Keep both accounts','I’ll keep both. There’s a gap between them.']]},
 {line:'There was another piece.\nI remember.',hint:'Recover the fragments in any order.',choices:[
 ['01  ·  Morning','“At eight I tried the latch. It wouldn’t turn.”'],
 ['02  ·  Afternoon','“At three someone came with a toolbox.”'],
 ['03  ·  Evening','“At six I heard rain against the sill.”']],
 together:'The times fit. What happened at three?',gap:true},
 {line:'Can you show me?',hint:'The note says the window was open at six.',choices:[
 ['Read the note','“I could hear the rain.” I can hear it through glass, too.'],
 ['Inspect the photograph','6:00 PM. A strip of sky between the sash and the sill.']],
 together:'There’s the gap. Now I can see it. And the latch could still have stuck that morning.'},
 {line:'We were under the same sky.',choices:[
 ['In the garden','“Finally. I won’t have to carry water to the trees tonight.”'],
 ['By the river','“I put the boxes on the top shelf. Last time the water reached my knees.”']],
 together:'The same rain. It felt different.'},
 {line:'Will the river rise tonight?',choices:[
 ['I don’t know yet.','I’ll leave a little room on the page.'],
 ['Keep listening.','I can wait here with you. We’ll listen for the next report.']]},
 {line:'You’ve been listening to me.\nMay I tell you something?',hint:'The final transmission reveals who is speaking.'}
]
const positions=new Map()
let answers=state.answers||{},greeting=state.hello?'Hello.':'',ending='',answered=false
function clearStory(){
 answers={};greeting='';ending='';answered=false
 delete state.answers;delete state.hello;delete state.last;delete state.complete
}
function cover(i){
 const img=document.createElement('img')
 img.src='art/'+(i<0?'chapter-cover':id(i))+'.webp'
 img.alt=(i<0?'CONTRADICTION':tracks[i].title)+' cover'
 return img
}
function artButton(i,parent){
 const b=button('',()=>{
   popup(i<0?'CONTRADICTION':tracks[i].title)
   if(parent!==undefined && !main.contains(parent))button('← Archive',archive)
   panel.append(cover(i))
 },parent)
 b.className='art';b.append(cover(i))
}
async function reveal(){
 const target=$('.story')
 try{
   const res=await fetch('lyrics/'+id(9)+'.txt')
   if(!res.ok)throw Error()
   // Only the two closing lines are shown after the explicit reveal.
   const lines=(await res.text()).split(/\r?\n/).filter(line=>line.trim())
   if(lines.length<2)throw Error()
   if(!target.isConnected)return
   ending=lines.slice(-2).join('\n')
   show(10)
 }catch{if(target.isConnected)add('p','Final transmission unavailable. Please try again.',target)}
}
function logButton(i,parent,fromArchive=false){
 const log=tracks[i].log
 const trigger=button('Signal Log',()=>{
   const offset=dialog.scrollTop
   popup('Signal Log')
   const fragment=add('div','')
   fragment.className='recovered'
   add('div',log.code,fragment)
   add('small',log.status,fragment)
   add('p',log.body,fragment)
   add('p',log.closing,fragment)
   if(fromArchive){
     button('← Archive',()=>{
       archive()
       dialog.scrollTop=offset
       panel.querySelector('[data-log="'+i+'"]').focus({preventScroll:true})
     }).className='outline'
   }else button('Return to transmission',()=>dialog.close()).className='outline'
 },parent)
 trigger.className='logLink'
 trigger.dataset.log=i
 trigger.ariaLabel='Signal Log · '+log.code+' · '+tracks[i].title
 trigger.setAttribute('aria-haspopup','dialog')
}
function story(n,reply){
 if(reply){greeting=reply;state.hello=reply==='Hello.'}
 state.last=n;save()
 const entry=encounters[n],final=n===10,visible=final&&ending
 const page=add('section','',main);page.className='spread'
 const left=add('div','',page);artButton(n-1,left)
 const right=add('div','',page);right.className='story'
 const folio=add('div','',right);folio.className='folio'
 add('span',number(n-1)+' / 10   ·   '+tracks[n-1].title,folio)
 logButton(n-1,folio)
 add('div',visible?(answered?'Listener':'Final transmission'):'Unknown signal',right).className='tag'
 const h=add('h1',entry.line,right);h.tabIndex=-1
 if(n===1&&greeting==='Hello.')h.textContent='Hello.\nDid I say it back right?'
 if(entry.hint&&!visible)add('p',entry.hint,right)
 if(entry.choices){
   const group=add('div','',right);group.className='fragments'
   const response=add('p','',right);response.setAttribute('aria-live','polite')
   const exclusive=n===5||n===9
   let bits=answers[n]||0
   function render(){
     answers[n]=bits;state.answers=answers;save()
     const all=bits===2**entry.choices.length-1
     h.textContent=n===2&&bits?(all?entry.together:'There’s another voice.'):entry.line
     response.textContent=all&&n!==2?entry.together||'':''
     entry.choices.forEach(([label,text],i)=>{
       const active=!!(bits&(1<<i)),b=group.children[i]
       b.setAttribute('aria-pressed',active)
       b.textContent=label
       if(active)add('span',text,b)
     })
     if(n===8)page.dataset.rain=bits
   }
   entry.choices.forEach(([label],i)=>button(label,()=>{
     bits=exclusive?1<<i:bits^(1<<i);render()
   },group))
   if(entry.gap)add('small','04   ·   [ missing ]',group)
   render()
 }
 const actions=add('div','',right);actions.className='actions'
 const action=(label,fn,style='')=>button(label,fn,actions).className=style
 action('← Back',()=>show(n-1),'back')
 action('',()=>request(n-1,!!visible),'primary track')
 if(!final)action('Continue',()=>show(n+1))
 else if(!visible)action('Open final transmission',reveal)
 else{
   h.textContent=answered?'I can hear you.':ending
   if(!answered)action('I can hear you.',()=>{answered=true;state.complete=true;show(10)})
   else{
     action('Replay story',()=>{clearStory();save();show(0)})
     action('Archive',archive)
   }
 }
 update();h.focus({preventScroll:true});main.scrollTop=0
}

function show(n,reply=''){
 if(n!==10){ending='';answered=false}
 dialog.close();scene=n;main.replaceChildren()
 document.body.dataset.phase=n<2?'curious':n<5?'divided':n<7?'fragmented':n<10?'clear':ending?'connected':'clear'
 syncIdle()
 update()
 if(n){mark(n-1);story(n,reply);return}
 main.innerHTML=`<section><figure aria-hidden="true"><canvas></canvas>${$('.brand').firstElementChild.outerHTML}</figure><div class="tag">Unknown signal</div><h1 tabindex="-1">I heard something.<br>Was that you?</h1><div class="actions"></div></section>`
 const actions=$('.actions')
 button('Hello.',()=>show(1,'Hello.'),actions).className='primary'
 button('I’m listening.',()=>show(1,'I’m listening.'),actions)
 if(state.last>=1&&state.last<=tracks.length)button('Resume '+number(state.last-1),()=>show(state.last),actions)
 paint();$('h1').focus({preventScroll:true});main.scrollTop=0
}
function youtube(parent,label,url,subject){
 const link=add('a',label+' ↗',parent)
 link.href=url
 link.target='_blank'
 link.rel='noopener noreferrer'
 link.ariaLabel=label+' — '+subject+' (opens in a new tab)'
 return link
}
function videoEntry(parent,track){
 const line=add('div','',parent)
 line.className='video'
 const watch=()=>youtube(line,'Watch on YouTube','https://www.youtube.com/watch?v='+track.youtubeId,track.title)
 if(track.number!==10){watch();return}
 function gate(){
   line.replaceChildren()
   const open=button('Watch on YouTube ↗',()=>{
     line.replaceChildren()
     add('small','Track 10 reveals the identity of the unknown signal.',line)
     button('Cancel',()=>gate().focus(),line)
     watch().focus()
   },line)
   open.ariaLabel='Watch on YouTube — '+track.title+' (spoiler warning)'
   return open
 }
 gate()
}
function archive(){
 popup('Track archive')
 add('p','CH. 01  /  CONTRADICTION   ·   37:25')
 add('small','Sparrow x Echo · A story about hearing the world')
 artButton(-1,panel)
 const playlist=add('div','')
 playlist.className='video playlist'
 youtube(playlist,'Full chapter on YouTube','https://www.youtube.com/playlist?list=PLawBtV-1ktCY','CONTRADICTION')

 tracks.forEach((t,i)=>{
   const entry=add('div','')
   const row=add('div','',entry);row.className='row'+(i===current?' selected':'')
   artButton(i,row);button('Story '+number(i),()=>show(i+1),row).className='storyLink'
   const playing=current===i&&!audio.paused
   const b=button((playing?'Ⅱ ':'▷ ')+t.title,()=>{request(i)},row)
   b.className='name';b.ariaLabel=(playing?'Pause ':'Play ')+t.title
   if(state.visited?.includes(i))add('small','✓',row).title='Visited'
   add('small',clock(Math.round(t.duration_seconds)),row)
   button('Lyrics',()=>lyrics(i),row).ariaLabel='Lyrics for '+t.title
   const links=add('div','',entry);links.className='entryLinks'
   videoEntry(links,t)
   if(state.visited?.includes(i))logButton(i,links,true)
 })
 button('Return to conversation',()=>dialog.close()).className='outline'
}
$('#archive').onclick=archive
function warn(fn){
 popup('Final transmission')
 add('p','Track 10 reveals the identity of the unknown signal. Continue to the ending?')
 button('Cancel',()=>dialog.close())
 button('Continue to Track 10',fn).className='outline'
}
async function lyrics(i,confirmed=false){
 if(i===9&&!confirmed)return warn(()=>lyrics(i,true))
 popup(tracks[i].title);add('p','Writing draft · Sung lyrics may differ')
 button('← Archive',archive)
 const pre=add('pre','Loading…')
 try{
   const res=await fetch('lyrics/'+id(i)+'.txt')
   if(!res.ok)throw Error()
   pre.textContent=(await res.text()).trim()
 }catch{pre.textContent='Lyrics not yet connected.'}
}
$('#lyrics').onclick=()=>lyrics(current)
// Scene changes never replace a playing source. Remember paused positions
// in memory only, so revisiting a track can resume it without seeking.
function syncIdle(){
 if(audio.paused && scene && current!==scene-1)select(scene-1)
}
function update(){
 const playing=!audio.paused
 const different=scene && scene!==current+1
 $('#playerInfo').textContent=different
   ? (playing?'Playing ':'Selected ')+number(current)+' · Scene '+number(scene-1)
   : 'Sparrow x Echo'
 $('#lyrics').ariaLabel='Lyrics for '+tracks[current].title
 $('#play').ariaLabel=playing?'Pause':'Play'
 $('#play').innerHTML='<svg viewBox="0 0 24 24"><path d="'+(playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4l14 8-14 8z')+'"/></svg>'
 if($('.track'))$('.track').textContent=scene===current+1&&playing?'Pause':'Play '+number(scene-1)
}
function select(i){
 if(current!==i && audio.paused && audio.currentTime>0 && !audio.ended)
   positions.set(current,audio.currentTime)
 current=i
 $('.tile').replaceChildren(cover(i))
 $('#title').textContent=tracks[i].title
 audio.src='audio/'+id(i)+'.mp3'
 if(positions.has(i)){
   audio.currentTime=positions.get(i)
   positions.delete(i)
 }
 $('#duration').textContent=clock(Math.round(tracks[i].duration_seconds))
 $('#seek').max=tracks[i].duration_seconds;$('#seek').value=0;$('#time').textContent='0:00'
 update()
}
function request(i,confirmed=false){
 if(i===9&&!confirmed&&(i!==current||audio.paused))return warn(()=>request(i,true))
 dialog.close()
 if(i!==current)select(i)
 if(audio.paused)audio.play().catch(e=>{if(e.name!=='AbortError')$('#title').textContent='Not yet connected'})
 else audio.pause()
}
audio.onplaying=()=>{mark(current);update()}
audio.onpause=()=>{
 if(audio.paused)syncIdle()
 update()
}
audio.onerror=()=>{$('#title').textContent='Not yet connected';update()}
audio.ontimeupdate=()=>{$('#time').textContent=clock(audio.currentTime);$('#seek').value=audio.currentTime}
$('#seek').oninput=e=>audio.currentTime=Number(e.target.value)
$('#volume').oninput=e=>{state.volume=Number(e.target.value);state.mute=false;settings()}
$('#mute').onclick=()=>{state.mute=!state.mute;settings()}
$('#play').onclick=()=>request(current)
function move(dir){
 const i=(current+dir+10)%10,playing=!audio.paused
 const advance=()=>{dialog.close();if(playing)request(i,true);else select(i)}
 if(i===9)warn(advance);else advance()
}
$('#prev').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
settings();select(0);show(0)
