(() => {
  // All travel is in the illustration's 600 × 402 coordinate space.
  const tau = 2 * Math.PI;
  const wave = turns => Math.sin(tau * turns);
  const pulse = turns => (1 - Math.cos(tau * turns)) / 2;
  const unit = n => Math.min(1, Math.max(0, n));
  const ease = n => {const a = unit(n); return a*a*(3-2*a)};
  const round = n => Math.round(n*100)/100;
  const set = (el, name, value) => {
    const next = String(value);
    if (el.getAttribute(name) !== next) el.setAttribute(name, next);
  };
  const transform = (el, value) => set(el,'transform',value);
  const move = (el, x, y=0) => transform(el,'translate('+round(x)+' '+round(y)+')');
  const opacity = (el, n) => set(el,'opacity',round(unit(n)));
  const spin = (el, deg, x, y) => transform(el,'rotate('+round(deg)+' '+x+' '+y+')');
  const zoom = (el, amount, x, y) => transform(el,'translate('+x+' '+y+') scale('+round(amount)+') translate('+(-x)+' '+(-y)+')');

  function agency(find) {
    const airship=find('.balloon'), basket=find('.basket'), far=find('.high-clouds'),
          near=find('.low-cloud'), birds=find('.swifts');
    return t=>{
      const a=t/17;
      const x=36*wave(a-.14)+6*wave(2*a+.13);
      const y=-2+19*wave(2*a+.29)+4*wave(3*a);
      transform(airship,'translate('+round(x)+' '+round(y)+') rotate('+round(2.8*wave(2*a-.16))+' 304 130)');
      spin(basket,3.8*wave(3*a+.18),0,214);
      move(far,36*wave(a-.18),3*wave(2*a));
      move(near,53*wave(a+.18),5*wave(2*a+.3));
      move(birds,22*wave(2*a+.32),9*wave(3*a));
    };
  }

  function hotel(find, art) {
    const flag=find('.flag path'),sun=find('.hotel-sun'),cloud=find('.hotel-cloud'),
      far=find('.hotel-far'),shade=find('.dusk'),left=find('.door-left'),right=find('.door-right');
    const lights=[...art.querySelectorAll('.lamp')];
    const on=[.36,.74,.19,.56, .64,.13,.86,.46,.28, .79,.51,.24,.68];
    const off=[.24,.66,.33,.79, .58,.42,.71,.22,.52, .12,.76,.62,.31];
    // Two different sequences of windows for dusk and dawn, with a continuous seam.
    return t=>{
      const phase=t/24+.115, evening=pulse(phase);
      move(sun,21*wave(phase-.22),-14+108*evening);
      move(cloud,42*wave(t/27-.023),3*wave(t/13));
      move(far,25*wave(t/31+.29),2*wave(t/17+.34));
      opacity(shade,.24*evening);
      lights.forEach((lamp,i)=>{
        const glow=ease((evening-(wave(phase)>=0?on[i]:off[i]))/.138);
        opacity(lamp,.035+.93*glow);
      });
      // Fixed seam on the mast, soft wave at the free edge.
      const bend=u=>round(5.8*u*wave(t/2.95-u*.79)+2.35*u*wave(t/1.82-u*.91));
      const tip=round(363+2.7*wave(t/2.95));
      const v1=bend(.27), v2=bend(.61), v3=bend(1);
      set(flag,'d','M303 30 C323 '+(30+v1)+' 342 '+(30+v2)+' '+tip+' '+(30+v3)+' L344 '+(46+v2)+' L'+tip+' '+(62+v3)+' C342 '+(62+v2)+' 323 '+(62+v1)+' 303 62Z');
      // Both panels slide inside the arch, with a brief hold at full opening.
      const a=(t/10.6+.135)%1;
      const travel=22*(ease((a-.34)/.105)-ease((a-.61)/.14));
      move(left,-travel);
      move(right,travel);
    };
  }


  function coast(find) {
    const boat=find('.sailboat'), hull=find('.hull'), wake=find('.wake'),
          beam=find('.beam'), light=find('.beacon'), cloud=find('.coast-cloud'), birds=find('.coast-birds');
    return t=>{
      const a=t/18, crossing=(a+288/784)%1, x=784*crossing-288;
      const y=2.1*wave(6*a)+.65*wave(12*a);
      move(boat,x,y);
      spin(hull,1.9*wave(6*a-.16),62,126);
      move(wake,x+4*wave(6*a),y*.42);
      opacity(wake,(.68+.21*wave(12*a))*ease(crossing*12)*ease((1-crossing)*12));
      const direction=wave(2*a+.09);
      spin(beam,direction*11,434,101);
      opacity(beam,.27+.72*pulse(2*a+.36));
      opacity(light,.13+.84*pulse(2*a+.36));
      move(cloud,18*wave(a+.06));
      move(birds,-23*wave(2*a),10*wave(3*a));
    };
  }

  function school(find) {
    const glider=find('.atlas-flight');
    if (!glider) return classicBook(find);
    const peaks=find('.atlas-peaks'), sky=find('.atlas-sky'), sun=find('.atlas-sun');
    const page=find('.atlas-leaf path'), leaf=find('.atlas-leaf');
    const cloud=find('.atlas-cloud'), far=find('.atlas-far');
    return t=>{
      // The book flattens before a page turns and opens into a new landscape.
      const cycle=(t+6.6)%13.6;
      const open=1-sequence(cycle,9.3,1.45)+sequence(cycle,12.02,1.58);
      const turn=sequence(cycle,10.48,1.87);
      const bend=Math.sin(Math.PI*turn), reach=Math.cos(Math.PI*turn);
      opacity(sky,open); opacity(peaks,ease(open*2));
      transform(peaks,'translate(0 200) scale(1 '+open.toFixed(4)+') translate(0 -200)');
      move(sun,9*wave(t/20),32*(1-open)+7*wave(t/13.6));
      move(cloud,48+31*wave(t/22),99+5*wave(t/17));
      transform(far,'translate('+round(354+29*wave(t/14))+' '+round(84+4*wave(t/17+.35))+') scale(.64)');
      const x=round(300+257*reach),y=round(166-151*bend), cx=round(300+133*reach+25*bend);
      set(page,'d','M300 211 Q'+cx+' '+round(140-59*bend)+' '+x+' '+y+' l'+round(-8*bend)+' '+round(50+40*bend)+' Q'+cx+' '+round(191-32*bend)+' 300 253Z');
      set(page,'fill',reach>0?'#b4c8eb':'#d0def3');
      opacity(leaf,ease(bend*3.7));
      // Cross the skyline on a curving path, then travel off-canvas before resetting.
      const u=unit(cycle/10.25);
      const px=-56+722*u, py=49+16*Math.cos(tau*(u+.10))+3*wave(2*u);
      const incline=-8*wave(u+.10)+3*Math.cos(tau*2*u);
      transform(glider,'translate('+round(px)+' '+round(py)+') rotate('+round(incline-8)+')');
    };
  }


  function classicBook(find) {
    const leaf=find('.turn-leaf path'), shade=find('.leaf-shadow path');
    const lesson=find('.lesson'), chapter=find('.chapter');
    return t=>{
      // A leaf is hinged along the spine. Its fore edge lifts, then settles on the left.
      const phase=(t/4.8+.35)%1;
      const progress=ease((phase-.12)/.77);
      const angle=Math.PI*progress;
      const span=Math.cos(angle), lift=Math.sin(angle);
      const edge=round(304+span*(231-25*lift));
      const top=round(52-40*lift), base=round(178-38*lift);
      const cx=round(304+span*118+lift*21);
      const curl=round(7*lift);
      set(leaf,'d',`M304 123 Q${cx} ${round(47-32*lift)} ${edge} ${top} l${curl} ${base-top} Q${cx} ${round(175-38*lift)} 304 238Z`);
      set(leaf,'fill',span>0?'#718fcb':'#b4c6e4');
      const visibility=ease(progress*5)*ease((1-progress)*5);
      opacity(leaf,visibility);
      set(shade,'d',`M304 123 Q${cx} 56 ${edge} 61 L${edge} 185 Q${cx} 185 304 238Z`);
      opacity(shade,.65*visibility*lift);
      const reveal=ease((progress-.29)/.42)-ease((phase-.78)/.21);
      spin(lesson,90*reveal,133,111);
      opacity(lesson,1-.74*visibility*reveal);
      zoom(chapter,.73+.27*reveal,455,123);
      opacity(chapter,1-visibility*(1-reveal));
    };
  }

  function partner(find) {
    const hands=find('.handshake');
    if(!hands)return classicJoin(find);
    const left=find('.left-wrist'),right=find('.right-wrist');
    const accents=['a','b','c','d','e'].map(k=>find('.piece-'+k));
    // Keep a single grip. Rotate the sleeves around the wrists, not around the page.
    return t=>{
      const phase=t%7.8;
      const dip=(start,duration)=>pulse(unit((phase-start)/duration));
      const height=-17*dip(.20,.84)+13*dip(1.04,.70)-9*dip(1.74,.65)+4*dip(2.39,.74);
      const dy=height+2.4*wave(t/3.9);
      const dx=3.6*wave(t/7.8);
      transform(hands,'translate('+round(dx)+' '+round(dy)+') rotate('+round(.72*wave(t/3.9)-height*.049)+' 300 225)');
      spin(left,24+dy*.213,147,187);
      spin(right,-24-dy*.213,453,187);
      accents.forEach((piece,i)=>{
        const u=t/7.8+i*.23;
        move(piece,7*wave(u),9*wave(u*2)+height*.17);
      });
    };
  }


  function classicJoin(find) {
    const left=find('.join-left'), right=find('.join-right'), top=find('.hatch-top'), bottom=find('.hatch-bottom');
    const send=find('.outbound'), receive=find('.inbound'), ring=find('.signal circle'), core=find('.partner-core');
    return t=>{
      const phase=(t/6.6+.1)%1;
      const approach=ease((phase-.08)/.31)-ease((phase-.66)/.29);
      const settle=ease((phase-.27)/.18)-ease((phase-.53)/.22);
      move(left,26*approach,7*approach);
      move(right,-26*approach,-7*approach);
      move(top,-14*settle,14*settle);
      move(bottom,14*settle,-14*settle);
      move(send,147*approach);
      move(receive,-178*approach);
      const response=unit((phase-.31)/.36);
      set(ring,'r',round(72+48*ease(response)));
      opacity(ring,.74*wave(response/2));
      zoom(core,1+.065*settle,300,192);
    };
  }

  // Elapsed time pauses offscreen. Each page has a single animation clock.
  const shift=(x,y)=>'translate('+round(x)+' '+round(y)+')';
  const rotate=a=>'rotate('+round(a)+')';
  const scale=s=>'scale('+(Math.round(s*1000)/1000)+')';
  const sequence=(t,start,dur)=>{
    const x=unit((t-start)/dur);
    return x*x*x*(x*(6*x-15)+10);
  };
  function field(art) {
    const pieces=Array.from(art.querySelectorAll('.field-piece'),(g,i)=>({
      g,x:+g.dataset.x,y:+g.dataset.y,dx:0,dy:0,
      speed:1/(5.2+((i*17)%19)*.19),dir:i%3===0?1:-1,
      a: (i+.49)*.373,spin:i%4===0||i%5===3,
      rad:+g.dataset.s<46?9:6.7
    }));
    return t=>{
      pieces.forEach((v,i)=>{
        const phase=t*v.speed+v.a;
        v.dx=round(v.rad*wave(phase)*v.dir+1.6*wave(t/7+i*.26));
        v.dy=round(v.rad*wave(phase+.25)+2.4*wave(t/5.5+i*.43));
        const turn=v.dir*(v.spin?t*(13+i%4*2.7)+7*wave(phase):14*wave(phase*.79)+6*wave(t/4+i*.37));
        transform(v.g,shift(v.x+v.dx,v.y+v.dy)+' '+rotate(turn));
      });
      return pieces;
    };
  }
  function eye(find,art) {
    const gaze=find('.gaze'), float=field(art);
    const traces=Array.from(art.querySelectorAll('.trace'),g=>[...g.children]);
    const links=[0,6,20,16,23,11];
    return t=>{
      // The glance is a one-off timeline, independent from the repeating field.
      const left=sequence(t,.26,.61),right=sequence(t,1.26,.9),back=sequence(t,2.60,.68);
      const x=-55*left+110*right-55*back;
      const y=-3*left+5*right-2*back+3.2*wave(right/2);
      move(gaze,x,y);
      const p=float(t);
      traces.forEach(([base,light],i)=>{
        const u=p[links[i]], ax=u.x+u.dx, ay=u.y+u.dy;
        const k=round(13*wave(t/6.7+i*.47)+u.dx*.72);
        const b=round(10*wave(t/7.7+i*.22)+u.dy*.52);
        let path='M'+round(ax)+' '+round(ay);
        if(i===0)path+=' C'+(161+k)+' '+round(ay)+' '+(121+k)+' '+(184+b)+' 224 198 L320 228';
        if(i===1)path+=' C'+(161+k)+' '+round(ay)+' '+(154+k)+' '+(383+b)+' 226 '+(358+b)+' S264 251 320 228';
        if(i===2)path+=' C'+(428+k)+' '+round(ay)+' '+(483+k)+' '+(163+b)+' 380 155 L320 228';
        if(i===3)path+=' C'+(478+k)+' '+round(ay)+' '+(516+k)+' '+(245+b)+' 414 258 L320 228';
        if(i===4)path+=' C'+(321+k)+' 86 '+(317-k)+' 106 320 228';
        if(i===5)path+=' C'+(325+k)+' 369 '+(313-k)+' 317 320 228';
        set(base,'d',path);set(light,'d',path);
        const f=(t/(3.1+.2*i)+i*.423)%1;
        set(light,'stroke-dashoffset',round(23-127*f));
        opacity(light,ease(f/.12)*ease((1-f)/.19));
      });
    };
  }
  function research(find) {
    const lens=find('.lens'), zoomed=find('.enlarged');
    return t=>{
      const a=t/11.2;
      const x=round(282+61*wave(a-.12)+10*wave(2*a+.13)),y=round(195+29*wave(2*a-.23));
      move(lens,x,y);
      transform(zoomed,'scale(1.38) '+shift(-x,-y));
    };
  }
  function voice(find,art) {
    const bars=Array.from(art.querySelectorAll('.sound'));
    const rings=Array.from(art.querySelectorAll('.echo'));
    const core=find('.voice-core'),float=field(art);
    return t=>{
      float(t);
      const active=.24+.76*pulse(t/4.7);
      bars.forEach((bar,i)=>{
        const k=i%8,a=(i>7?1:-1)*k;
        const strength=.5+.28*wave(t/1.82-a*.16)+.22*wave(t/1.14+a*.21);
        const h=12+round((.59+.41*wave(k*.36-.093))*(70+105*active)*(.38+.81*strength)*(1-k*.057));
        set(bar,'height',h);set(bar,'y',round(228-h*.5));
      });
      rings.forEach((g,i)=>{
        const a=(t/3.2+i*.5)%1;
        set(g,'r',round(88+37*a));opacity(g,.8*wave(a/2));
      });
      transform(core,shift(320,228)+' '+scale(1+active*.045*wave(t/1.74)));
    };
  }
  function gears(find,art){
    const wheels=art.querySelectorAll('.wheel'),body=find('.spindle'),float=field(art);
    const tangent=Math.atan2(-67,243)*180/Math.PI;
    return t=>{
      float(t);
      const turn=t*14+3*wave(t/5);
      spin(wheels[0],tangent+turn,0,0);
      spin(wheels[1],tangent+15-turn*4/3,0,0);
      spin(body,tangent+15-turn*4/3,0,0);
    };
  }
  function product(find,art){
    const layers=art.querySelectorAll('.layer'), modules=art.querySelectorAll('.module');
    const core=find('.layer-core'),float=field(art);
    return t=>{
      float(t);
      const a=(t/8.5)%1;
      const close=sequence(a,.1,.31)-sequence(a,.58,.34);
      const lift=6*wave(a+.75);
      move(layers[0],0,-42*close+lift);
      move(layers[1],0,lift);
      move(layers[2],0,42*close+lift);
      modules.forEach((el,i)=>{
        const step=i%4+Math.floor(i/4);
        const up=pulse(unit((a-.006-step*.018)/.34));
        transform(el,scale(1-.095*up));
      });
      move(core,320,135+49*close+lift+4*wave(2*a));
    };
  }
  function learning(find,art) {
    const page=find('.turn-page'),sheet=find('.paper-top'),float=field(art);
    return t=>{
      float(t);
      // Trim the quadratic top edge at the fold. The emblem stays on the page.
      const amount=pulse((t/6.7+.12)%1);
      const u=.957-.176*amount;
      const x=round(216*u+15*u*u), y=round(173-140*u+78*u*u);
      const end=round(y+231-x);
      set(sheet,'d','M0 173 Q'+round(108*u)+' '+round(173-70*u)+' '+x+' '+y+' L231 '+end+' V313 Q113 300 0 384Z');
      set(page,'d','M'+round(320+x)+' '+y+' Q'+round(320+x-6*amount)+' '+round(end+4*amount)+' 551 '+end+'Z');
    };
  }
  const scenes=[null,agency,hotel,coast,school,partner,research,eye,voice,gears,product,learning];

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const illustrations=document.querySelectorAll('.scenery[data-scene]');
  if (!illustrations.length) return;
  const refresh=[];
  const modalObserver=new MutationObserver(()=>refresh.forEach(sync=>sync()));
  modalObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  for (const art of illustrations) {
    const toggle=art.closest('.artwork,.review-item')?.querySelector('.flow-toggle');
    if (!toggle) continue;
    const draw=scenes[Number(art.dataset.scene)]?.(s=>art.querySelector(s),art);
    let visible=false, paused=false, frame=0, last=null, elapsed=0;
    function tick(now) {
      if(last!==null) elapsed+=Math.min(now-last,64)/1000;
      last=now;
      draw(elapsed);
      frame=requestAnimationFrame(tick);
    }
    function sync() {
      const active=visible && !paused && !document.hidden && !reduced.matches && !document.querySelector('dialog[open]:not(.service-info)');
      toggle.hidden=reduced.matches;
      toggle.classList.toggle('paused',paused);
      toggle.title=paused?'Продолжить анимацию':'Приостановить анимацию';
      toggle.setAttribute('aria-label',toggle.title);
      art.classList.toggle('is-rolling',active);
      if(!draw) return; // the operator scene has its own CSS timeline
      if(active && !frame) frame=requestAnimationFrame(tick);
      if(!active && frame) {cancelAnimationFrame(frame);frame=0;last=null}
      if(reduced.matches) {elapsed=0;draw(0)}
    }
    if(document.getElementById('play'))document.addEventListener('replay-scenes',()=>{
      elapsed=0;last=null;paused=false;draw?.(0);sync();
    });
    draw?.(0);
    toggle.addEventListener('click',()=>{paused=!paused;sync()});
    reduced.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:0});
    observer.observe(art);
    refresh.push(sync);
    sync();
  }
})();
