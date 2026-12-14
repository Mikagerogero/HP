/* 株式会社みかげ 共通スクリプト（トップページ・下層ページ共通） */
window.__siteReady=1;

// 階層版（標準）では、トップで隠れている見出しへのリンクを各ページにつなぐ。
(() => {
  if (document.documentElement.dataset.siteStructure !== 'pages') return;
  const homeDestinations = {
    '#philosophy': '/about/#philosophy',
    '#message': '/about/#message',
    '#company': '/about/#company',
    '#name': '/about/#name',
    '#works': '/works/',
    '#canvas': '/canvas/',
    '#contact': '/contact/',
    '#service': '#choose-purpose',
  };
  for (const link of document.querySelectorAll('a[href]:not([data-layout])')) {
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== '/') continue;
    const destination = homeDestinations[url.hash];
    if (destination) link.setAttribute('href', destination);
  }
})();

(() => {
  const section = document.querySelector('#choose-purpose');
  const toggle = section?.querySelector('.path-motion-toggle');
  if (!toggle || !('IntersectionObserver' in window)) return;

  const label = toggle.querySelector('span');
  const scenes = section.querySelectorAll('[data-path-scene]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= .28) entry.target.classList.add('is-working');
      else if (!entry.isIntersecting) entry.target.classList.remove('is-working');
    }
  }, {threshold: [0, .28]});

  function syncPlayback() {
    section.toggleAttribute('data-path-paused', paused || document.hidden);
    toggle.dataset.paused = String(paused);
    label.textContent = paused ? '動きを再開' : '動きを止める';
  }

  function syncMotionPreference() {
    toggle.hidden = motion.matches;
    section.toggleAttribute('data-path-motion', !motion.matches);
    if (motion.matches) {
      observer.disconnect();
      scenes.forEach(scene => scene.classList.remove('is-working'));
    } else {
      scenes.forEach(scene => observer.observe(scene));
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  motion.addEventListener('change', syncMotionPreference);
  syncPlayback();
  syncMotionPreference();
})();

