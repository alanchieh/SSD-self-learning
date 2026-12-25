const $=id=>document.getElementById(id);
if($('next')){
 const S=[
 {m:'主機要讀 DLPN 1280。在 CMT 找不到，發生未命中。1280 ÷ 512 取整為 2，所以它的映射在 2 號轉譯頁。',c:[[1,260,1]],g:[21,15],f:[21,15],o:[0,0,0]},
 {m:'CMT 已滿，替換演算法選出 DLPN 1。它是 dirty：SRAM 記的是 DPPN 260，快閃裡仍是舊的 130，必須先寫回。',c:[[1,260,1]],on:'c0',g:[21,15],f:[21,15],o:[0,0,0]},
 {m:'DLPN 1 屬於 0 號轉譯頁。查 GTD 得知它在 MPPN 21，把整頁讀出來。',c:[[1,260,1]],on:'g0 f0',g:[21,15],f:[21,15],o:[1,0,0]},
 {m:'快閃不能原地改寫。把 130 改成 260 後，整頁寫到空閒的 MPPN 23，MPPN 21 變成無效。',c:[[1,260,1]],on:'f2',g:[21,15],f:[21,15,23],bad:1,o:[1,1,0]},
 {m:'更新 GTD，讓 0 號轉譯頁指向 MPPN 23，並從 CMT 移除 DLPN 1，空出位置。',c:[],on:'g0',g:[23,15],f:[21,15,23],bad:1,o:[1,1,0]},
 {m:'回到原本的請求。GTD 指出 2 號轉譯頁在 MPPN 15，讀出後把 1280 → 660 載入 CMT。',c:[[1280,660,0]],on:'g1 f1 c0',g:[23,15],f:[21,15,23],bad:1,o:[2,1,0]},
 {m:'映射已在手上，讀取實體資料頁 DPPN 660 並回傳主機。一次主機讀取，總共用了 4 次快閃操作。',c:[[1280,660,0]],on:'c0',g:[23,15],f:[21,15,23],bad:1,o:[2,1,1]}];
 const F={21:'MPPN 21｜0 號頁<br>1 → 130',15:'MPPN 15｜2 號頁<br>1280 → 660',23:'MPPN 23｜0 號頁<br>1 → 260'};let i=0;
 const cell=(k,t,on,bad)=>`<div class="cell ${on.includes(k)?'on':''} ${bad?'bad':''}">${t}</div>`;
 const draw=()=>{const s=S[i],on=(s.on||'').split(' ');
  $('msg').innerHTML=`<b>第 ${i+1} 步，共 ${S.length} 步。</b>${s.m}`;
  $('cnt').textContent=`累計：轉譯頁讀 ${s.o[0]}、轉譯頁寫 ${s.o[1]}、資料頁讀 ${s.o[2]}`;
  $('cmt').innerHTML=(s.c.map((e,k)=>cell('c'+k,`${e[0]} → ${e[1]}${e[2]?'（dirty）':''}`,on)).join('')||'<div class="cell">（空位）</div>')+'<div class="cell">其他項目…</div>';
  $('gtd').innerHTML=s.g.map((p,k)=>cell('g'+k,`${k?2:0} 號頁 → MPPN ${p}`,on)).join('');
  $('fl').innerHTML=s.f.map((p,k)=>cell('f'+k,F[p],on,s.bad&&p===21)).join('');
  $('prev').disabled=!i;$('next').disabled=i===S.length-1};
 $('prev').onclick=()=>{i--;draw()};$('next').onclick=()=>{i++;draw()};draw();
}
if($('n')){
 const R=90,X=36,SET=1;
 const draw=()=>{const n=+$('n').value,cut=+$('r').value/100;$('nv').textContent=n+' 步';$('rv').textContent=$('r').value+'%';
  const rows=[['一般重試',R*(n+1),X*(n+1),0],['PR²',R*(n+1),n?2*X:X,0],['PR² + AR²',R+n*R*(1-cut),n?2*X:X,n?SET:0]];
  const base=rows[0][1]+rows[0][2];
  $('out').innerHTML=rows.map(([l,a,b,c])=>{const t=a+b+c,w=v=>`style="width:${v/base*66}%"`;return `<div class="bar"><span>${l}</span><div class="track" style="gap:0"><div class="seg a" ${w(a)}></div><div class="seg b" ${w(b)}></div><div class="seg c" ${w(c)}></div><b style="margin-left:10px">${Math.round(t).toLocaleString('en')} µs${t<base?`<br><span class="mut">少 ${((1-t/base)*100).toFixed(0)}%</span>`:''}</b></div></div>`}).join('')};
 $('n').oninput=$('r').oninput=draw;draw();
}
if($('q'))$('q').oninput=e=>{const k=e.target.value.trim().toLowerCase();let hit=0;for(const t of document.querySelectorAll('#dl dt')){const d=t.nextElementSibling,ok=(t.textContent+d.textContent).toLowerCase().includes(k);t.hidden=d.hidden=!ok;hit+=ok}$('none').hidden=hit>0};
