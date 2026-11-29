const sharedScores = (() => {
 const endpoint='https://family-arcade-scores.movingllama11.chatgpt.site/scores';
 function board(game, entries, options) {
  const details=document.createElement('details');
  details.style.cssText='margin:16px 0;padding:12px;border:1px solid currentColor;border-radius:12px;background:#22213c;color:#fff8e9';
  const summary=document.createElement('summary');
  summary.textContent='Shared leaderboard';
  const select=document.createElement('select');
  select.setAttribute('aria-label','Leaderboard category');
  for(const [value,label] of options)select.add(new Option(label,value));
  select.value=entries[0]?.mode??options[0][0];
  select.hidden=options.length===1;
  const list=document.createElement('ol'),status=document.createElement('p');
  status.setAttribute('role','status');
  const forms=document.createElement('div');
  details.append(summary,select,list,status,forms);
  let version=0;
  const route=mode=>endpoint+'?'+new URLSearchParams({game,mode});
  async function refresh() {
   const token=++version;list.replaceChildren();status.textContent='Loading scores…';
   try{
    const response=await fetch(route(select.value));
    if(!response.ok)throw Error();
    const rows=await response.json();
    if(token!==version)return;
    status.textContent=rows.length?'':'No scores posted yet.';
    for(const row of rows){
     const li=document.createElement('li'), seconds=(row.ms/1000).toFixed(1)+' s';
     li.textContent=row.name+' · '+(game==='cheese'?row.points+' attempts · '+seconds:row.points+(game==='psych'?'/10':'/8 · '+seconds));
     list.append(li);
    }
   }catch{if(token===version)status.textContent='Scores couldn’t load. Close and reopen the board to retry.';}
  }
  for(const entry of entries){
   const form=document.createElement('form'),label=document.createElement('label'),input=document.createElement('input');
   label.textContent='Public nickname ';
   input.maxLength=22;input.required=true;input.placeholder='Nickname';input.value=entry.name??'';
   input.style.cssText='max-width:100%;padding:8px;margin:6px 0';
   label.append(input);
   const button=document.createElement('button'),note=document.createElement('p');
   button.type='submit';button.textContent='Post score';note.textContent='Anyone with the game link can see posted nicknames and scores.';note.setAttribute('role','status');
   form.append(label,button,note);forms.append(form);
   const id=globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
   form.onsubmit=async event=>{
    event.preventDefault();
    if(!input.value.trim()||button.disabled)return;
    button.disabled=true;note.textContent='Posting…';
    try{
     const response=await fetch(route(entry.mode),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,name:input.value.trim(),points:entry.points,ms:entry.ms})});
     if(!response.ok)throw Error();
     note.textContent='Score posted!';select.value=entry.mode;await refresh();
    }catch{button.disabled=false;note.textContent='Couldn’t post your score. Try again.';}
   };
  }
  details.ontoggle=()=>{if(details.open)refresh();};select.onchange=refresh;
  return details;
 }
 function mount(host,game,options, entries=[]){
  host.replaceChildren(board(game,entries,options));
  if(entries.length)host.firstElementChild.open=true;
 }
 return {mount};
})();
