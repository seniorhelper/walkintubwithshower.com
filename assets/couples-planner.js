/* Two-person routine planner. Uses the visitor's own numbers. No prices. */
(function(){
  var f=document.getElementById('plan'),out=document.getElementById('plan-out'),err=document.getElementById('plan-err');
  if(!f||!out) return;
  function v(id){return document.getElementById(id).value;}
  function n(id){var x=parseFloat(String(v(id)).replace(/[^0-9.]/g,''));return x;}
  function r(x){return Math.round(x);}
  var LBL={bath:'seated soak',shower:'standing shower',seated:'seated shower'};
  var WHEN={am:'morning',mid:'midday',pm:'evening'};
  function session(type,c){
    if(type==='bath'){var fill=c.gal/c.fill;return {mins:3+fill+c.soak+c.drain,parts:[['Get settled',3],['Fill',fill],['Soak',c.soak],['Drain',c.drain]],hot:'most'};}
    return {mins:3+c.show+2,parts:[['Get settled',3],['Shower',c.show],['Dry off',2]],hot:'some'};
  }
  function bar(parts){
    var tot=parts.reduce(function(a,p){return a+p[1];},0),cols=['#0f4e73','#2b7fa8','#6fb3d2','#a9d4e6'];
    var h='<div class="cp-bar" role="img" aria-label="'+parts.map(function(p){return p[0]+' '+r(p[1])+' minutes';}).join(', ')+'">';
    parts.forEach(function(p,i){h+='<span style="flex:'+p[1]+';background:'+cols[i%4]+'"></span>';});
    return h+'</div><p class="small">'+parts.map(function(p){return p[0]+' about '+r(p[1])+' min';}).join(' &middot; ')+'</p>';
  }
  f.addEventListener('reset',function(){out.hidden=true;out.innerHTML='';err.textContent='';});
  f.addEventListener('submit',function(e){
    e.preventDefault();err.textContent='';
    var c={gal:n('g-gal'),fill:n('g-fill'),drain:n('g-drain'),soak:n('g-soak'),show:n('g-show')};
    var bad=[];
    if(!(c.gal>=20&&c.gal<=150))bad.push('gallons (20 to 150)');
    if(!(c.fill>=2&&c.fill<=20))bad.push('faucet flow (2 to 20)');
    if(!(c.drain>=1&&c.drain<=30))bad.push('drain time (1 to 30)');
    if(!(c.soak>=5&&c.soak<=60))bad.push('soak time (5 to 60)');
    if(!(c.show>=2&&c.show<=40))bad.push('shower time (2 to 40)');
    if(bad.length){err.textContent='Please check: '+bad.join(', ')+'.';out.hidden=true;return;}
    var P=[{k:1,type:v('p1-type'),when:v('p1-when'),help:v('p1-help')},{k:2,type:v('p2-type'),when:v('p2-when'),help:v('p2-help')}];
    P.forEach(function(p){p.s=session(p.type,c);});
    var same=P[0].when===P[1].when, h='';
    var order=P.slice();
    if(same){
      var helper=P.filter(function(p){return p.help==='yes';});
      if(helper.length===1){ /* the person who needs help goes first, so the helper is fresh and showers after */
        order.sort(function(a,b){return (a.help==='yes'?0:1)-(b.help==='yes'?0:1);});
      }else{
        order.sort(function(a,b){return (a.type==='bath'?1:0)-(b.type==='bath'?1:0);});
      }
    }
    h+='<h3>Your suggested routine</h3>';
    if(!same){
      h+='<p class="verdict v-ok">Good news: Person 1 uses the tub in the '+WHEN[P[0].when]+' and Person 2 in the '+WHEN[P[1].when]+'. Nobody waits, the floor has time to dry and each of you starts with a full water heater.</p>';
    }else{
      var gap=order[0].type==='bath'||order[1].type==='bath'?30:15;
      h+='<p class="verdict v-warn">You both use the tub in the '+WHEN[P[0].when]+'. Suggested order: <strong>Person '+order[0].k+' ('+LBL[order[0].type]+')</strong>, a quick wipe-down, then <strong>Person '+order[1].k+' ('+LBL[order[1].type]+')</strong>.</p>';
      if(order[0].help==='yes'||order[1].help==='yes') h+='<p>The person who needs help goes first, while the helper is fresh. The helper showers afterward.</p>';
      else if(order[1].type==='bath'&&order[0].type!=='bath') h+='<p>The shower goes first because it is quick and needs no fill or drain, so nobody sits waiting.</p>';
      h+='<p><strong>Leave a gap of at least '+gap+' minutes</strong> if you can, so the floor can be wiped and the water heater can recover. Your heater decides the real gap; try the <a href="/water-heater-sizing/">water heater check</a>.</p>';
    }
    order.forEach(function(p){h+='<h3>Person '+p.k+': '+LBL[p.type]+', about '+r(p.s.mins)+' minutes in the tub</h3>'+bar(p.s.parts);});
    var tips=[];
    if(P.some(function(p){return p.type==='bath';})) tips.push('The bather stays seated until the tub drains. Running the hand shower over the shoulders during the drain helps them stay warm. See <a href="/drain-time-and-the-wet-seat-wait/">the drain wait</a>.');
    if(P.some(function(p){return p.type==='shower';})) tips.push('For the standing shower, draw the curtain inside the rim and aim the head at the back wall, not the door.');
    if(P.some(function(p){return p.type==='seated';})) tips.push('For a seated shower, slide the hand shower low on its slide bar and keep the controls within reach of the seat.');
    if(P[0].type!==P[1].type) tips.push('A slide bar lets each of you park the hand shower at your own height.');
    if(P.some(function(p){return p.help==='yes';})) tips.push('Helping from outside the tub with the hand shower saves the helper&rsquo;s back. An occupational therapist can show you more.');
    if(P[0].type==='bath'&&P[1].type==='bath') tips.push('Two soakers? Fill times add up. Spacing the baths out, or a two-seat tub, may suit you better. Ask us about it.');
    h+='<h3>Tips for your household</h3><ul class="tick">'+tips.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul>';
    h+='<p>Ready to talk it over? Call <a href="tel:1-888-779-2284">1-888-779-2284</a> or use the <a href="/#contact">quote form</a>. Tell us this plan and we will suggest a setup that fits both of you.</p>';
    out.innerHTML=h;out.hidden=false;
    try{out.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}catch(x){}
  });
})();
