(function(){
  "use strict";
  var $=function(s,c){return (c||document).querySelector(s)},
      $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } });
    },{rootMargin:"0px 0px -8% 0px",threshold:.08});
    $$(".rv").forEach(function(el){ io.observe(el); });
  } else { $$(".rv").forEach(function(el){ el.classList.add("in"); }); }

  var bg=$(".bg"), nav=$(".nav");
  if(bg&&nav){ bg.addEventListener("click",function(){
    var on=nav.classList.toggle("on"); bg.classList.toggle("on",on);
  });
    $$(".nav a").forEach(function(a){ a.addEventListener("click",function(){ nav.classList.remove("on"); bg.classList.remove("on"); }); });
  }

  $$(".fq__q").forEach(function(q){
    q.addEventListener("click",function(){ q.parentNode.classList.toggle("on"); });
  });

  /* контуры деталей: рисуем «рез» */
  var NS="http://www.w3.org/2000/svg";
  function el(n,a){ var e=document.createElementNS(NS,n); for(var k in a) e.setAttribute(k,a[k]); return e; }
  function circle(cx,cy,r){ var p=el("circle",{cx:cx,cy:cy,r:r}); return p; }

  var SHAPES={
    flange:function(){ return [circle(200,150,108),circle(200,150,42),
      [0,1,2,3,4,5].map(function(i){var a=i*Math.PI/3;return circle(200+Math.cos(a)*78,150+Math.sin(a)*78,13);})]; },
    bracket:function(){
      var d="M96 62 H304 V120 H176 V238 H96 Z";
      return [el("path",{d:d}),circle(126,92,10),circle(126,208,10),circle(272,92,10),circle(146,178,9)];
    },
    plate:function(){
      var d="M74 78 H326 V222 H74 Z";
      var holes=[]; for(var x=0;x<5;x++) for(var y=0;y<3;y++) holes.push(circle(112+x*48,110+y*44,11));
      return [el("path",{d:d})].concat(holes);
    },
    ring:function(){
      return [circle(200,150,110),circle(200,150,84)];
    }
  };

  var stage=$("#dtStage"), tabs=$$(".dt__tabs button"), card=$("#dtCard");
  var DATA={
    flange:{t:"Фланец",d:["Круглая деталь с посадочным отверстием и крепёжным венцом. Режем из листа до 50 мм — контур и все отверстия одним проходом, без последующей сверловки.","Важно: диаметр, число отверстий и толщину берите из чертежа — по ним считаем стоимость."]},
    bracket:{t:"Кронштейн",d:["Угловая пластина с полками и крепёжными отверстиями. Лазер держит геометрию полок, поэтому деталь садится по месту без подгонки.","Если полка гнутая — скажите при заказе: обсудим, резать под гибку или собирать из частей."]},
    plate:{t:"Пластина с отверстиями",d:["Ровная сетка отверстий и прямые кромки. Такой раскрой удобен, когда деталей много и важна повторяемость от партии к партии.","Присылайте DXF или DWG — раскроим лист так, чтобы отходов было меньше."]},
    ring:{t:"Кольцо и шайба",d:["Наружный и внутренний контур с точной шириной стенки. Кромка после реза чистая, без заусенца, который мешает сборке.","Толщина до 50 мм: чем толще лист, тем важнее запас по краю — обсудим по чертежу."]}
  };

  function draw(key,animate){
    if(!stage) return;
    while(stage.firstChild) stage.removeChild(stage.firstChild);
    var svg=el("svg",{viewBox:"0 0 400 300","aria-hidden":"true"});
    var ghost=el("g",{class:"ghost"});
    var ln=el("g",{class:"ln"});
    var nodes=SHAPES[key]();
    nodes=nodes.reduce(function(a,n){ return a.concat(Array.isArray(n)?n:[n]); },[]);
    nodes.forEach(function(n){ ghost.appendChild(n.cloneNode(true)); ln.appendChild(n); });
    svg.appendChild(ghost); svg.appendChild(ln);
    stage.appendChild(svg);
    if(animate){
      $$(".ln > *",svg).forEach(function(p){
        var len=0;
        try{ len=p.getTotalLength(); }catch(e){ len=0; }
        if(len){
          p.style.strokeDasharray=len; p.style.strokeDashoffset=len;
          p.style.transition="stroke-dashoffset .9s ease";
          requestAnimationFrame(function(){ p.style.strokeDashoffset=0; });
        }
      });
    }
  }

  if(stage&&tabs.length){
    draw("flange",false);
    tabs.forEach(function(b){
      b.addEventListener("click",function(){
        tabs.forEach(function(x){ x.classList.remove("on"); });
        b.classList.add("on");
        var k=b.getAttribute("data-k"), d=DATA[k];
        draw(k,true);
        if(card){
          card.innerHTML="<h3 style='margin-bottom:10px'>"+d.t+"</h3>"+d.d.map(function(t){return "<p>"+t+"</p>";}).join("");
        }
      });
    });
  }
})();
