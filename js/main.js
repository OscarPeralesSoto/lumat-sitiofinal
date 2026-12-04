
(function(){
  var h=document.getElementById('top'),b=document.getElementById('burger');
  if(h&&b){b.addEventListener('click',function(){var o=h.classList.toggle('open');b.setAttribute('aria-expanded',o);});}
  [].slice.call(document.querySelectorAll('.tg')).forEach(function(t){
    t.addEventListener('click',function(){var li=t.parentNode,o=li.classList.toggle('open');t.setAttribute('aria-expanded',o);});
  });
  var tt=document.getElementById('totop');
  if(tt){window.addEventListener('scroll',function(){tt.hidden=window.scrollY<700;},{passive:true});
    tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});}
  /* carrusel de la portada */
  var car=document.getElementById('car');
  if(car){
    var slides=[].slice.call(car.querySelectorAll('.slide')),dots=[].slice.call(car.querySelectorAll('.dot')),cur=0,timer=null;
    function go(i){
      cur=(i+slides.length)%slides.length;
      slides.forEach(function(s,k){s.classList.toggle('on',k===cur);s.setAttribute('aria-hidden',k!==cur);});
      dots.forEach(function(d,k){d.setAttribute('aria-current',k===cur);});
    }
    function play(){stop();if(window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;timer=setInterval(function(){go(cur+1);},6000);}
    function stop(){if(timer){clearInterval(timer);timer=null;}}
    car.querySelector('.prev').addEventListener('click',function(){go(cur-1);stop();});
    car.querySelector('.next').addEventListener('click',function(){go(cur+1);stop();});
    dots.forEach(function(d,k){d.addEventListener('click',function(){go(k);stop();});});
    car.addEventListener('mouseenter',stop);car.addEventListener('focusin',stop);car.addEventListener('mouseleave',play);
    go(0);play();
  }
  /* tablas anchas: aviso de desplazamiento */
  [].slice.call(document.querySelectorAll('.tablewrap')).forEach(function(w){if(w.scrollWidth>w.clientWidth+4)w.classList.add('scrolls');});
})();
