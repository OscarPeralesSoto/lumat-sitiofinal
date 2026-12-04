
(function(){
  var DATA=window.SEARCH_INDEX||[];
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  DATA.forEach(function(d){d._t=norm(d.t);d._s=norm(d.s);d._x=norm(d.x);});
  function terms(q){return norm(q).split(/\s+/).filter(Boolean);}
  function search(q){
    var T=terms(q),out=[];if(!T.length)return out;
    DATA.forEach(function(d,idx){
      var sc=0,ok=true;
      for(var i=0;i<T.length;i++){
        var t=T[i],s=0,p=d._t.indexOf(t);
        if(p>-1){s+=10;if(p===0||d._t.charAt(p-1)===' ')s+=5;}
        if(d._s.indexOf(t)>-1)s+=4;
        if(d._x.indexOf(t)>-1)s+=1;
        if(!s){ok=false;break;}
        sc+=s;
      }
      if(ok)out.push({d:d,sc:sc+(d.w||0),i:idx});
    });
    out.sort(function(a,b){return b.sc-a.sc||a.i-b.i;});
    return out;
  }
  function hl(text,T){
    var n=norm(text),m=[];
    T.forEach(function(t){var i=0;while((i=n.indexOf(t,i))>-1){m.push([i,i+t.length]);i+=t.length;}});
    m.sort(function(a,b){return a[0]-b[0];});
    var res='',pos=0;
    m.forEach(function(r){if(r[1]<=pos)return;var a=Math.max(r[0],pos);res+=esc(text.slice(pos,a))+'<mark>'+esc(text.slice(a,r[1]))+'</mark>';pos=r[1];});
    return res+esc(text.slice(pos));
  }
  function snippet(d,T){
    var s=d.s||'';
    if(T.some(function(t){return d._s.indexOf(t)>-1||d._t.indexOf(t)>-1;}))return hl(s,T);
    var x=d.x||'',p=-1;
    for(var i=0;i<T.length&&p<0;i++)p=d._x.indexOf(T[i]);
    if(p<0)return esc(s);
    var a=Math.max(0,p-60),b=Math.min(x.length,p+110);
    return (a>0?'…':'')+hl(x.slice(a,b),T)+(b<x.length?'…':'');
  }
  function item(r,T,id,role){
    var d=r.d;
    return '<a class="sr-item"'+(role?' role="option"':'')+' id="'+id+'" href="'+esc(d.u)+'"><span class="sr-k">'+esc(d.k)+'</span><span class="sr-t">'+hl(d.t,T)+'</span><span class="sr-s">'+snippet(d,T)+'</span></a>';
  }
  var form=document.querySelector('.sbox');
  if(form){
    var input=form.querySelector('input'),box=form.querySelector('.sres'),active=-1,els=[];
    function close(){box.hidden=true;input.setAttribute('aria-expanded','false');active=-1;input.removeAttribute('aria-activedescendant');}
    function mark(i){
      els.forEach(function(el,k){el.setAttribute('aria-selected',k===i);});active=i;
      if(i>=0){input.setAttribute('aria-activedescendant',els[i].id);els[i].scrollIntoView({block:'nearest'});}else input.removeAttribute('aria-activedescendant');
    }
    function render(){
      var q=input.value,T=terms(q);
      if(!T.length){close();return;}
      var res=search(q),top=res.slice(0,8),h='';
      if(!res.length)h='<div class="sr-none">Sin resultados para “'+esc(q.trim())+'”. Prueba con una palabra más corta.</div>';
      else{
        h=top.map(function(r,i){return item(r,T,'sri'+i,true);}).join('');
        h+='<a class="sr-more" href="buscar.html?q='+encodeURIComponent(q.trim())+'">Ver los '+res.length+' resultado'+(res.length===1?'':'s')+' →</a>';
      }
      box.innerHTML=h;box.hidden=false;input.setAttribute('aria-expanded','true');
      els=[].slice.call(box.querySelectorAll('.sr-item'));active=-1;
    }
    input.addEventListener('input',render);input.addEventListener('focus',render);
    input.addEventListener('keydown',function(e){
      if(box.hidden&&e.key!=='ArrowDown')return;
      if(e.key==='ArrowDown'){e.preventDefault();if(box.hidden)render();if(els.length)mark((active+1)%els.length);}
      else if(e.key==='ArrowUp'){e.preventDefault();if(els.length)mark(active<=0?els.length-1:active-1);}
      else if(e.key==='Enter'&&active>-1){e.preventDefault();location.href=els[active].href;}
      else if(e.key==='Escape'){close();}
    });
    document.addEventListener('keydown',function(e){
      if(e.key==='/'&&!/^(input|textarea|select)$/i.test(document.activeElement.tagName)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();input.focus();input.select();}
    });
    document.addEventListener('click',function(e){if(!form.contains(e.target))close();});
  }
  var sp=document.getElementById('sp');
  if(sp){
    var inp=document.getElementById('sp-q'),list=document.getElementById('sp-list'),chips=document.getElementById('sp-kinds'),stat=document.getElementById('sp-stat'),kind='Todo';
    inp.value=new URLSearchParams(location.search).get('q')||'';
    function run(){
      var q=inp.value,T=terms(q),res=search(q),kinds={};
      res.forEach(function(r){kinds[r.d.k]=(kinds[r.d.k]||0)+1;});
      if(kind!=='Todo'&&!kinds[kind])kind='Todo';
      chips.innerHTML=T.length?['Todo'].concat(Object.keys(kinds)).map(function(k){var n=k==='Todo'?res.length:kinds[k];return '<button type="button" class="kchip" data-k="'+esc(k)+'" aria-pressed="'+(k===kind)+'">'+esc(k)+'<span>'+n+'</span></button>';}).join(''):'';
      var shown=res.filter(function(r){return kind==='Todo'||r.d.k===kind;}).slice(0,100);
      stat.textContent=T.length?(res.length+' resultado'+(res.length===1?'':'s')+' para “'+q.trim()+'”'):'Escribe para buscar programas, laboratorios, personal y avisos.';
      list.innerHTML=shown.map(function(r,i){return '<li>'+item(r,T,'spi'+i,false)+'</li>';}).join('')||(T.length?'<li class="sr-none">Sin resultados. Prueba con una palabra más corta.</li>':'');
      try{history.replaceState(null,'',q.trim()?('?q='+encodeURIComponent(q.trim())):location.pathname);}catch(e){}
    }
    chips.addEventListener('click',function(ev){var b=ev.target.closest('button[data-k]');if(b){kind=b.dataset.k;run();}});
    inp.addEventListener('input',run);
    document.getElementById('sp-form').addEventListener('submit',function(e){e.preventDefault();run();});
    run();if(!inp.value)inp.focus();
  }
})();
