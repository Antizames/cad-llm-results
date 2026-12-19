(() => {
  'use strict';
  const $ = q => document.querySelector(q);
  const labels = ['ru','external','para','geometry','sw','dsl','summary'];
  // Each date is the date of the corresponding report in December 2026.
  // Russian tasks. Columns are day, model, change, single answer, selected answer, candidate count.
  const ru = [
    [2,'v1u','Свободные формулировки',29,null],
    [10,'v1v','Выражения и правки',36,38,4],
    [11,'v1w-dpo','Обучение на ошибках',38,40,4],
    [12,'v1x-dpo','Авторские задания и правки',43,48,4],
    [13,'v1y','Корпусные детали',40,48,4],
    [14,'v1z-soup50','Объединение двух версий',41,49,4],
    [15,'v1z-soup50','Проверка восьми вариантов',null,51,8],
    [16,'v2-think-dpo','Расчёт координат перед построением',42,45,8],
    [19,'v1z-soup50','Повторная генерация при ошибке',45,54,8]
  ];
  // One response per task. Rows are selected checkpoints, not rolling maxima.
  const external = [
    [2,'Qwen3.5-4B','Без дообучения',43,73],
    [2,'v1n','Генератор деталей',65,161],
    [10,'v1v','Выражения и правки',62,163],
    [11,'v1w-dpo','Обучение на ошибках',65,158],
    [12,'v1x-dpo','Авторские задания и правки',63,158],
    [14,'v1z-soup50','Объединение двух версий',62,156],
    [16,'v2-think-dpo','Расчёт координат перед построением',72,146]
  ];
  const para = [
    [2,'v1n','Генератор деталей',190],
    [2,'v1u','Свободные формулировки',287],
    [10,'v1v','Выражения и правки',302],
    [11,'v1w-dpo','Обучение на ошибках',304],
    [12,'v1x-dpo','Авторские задания и правки',323],
    [13,'v1y','Корпусные детали',322],
    [14,'v1z-soup50','Объединение двух версий',323],
    [16,'v2-think-dpo','Расчёт координат перед построением',346]
  ];
  // First pass, replay, false proposals before and after, original median in seconds.
  const replay=[
    ['v1z-soup50',54,74,6,0,'5,11'],
    ['v3 без плана',47,63,13,6,'4,72'],
    ['v3 с планом',51,64,13,8,'7,35']
  ];
  const sw=[['Серия B',6,12,4,2],['Серия C',8,12,3,1]];
  const cases=[["b01","Регулировочная плита","gen","correct","correct"],
    ["b02","Каретка","gen","correct","correct"],
    ["b03","Шарнирная тяга","gen","no_build","correct"],
    ["b04","Косынка","gen","wrong","correct"],
    ["b05","Ступенчатая втулка","gen","wrong","correct"],
    ["b06","Крепёжный фланец","gen","correct","correct"],
    ["b07","Коробчатая стойка","gen","correct","correct"],
    ["b08","Переходник","gen","wrong","correct"],
    ["b09","Наклонный паз","edit","correct","correct"],
    ["b10","Крепёж фланца","edit","wrong","correct"],
    ["b11","Отверстие в стойке","edit","correct","correct"],
    ["b12","Центр кармана","edit","no_build","correct"],
    ["c01","Направляющая","gen","correct","correct"],
    ["c02","Накладка","gen","correct","correct"],
    ["c03","Проставка","gen","correct","correct"],
    ["c04","Упор","gen","correct","correct"],
    ["c05","Поворотный диск","gen","correct","correct"],
    ["c06","Разрезная опора","gen","correct","correct"],
    ["c07","Корпус датчика","gen","correct","correct"],
    ["c08","Катушка","gen","wrong","correct"],
    ["c09","Гнездо","edit","no_build","correct"],
    ["c10","Сетка сверлений","edit","correct","correct"],
    ["c11","Расточка втулки","edit","wrong","correct"],
    ["c12","Рёбра радиатора","edit","wrong","correct"]];
  const date=d=>String(d).padStart(2,'0')+'.12';
  const pct=(n,total)=>(n*100/total).toFixed(1).replace('.',',')+'%';
  const label=(n,total)=>n==null?'—':n+' ('+pct(n,total)+')';
  const tick=(r,i)=>date(r[0])+(i===0?'¹':i===1?'²':'');
  const switches={
    ru:{
      title:'Верные решения из 80 заданий',legend:['Первый ответ','После отбора'],
      points:ru.map(r=>[date(r[0]),r[3],r[4]]),total:80,step:10,
      header:['Дата','Модель','Изменение','Первый ответ','Вариантов','После отбора'],numeric:3,
      rows:ru.map(([d,v,c,a,b,n])=>[date(d),v,c,label(a,80),n||'—',label(b,80)]),
      note:'С 15.12 система выбирает из 8 вариантов вместо 4. С 19.12 она может повторить запрос при ошибке. Прочерк означает отсутствие замера.',
      extra:'<a href="#geometry">19.12 · Проверка тех же ответов без повторной генерации →</a>'
    },
    external:{
      title:'CADTestBench · 194 задачи',legend:['Построено','Прошли все проверки'],
      points:external.map((r,i)=>[tick(r,i),r[4],r[3]]),total:194,step:40,
      header:['Дата','Модель','Изменение','Построено','Решено','Решено, %'],numeric:3,
      rows:external.map(([d,v,c,a,b],i)=>[tick(external[i],i),v,c,b,a,pct(a,194)]),
      note:'Один ответ на задание. Зачёт требует прохождения всех проверок. На 02.12 показаны базовая модель¹ и версия с генератором².',
      extra:'<a href="archive.html#ctb">Сравнение с другими моделями →</a>'
    },
    para:{
      title:'Верные решения из 373 пересказов',legend:['Один ответ'],
      points:para.map((r,i)=>[tick(r,i),r[3]]),total:373,step:75,
      header:['Дата','Модель','Изменение','Верно','Доля верных'],numeric:3,
      rows:para.map(([d,v,c,a],i)=>[tick(para[i],i),v,c,a,pct(a,373)]),
      note:'Тест содержит описания деталей вне набора обучения. На 02.12 показаны версии до¹ и после² добавления свободных формулировок.',
      extra:'<a href="#summary">19.12 · Повторная проверка 373 программ. С 323 до 334 верных решений →</a>'
    },
    geometry:{
      title:'19.12 · Проверка геометрии на 80 заданиях',legend:['До исправлений','После исправлений'],
      points:replay.map(r=>r.slice(0,3)),total:80,bars:true,
      header:['Модель','Верно до','Верно после','Ошибочно допущено','Остановлено','Медиана¹'],numeric:1,
      rows:replay.map(([v,a,b,x,y,t])=>[v,label(a,80),label(b,80),x+' → '+y,(80-a-x)+' → '+(80-b-y),t+' с']),
      note:'Мы применили новые правила к сохранённым ответам. ¹ Время исходного расчёта без запуска SolidWorks.',
      extra:'<p>Обучение двух версий v3 заняло 9 ч 23 мин. Рабочая модель осталась прежней — v1z-soup50.</p>'
    },
    sw:{
      title:'19.12 · Две серии по 12 заданий',legend:['Первый прогон','Повтор после исправлений'],
      points:sw.map(r=>r.slice(0,3)),total:12,bars:true,
      header:['Серия','Верно впервые','Неверно впервые','Нет детали','Верно на повторе'],numeric:1,
      rows:sw.map(([name,a,b,x,y])=>[name,a,x,y,b]),
      note:'Между сериями мы изменили код. После доработки мы проверили все 24 плана в SolidWorks на тех же заданиях.',
      extra:'<p>SolidWorks · 16 построений, 8 правок с отменой, 40 документов, 128 сверок операций.</p><p>Мы внесли 12 ошибок. Система заблокировала 6 решений. Остальные 6 решений она передала инженеру.</p><details><summary>Результат по каждой детали</summary><div id="case-list"></div></details><a href="parts.html">Три примера правок и STEP →</a>'
    }
  };

  const el=$('#plot');
  const links=[...document.querySelectorAll('nav a')];
  let current='',data,download;
  function table(head,rows,numeric=1,linkRows=false){
    const header=head.map((s,i)=>'<th scope="col" class="'+(i>=numeric?'number':'')+'">'+s+'</th>').join('');
    const body=rows.map((row,j)=>'<tr'+(linkRows?' data-row="'+j+'"':'')+'>'+row.map((cell,i)=>
      '<td class="'+(i>=numeric?'number':'')+'" data-col="'+head[i]+'">'+cell+'</td>').join('')+'</tr>').join('');
    return '<table><thead><tr>'+header+'</tr></thead><tbody>'+body+'</tbody></table>';
  }
  function plot(){
    if(!data)return;
    const {points,total,bars,step}=data;
    const w=el.clientWidth,mobile=w<625;
    if(!w)return;
    const h=mobile?220:Math.max(205,Math.min(310,Math.round(innerHeight*.302)));
    const r=mobile?19:29, l=mobile?30:44, top=24, bottom=h-32;
    const inset=mobile?5:14;
    const x=i=>l+inset+(w-r-l-inset)*i/(points.length-1);
    const maxY=bars?total:Math.max(...points.flatMap(row=>row.slice(1)));
    const ceiling=bars?total:Math.ceil(maxY/step)*step;
    const y=n=>bottom-(bottom-top)*n/ceiling;
    let svg='';
    const path=(d,cl)=>'<path d="'+d+'" class="'+cl+'"/>';
    const text=(x,y,t,cl,anchor='middle')=>'<text class="'+cl+'" text-anchor="'+anchor+'" x="'+x+'" y="'+y+'">'+t+'</text>';
    if(!bars){
      for(let v=0;v<=ceiling;v+=step){
        svg+=path('M'+l+' '+y(v)+'H'+(w-r),'grid')+text(l-(mobile?7:11),y(v)+4,v,'axis','end');
      }
      for(let col=1;col<=data.legend.length;col++){
        const series=col===1&&data.legend.length===2?'baseline':'result';
        const valid=points.map((row,i)=>[i,row[col]]).filter(pair=>pair[1]!=null);
        for(let j=1;j<valid.length;j++){
          const [i1,a]=valid[j-1],[i2,b]=valid[j];
          svg+=path('M'+x(i1)+' '+y(a)+'L'+x(i2)+' '+y(b),series+(i2-i1>1?' missing':''));
        }
      }
      points.forEach(([date,n,m],i)=>{
        let block=text(x(i),bottom+23,date,'axis');
        for(const [j,value] of [n,m].entries()){
          if(value==null)continue;
          const baseline=j===0&&data.legend.length===2;
          const under=n!=null&&m!=null&&(j===0?n<m:n>m);
          const cl=baseline?'baseline':'result';
          block+='<circle class="'+cl+'" cx="'+x(i)+'" cy="'+y(value)+'" r="'+(mobile?3.7:4.8)+'"/>';
          block+=text(x(i),y(value)+(under?21:-12),value,'value '+cl);
        }
        svg+='<g data-row="'+i+'">'+block+'<rect class="hit" x="'+(x(i)-(w-r-l)/(points.length-1)*.5)+'" width="'+(w-r-l)/(points.length-1)+'" y="0" height="'+h+'"/></g>';
      });
    }else{
      const left=mobile?102:158, length=w-left-43;
      const stride=(h-5)/points.length;
      points.forEach(([name,a,b],i)=>{
        const mid=4+stride*(i+.5),barH=Math.min(24,stride*.32);
        svg+='<g data-row="'+i+'"><rect class="hit" width="'+w+'" height="'+stride+'" y="'+(mid-stride/2)+'"/>'+text(0,mid+4,name,'bar-name','start');
        for(const [k,v] of [a,b].entries()){
          const width=length*v/total,y=mid+(k?3:-barH-3);
          svg+='<rect x="'+left+'" y="'+y+'" width="'+width+'" height="'+barH+'" class="'+(k?'result':'baseline')+'"/>'+text(left+width+9,y+barH*.5+5,v,'value','start');
        }
        svg+='</g>';
      });
    }
    el.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" width="100%" height="'+h+'">'+svg+'</svg>';
  }
  const beforeLine=$('#dsl-line').textContent;
  function flange(version){
    const after=version==='after';
    const [d,n,a,h]=after?[94,5,18,9.5]:[82,4,0,8];
    for(const b of document.querySelectorAll('[data-version]')){
      b.setAttribute('aria-pressed',String(b.dataset.version===version));
    }
    $('#dsl-line').textContent=after?'h2 = hole(on=e1.top, at=pcd(d=94, n=5, a0=18), d=9.5, depth=thru)':beforeLine;
    $('#dsl-size').textContent=n+' × Ø'+String(h).replace('.',',')+' мм на Ø'+d+' мм';
    $('#dsl-angle').textContent='Первый угол '+a+'° · Шаг '+360/n+'°';
    $('#dsl-view').href='parts.html#show/examples/b10/'+version+'/code';
    let pattern='<circle r="'+d/2+'" stroke-width=".7" fill="none" stroke-dasharray="3 2"/>';
    for(let i=0;i<n;i++){
      const rad=(a+i*360/n)*Math.PI/180;
      const x=d/2*Math.cos(rad),y=-d/2*Math.sin(rad);
      if(!i)pattern+='<path d="M0 0L'+x+' '+y+'" stroke-width=".8"/>';
      pattern+='<circle cx="'+x+'" cy="'+y+'" r="'+h/2+'" fill="white" stroke-width="1.35"/>';
    }
    $('#dsl-pattern').innerHTML=pattern;
  }
  for(const b of document.querySelectorAll('[data-version]')){
    b.addEventListener('click',()=>flange(b.dataset.version));
  }
  flange('before');
  function plate(mm){
    for(const b of document.querySelectorAll('[data-mm]')){
      b.setAttribute('aria-pressed',String(Number(b.dataset.mm)===mm));
    }
    const bottom=1+mm;
    const open='M1 1H9V'+bottom+'H1ZM15 1H23V'+bottom+'H15Z';
    const blind=mm>7;
    $('#probe-through').setAttribute('d',open);
    $('#probe-fixed').setAttribute('d',blind?'M1 1H9V8H15V1H23V'+bottom+'H1Z':open);
    $('#probe-floor').setAttribute('height',mm-7);
    $('#probe-label').textContent=blind?'Глухое отверстие':'Сквозное отверстие';
    $('#probe-result').textContent=blind
      ? 'Под каждым отверстием во второй пластине осталось дно толщиной 2 мм. Разность объёмов двух пластин — 226,2 мм³.'
      : 'Обе пластины имеют сквозные отверстия. Разность объёмов — 0 мм³.';
  }
  for(const b of document.querySelectorAll('[data-mm]')){
    b.addEventListener('click',()=>plate(Number(b.dataset.mm)));
  }
  plate(7);
  function render(){
    const key=location.hash.slice(1);
    const redirect={ctb:'archive.html#ctb',versions:'archive.html#versions',text:'archive.html#text',elements:'archive.html#elements',base:'archive.html#base',input:'archive.html#input',links:'archive.html#links',astra:'archive.html#astra',examples:'parts.html'};
    if(Object.hasOwn(redirect,key)){location.replace(redirect[key]);return}
    if(key.startsWith('show/examples')){location.replace('parts.html#'+key);return}
    const aliases={'show/tests/ctb':'external','show/tests/replay':'geometry','show/progress/5':'geometry','show/tests/sw':'sw','show/solidworks':'sw',solidworks:'sw'};
    current=labels.includes(key)?key:(Object.hasOwn(aliases,key)?aliases[key]:'ru');
    data=switches[current];
    for(const link of links){
      if(link.hash==='#'+current)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    const summary=current==='summary';
    const dsl=current==='dsl';
    $('#charts').hidden=summary||dsl;
    $('#dsl-report').hidden=!dsl;
    $('#download').hidden=dsl;
    $('#summary-report').hidden=!summary;
    if(dsl){window.scrollTo(0,0);return}
    if(summary){
      for(const grid of document.querySelectorAll('.summary-grid.times')){
        for(const tr of grid.tBodies[0].rows){
          for(const cell of tr.cells)cell.dataset.col=grid.tHead.rows[0].cells[cell.cellIndex].textContent;
        }
      }
      $('#download').href='data/summary.csv';
      $('#download').download='cad-summary-2026-12.csv';
      window.scrollTo(0,0);
      return;
    }
    $('#title').textContent=data.title;
    $('#legend').innerHTML=data.legend.map((t,i)=>'<span class="'+(i===0&&data.legend.length>1?'baseline':'result')+'">'+t+'</span>').join('');
    $('#note').textContent=data.note;
    $('#results').innerHTML=table(data.header,data.rows,data.numeric,true);
    $('#extra').innerHTML=data.extra||'';
    if(current==='sw'){
      const status={wrong:'Ошибка',no_build:'Нет детали',correct:'Верно'};
      $('#case-list').innerHTML=table(['Деталь','Задача','Впервые','Повтор'],cases.map(([id,name,type,a,b])=>[id.toUpperCase()+' · '+name,type==='edit'?'Правка':'Создание',status[a],status[b]]),2);
    }
    const csv=[data.header,...data.rows].map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');
    if(download)URL.revokeObjectURL(download);
    download=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    $('#download').href=download;$('#download').download='cad-'+current+'-2026-12.csv';
    plot();window.scrollTo(0,0);
  }
  function focusRow(row){
    document.querySelectorAll('[data-row]').forEach(n=>n.classList.toggle('active',n.dataset.row===row));
  }
  for(const container of [el,$('#results')]){
    container.addEventListener('pointerover',e=>focusRow(e.target.closest('[data-row]')?.dataset.row));
    container.addEventListener('pointerleave',()=>focusRow(null));
  }
  const full=$('#full');
  full.hidden=!document.fullscreenEnabled;
  full.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  document.addEventListener('fullscreenchange',()=>{
    full.title=document.fullscreenElement?'Выйти из полного экрана':'На весь экран';
    full.setAttribute('aria-label',full.title);
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowRight','ArrowLeft'].includes(e.key))return;
    const i=labels.indexOf(current)+(e.key==='ArrowRight'?1:-1);
    if(links[i]){e.preventDefault();location.hash=labels[i];links[i].focus({preventScroll:true})}
  });
  window.addEventListener('hashchange',render);
  window.addEventListener('resize',plot);
  render();
})();
