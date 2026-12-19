(() => {
'use strict';
const $ = selector=>document.querySelector(selector);
const $$ = selector=>Array.from(document.querySelectorAll(selector));
function pressed(selector,field,value){
  $$(selector+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset[field]===value));
}
function toggle(selector,field,callback){
  $$(selector+' button').forEach(b=>b.onclick=()=>callback(b.dataset[field]));
}

const parts = {
  b10:{title:'Фланец', heading:'Заменить крепёж фланца',
    prompt:'«Замените старый ряд на пять сквозных отверстий Ø9,5 мм по окружности Ø94 мм. Первое отверстие под углом 18°. Центральный проход оставьте прежним».',
    rows:[['Отверстия','4 × Ø8','5 × Ø9,5'],['Окружность','Ø82','Ø94'],['Первый угол','0°','18°'],['Сквозной канал','Ø54','Ø54']],
    code:'set h2.at = pcd(d=94, n=5, a0=18)\nset h2.d = 9.5',
    kept:'Диск Ø124 мм, центральный проход Ø54 и расточка Ø64 глубиной 5 мм сохранены.',overlap:'98,89',volume:'155 704,204',checks:4},
  c12:{title:'Радиатор',heading:'Уплотнить оребрение',
    prompt:'«Вместо шести рёбер поставьте девять с шагом 10 мм. Среднее разместите на X = 0. Увеличьте высоту рёбер до 23 мм. Сохраните размеры основания».',
    rows:[['Число рёбер','6','9'],['Шаг','12 мм','10 мм'],['Высота ребра','18 мм','23 мм'],['Крайние оси X','±30 мм','±40 мм']],
    code:'set p1.n = 9\nset p1.step = 10\nset s2.r1.c = (-40, 0)\nset e2.d = 23',
    kept:'Ряд остаётся симметричным. Основание 98 × 52 × 6 мм, длина и толщина рёбер сохранены.',overlap:'83,90',volume:'59 142',checks:3},
  c11:{title:'Втулка',heading:'Перенести расточку',
    prompt:'«Уберите расточку с верхнего торца. Сделайте расточку Ø42 мм глубиной 11 мм на нижнем торце. Сохраните сквозной канал».',
    rows:[['Торец','Верхний','Нижний'],['Диаметр','Ø36','Ø42'],['Глубина','6 мм','11 мм'],['Канал','Ø26','Ø26']],
    code:'set h1.on = e1.bottom\nset h1.cb = (42, 11)',
    kept:'Сквозное отверстие Ø26 осталось на оси. Для показа новой расточки деталь повёрнута нижним торцом к зрителю.',overlap:'87,94',volume:'123 932,689',checks:3}
};
const ids=Object.keys(parts);
let partId='b10',phase='after',panel='params';
const detail=new CADViewer($('#detail'));
function showPart(){
  const p=parts[partId];
  pressed('#choose-part','part',partId);pressed('#phase','phase',phase);pressed('#part-tabs','tab',panel);
  detail.set(partId,phase);
  $('#part-title').textContent=partId.toUpperCase()+' · '+p.heading;
  $('#task').textContent=p.prompt;
  $('#step').href='assets/parts/'+partId+'.step';
  const content=$('#part-info');
  if(panel==='params'){
    content.innerHTML='<table><thead><tr><th>Параметр</th><th>До</th><th>После</th></tr></thead><tbody>'+
      p.rows.map(row=>'<tr>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    content.querySelectorAll('tr').forEach(row=>row.children[phase==='before'?1:2].classList.add('selected'));
  } else if(panel==='code'){
    content.innerHTML='<p>Код правки задаёт новые параметры операций. В проекте используется свой язык команд (DSL).</p><pre>patch\n'+p.code+'</pre>';
  } else {
    content.innerHTML='<p><b>'+partId.toUpperCase()+' · Перекрытие объёмов с эталоном (IoU)</b><br>Первый прогон '+p.overlap+'% → повтор 100%.</p><p>'+p.kept+'</p><p>В SolidWorks одно тело объёмом '+p.volume+' мм³. Число проверок операций — '+p.checks+'. Мы также проверили отмену правки.</p>';
  }
}
function choosePart(id){partId=id;phase='after';showPart()}
toggle('#choose-part','part',choosePart);
toggle('#phase','phase',id=>{phase=id;showPart()});
toggle('#part-tabs','tab',id=>{panel=id;showPart()});
function read(){
  const [,,id,state,tab]=location.hash.split('/');
  if(ids.includes(id)){
    partId=id;phase=state==='before'?'before':'after';
    panel=['params','code','check'].includes(tab)?tab:'params';
  }
  showPart();
}
document.addEventListener('click',e=>{
  if(e.target.closest('button'))history.replaceState(null,'','#show/examples/'+partId+'/'+phase+'/'+panel);
});
window.addEventListener('hashchange',read);
read();
})();