document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  const f=b.dataset.f;
  document.querySelectorAll('.work').forEach(w=>{w.hidden=!(f==='all'||w.dataset.cat===f)});
}));
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>document.getElementById('nav').classList.remove('open')));
// トップ動画：一時停止ボタン。「動きを減らす」設定の端末では最初から止めておく
(function(){
  const v=document.getElementById('kv-video'),b=document.getElementById('kv-toggle');
  if(!v||!b)return;
  const sync=()=>{b.classList.toggle('is-paused',v.paused);b.setAttribute('aria-label',v.paused?'動画を再生':'動画を一時停止')};
  b.addEventListener('click',()=>{v.paused?v.play():v.pause()});
  v.addEventListener('play',sync);v.addEventListener('pause',sync);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause()}
  sync();
})();
// 導入の枠：右上に「いま」の日時を出す（1秒ごとに進む）
(function(){
  const t=document.getElementById('finder-time');if(!t)return;
  const z=n=>String(n).padStart(2,'0'),w=['SUN','MON','TUE','WED','THU','FRI','SAT'];
  const tick=()=>{const d=new Date();t.textContent=d.getFullYear()+'.'+z(d.getMonth()+1)+'.'+z(d.getDate())+' '+w[d.getDay()]+' '+z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds())};
  tick();setInterval(tick,1000);
})();
// 文字の動き。うまく動かない端末では、目印（.js）を外して最初から全部見せる
(function(){
  const root=document.documentElement;
  try{
    const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce||!('IntersectionObserver' in window)){root.classList.remove('js');return}

    // 1文字ずつに分ける。読み上げ用に、元の文はそのまま残す
    document.querySelectorAll('[data-split]').forEach(el=>{
      const text=el.textContent.replace(/\s+/g,'');
      const vis=document.createElement('span');vis.setAttribute('aria-hidden','true');
      while(el.firstChild)vis.appendChild(el.firstChild);
      const tw=document.createTreeWalker(vis,NodeFilter.SHOW_TEXT),nodes=[];
      while(tw.nextNode())nodes.push(tw.currentNode);
      let i=0;
      nodes.forEach(n=>{
        const f=document.createDocumentFragment();
        Array.from(n.nodeValue).forEach(c=>{
          if(/\s/.test(c)){f.appendChild(document.createTextNode(c));return}
          const s=document.createElement('span');s.className='ch';s.style.setProperty('--i',i++);s.textContent=c;f.appendChild(s);
        });
        n.parentNode.replaceChild(f,n);
      });
      const sr=document.createElement('span');sr.className='sr';sr.textContent=text;
      el.appendChild(sr);el.appendChild(vis);el.classList.add('is-split');
    });

    // トップ：明朝体が読み込めてから始める（遅いときは1.5秒で始める）
    const kv=document.querySelector('.kv');
    if(kv){
      let done=false;const go=()=>{if(done)return;done=true;requestAnimationFrame(()=>kv.classList.add('is-in'))};
      setTimeout(go,1500);
      if(document.fonts&&document.fonts.load)document.fonts.load('600 1em "Shippori Mincho"','いまを、残す。想つなぐ').then(go,go);else go();
    }

    // 社名の由来：「み・か・げ」が上の言葉から降りてきて、社名になる
    const playOrigin=o=>{
      const src=Array.from(o.querySelectorAll('.src')),fly=Array.from(o.querySelectorAll('.fly'));
      const t1=650,gap=230,t2=t1+src.length*gap+330;
      o.classList.add('is-in');
      src.forEach((s,i)=>setTimeout(()=>s.classList.add('hot'),t1+i*gap));
      setTimeout(()=>{
        o.classList.add('is-landed');
        fly.forEach((f,i)=>{
          const s=src[i];if(!s||!f.animate)return;
          const a=s.getBoundingClientRect(),b=f.getBoundingClientRect(),
            fa=parseFloat(getComputedStyle(s).fontSize),fb=parseFloat(getComputedStyle(f).fontSize),
            dx=(a.left+fa/2)-(b.left+fb/2),dy=(a.top+a.height/2)-(b.top+b.height/2),k=fa/fb,
            from='translate('+dx+'px,'+dy+'px) scale('+k+')';
          f.style.transformOrigin=(fb/2)+'px 50%';
          f.animate([
            {opacity:0,transform:from},
            {opacity:1,transform:from,offset:.12},
            {opacity:1,transform:'translate(0,0) scale(1.16)',offset:.78},
            {opacity:1,transform:'translate(0,0) scale(1)'}
          ],{duration:950,delay:i*150,easing:'cubic-bezier(.5,0,.2,1)',fill:'backwards'});
        });
      },t2);
      setTimeout(()=>o.classList.add('is-done'),t2+950+fly.length*150);
    };

    const io=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting)return;
      io.unobserve(e.target);
      if(e.target.classList.contains('origin'))playOrigin(e.target);else e.target.classList.add('is-in');
    }),{threshold:.35});
    document.querySelectorAll('.finder,.cv-head,.origin,[data-contact-hop]').forEach(el=>io.observe(el));

    // 下層ページなど：見えたら、ふわっと出す
    const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io2.unobserve(e.target);e.target.classList.add('is-in')}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    document.querySelectorAll('[data-reveal]').forEach(el=>io2.observe(el));
    // 「私たちの想い」：見出しとリード文は、しっかり見えてから動かす
    const io3=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io3.unobserve(e.target);e.target.classList.add('is-in')}}),{threshold:.6,rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('[data-in]').forEach(el=>io3.observe(el));
    // 動くイラスト：画面に見えているあいだだけ動かす
    const io4=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('is-live',e.isIntersecting)));
    document.querySelectorAll('.keeps>div').forEach(el=>io4.observe(el));
  }catch(e){root.classList.remove('js')}
})();
