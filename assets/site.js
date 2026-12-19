(() => {
'use strict';
const $ = selector=>document.querySelector(selector);
const $$ = selector=>Array.from(document.querySelectorAll(selector));
const icons={
  present:'M3 3h18v13H3zM12 16v5m-4 0h8M10 7l5 2.5-5 2.5z',
  chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  down:'M12 3v17m-7-7 7 7 7-7',up:'M12 21V4m-7 7 7-7 7 7',
  out:'M5 19 19 5M7 5h12v12',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
  arrow:'M3 12h18M14 5l7 7-7 7',
  box:'M12 2 2.9 7.2v10L12 22l9.1-4.8v-10L12 2ZM3 7.2l9 5.1 9-5.1M12 12.3V22',
  wire:'M12 2 2.9 7.2v10L12 22l9.1-4.8v-10L12 2Zm0 0v10m0 0v10M3 7.2l18 10m0-10-18 10',
  reset:'M3 4v7h7M3.2 10a9 9 0 1 1 2 8',
  bars:'M4 20h16M5 16v-4m7 4V4m7 12V8',
  check:'m8 12 3 3 6-7M12 2l8 3v6q0 7-8 11-8-4-8-11V5z',
  layers:'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 3v.1',
  orbit:'M7 7 4 10l4 2M4 10C-5 18 18 22 22 13Q24 8 13 8M12 3v18',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  focus:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5m12-3a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M19 5 5 19'
};
for(const item of $$('i[data-icon]')){
  const name=item.dataset.icon;
  const body=name==='github' ? '<path fill="currentColor" stroke="none" d="M12 .8A11.45 11.45 0 0 0 8.38 23.1c.56.1.77-.25.77-.55v-2.15c-3.14.69-3.81-1.33-3.81-1.33-.52-1.3-1.26-1.64-1.26-1.64-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.16 1.74 1.16 1.01 1.73 2.65 1.23 3.3.94.1-.73.4-1.23.72-1.5-2.5-.29-5.14-1.26-5.14-5.65 0-1.25.45-2.26 1.19-3.06-.12-.29-.52-1.45.11-3.02 0 0 .97-.31 3.15 1.17a11 11 0 0 1 5.75 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.23 2.73.11 3.02.74.8 1.18 1.81 1.18 3.06 0 4.4-2.65 5.36-5.16 5.64.42.35.78 1.05.78 2.12v3.1c0 .3.2.66.78.55A11.45 11.45 0 0 0 12 .8Z"/>' : '<path d="'+icons[name]+'"/>';
  item.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
}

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
    prompt:'«Вместо шести рёбер поставьте девять с шагом 10 мм. Среднее разместите на X = 0. Увеличьте высоту до 23 мм, основание не меняйте».',
    rows:[['Число рёбер','6','9'],['Шаг','12 мм','10 мм'],['Высота ребра','18 мм','23 мм'],['Крайние оси X','±30 мм','±40 мм']],
    code:'set p1.n = 9\nset p1.step = 10\nset s2.r1.c = (-40, 0)\nset e2.d = 23',
    kept:'Ряд остаётся симметричным. Основание 98 × 52 × 6 мм, длина и толщина рёбер сохранены.',overlap:'83,90',volume:'59 142',checks:3},
  c11:{title:'Втулка',heading:'Перенести расточку',
    prompt:'«Уберите расточку с верхнего торца. Сделайте её снизу, диаметром 42 мм и глубиной 11 мм. Сохраните сквозной канал».',
    rows:[['Торец','Верхний','Нижний'],['Диаметр','Ø36','Ø42'],['Глубина','6 мм','11 мм'],['Канал','Ø26','Ø26']],
    code:'set h1.on = e1.bottom\nset h1.cb = (42, 11)',
    kept:'Сквозное отверстие Ø26 осталось на оси. Для показа новой расточки деталь повёрнута нижним торцом к зрителю.',overlap:'87,94',volume:'123 932,689',checks:3}
};
const ids=Object.keys(parts);
let partId='b10',phase='after',panel='params';
const hero=new CADViewer($('#preview')), detail=new CADViewer($('#detail'));
function showPart(){
  const p=parts[partId];
  pressed('#choose-part','part',partId);pressed('#phase','phase',phase);pressed('#part-tabs','tab',panel);
  hero.set(partId,'after');detail.set(partId,phase);
  $('#preview [data-part]').textContent=p.title;
  $('#part-title').textContent=p.heading;
  $('#task').textContent=p.prompt;
  $('#step').href='assets/parts/'+partId+'.step';
  const content=$('#part-info');
  if(panel==='params'){
    content.innerHTML='<table><thead><tr><th>Параметр</th><th>До</th><th>После</th></tr></thead><tbody>'+
      p.rows.map(row=>'<tr>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    content.querySelectorAll('tr').forEach(row=>row.children[phase==='before'?1:2].classList.add('selected'));
  } else if(panel==='code'){
    content.innerHTML='<p>Модель меняет параметры конкретных операций на языке проекта (DSL).</p><pre>patch\n'+p.code+'</pre>';
  } else {
    content.innerHTML='<p><b>'+partId.toUpperCase()+' · Перекрытие с эталоном (IoU)</b><br>Первый прогон '+p.overlap+'% → повтор 100%.</p><p>'+p.kept+'</p><p>В SolidWorks одно тело объёмом '+p.volume+' мм³. Сверок операций — '+p.checks+'. Проверена отмена.</p>';
  }
}
function choosePart(id){partId=id;phase='after';showPart()}
toggle('#choose-part','part',choosePart);
toggle('#phase','phase',id=>{phase=id;showPart()});
toggle('#part-tabs','tab',id=>{panel=id;showPart()});
$('[data-prev]').onclick=()=>choosePart(ids[(ids.indexOf(partId)+ids.length-1)%ids.length]);
$('[data-next]').onclick=()=>choosePart(ids[(ids.indexOf(partId)+1)%ids.length]);
showPart();

// Each group has one denominator. The coloured bar is a count, not confidence.
function chart(title,total,rows,note){
  return '<div class="chart"><div class="chart-title">'+title+'</div>'+rows.map(([label,n,style=''])=>
    '<div class="bar"><div class="bar-label"><span>'+label+'</span><b>'+n+' / '+total+'</b></div><div class="track"><span class="'+style+'" style="width:'+100*n/total+'%"></span></div></div>'
  ).join('')+'<small>'+note+'</small></div>';
}
const milestones=[
  ['2 дек','Базовая модель','Научили модель описывать детали',
   'Перевели примеры CADFS и CADmium на собственный язык операций. Добавили генератор инженерных деталей. Программа задаёт эскизы, вырезы, отверстия и массивы.',
   'На одном внешнем тесте версия со своим генератором решила на 22 задачи больше базовой.',
   chart('CADTestBench · верных решений',194,[['Qwen3.5-4B без дообучения',43],['С данными CADmium · v1i',63],['С генератором · v1n',65,'highlight']],'Английские задания. Каждая модель даёт один ответ.')],
  ['10–12 дек','Свободный текст','Перешли от шаблонов к живой речи',
   'Добавили разные формулировки одного задания, примеры правок и обучение на собственных ошибках. Проверили, как модель понимает описание незнакомой детали.',
   'Следующий вопрос — сможет ли система сама выбрать верную программу из нескольких ответов?',
   chart('Пересказы заданий · верных решений',373,[['Генератор · v1n',190],['Свободный текст · v1u',287],['Авторские примеры · v1x',326,'highlight']],'Отдельная выборка с отложенными деталями. Один ответ на описание.')],
  ['13–15 дек','Отбор ответов','Научились сравнивать варианты',
   'Вместо первого ответа проверяем несколько программ. Отдельно оценили подключение локальной модели 35B при сбое построения.',
   'На одних весах 4B отбор и проверка дали до 10 дополнительных верных деталей.',
   chart('80 русских заданий · v1z-soup50',80,[['Один ответ',41],['Четыре варианта',49],['Восемь и проверка',51,'highlight'],['С помощью 35B',53]],'53 — расчёт гибридного режима по двум прогонам. Помощь 35B понадобилась на 9 заданиях.')],
  ['16 дек','Обучение v2','Добавили расчёт координат',
   'Обучили модель составлять черновик координат и выбирать лучшее из двух решений. На внешнем тесте получили лучший результат среди наших версий с одним ответом.',
   'На русских заданиях v2 с восемью вариантами дала 45 из 80. Для работы сохранили v1z-soup50.',
   chart('CADTestBench · верных решений',194,[['Без дообучения',43],['Рабочая v1z-soup50',62],['v2-think-dpo',72,'highlight']],'Отдельно на 373 пересказах новая версия решила 346 задач.')],
  ['19 дек','Геометрия','Сравнили обучение и проверку формы',
   'Два обучения заняли 9 ч 23 мин. Новые модели решили 47 и 51 задачу из 80, рабочая — 54. Оставили её и добавили измерения и исправление программ.',
   'Повторно оценили те же ответы. Из 80 задач исправили ещё 20, шесть система остановила.',
   chart('Верных из 80 · разные способы улучшения',80,[['v3 без плана',47],['v3 с планом',51],['Рабочая 4B',54],['Та же 4B с проверкой',74,'highlight']],'Последняя строка — повтор на знакомых данных. Новых ответов модель не генерировала.')],
  ['19 дек','SolidWorks','Проверили построение и отмену',
   'Добавили диалог уточнений, правку связанных размеров и проверку операций. В SolidWorks прогнали 16 построений и 8 правок, включая исходную версию и отмену.',
   'Сейчас проверяем, какие ошибки могут дойти до инженера. Дальше — сохранение и повторное открытие детали после ручной правки.',
   chart('Две серии по 12 задач · совпадение с эталоном',12,[['Серия B при первом разборе',6],['Серия B после доработки',12,'highlight'],['Серия C при первом разборе',8],['Серия C после доработки',12,'highlight']],'Между сериями менялся код. Для проверки SolidWorks использованы все 24 доработанных плана.')]
];
let milestone=milestones.length-1;
$('#milestones').innerHTML=milestones.map(([date,label],i)=>'<button type="button" data-index="'+i+'"><span>'+date+'</span><b></b>'+label+'</button>').join('');
function story(index){
  milestone=index;
  pressed('#milestones','index',String(index));
  const [,,title,text,outcome,graph]=milestones[index];
  $('#story').innerHTML='<div><h3>'+title+'</h3><p>'+text+'</p><p class="decision">'+outcome+'</p></div>'+graph;
  $('#earlier').disabled=!index;$('#later').disabled=index===milestones.length-1;
  $('#milestone-count').textContent='0'+(index+1)+' / 0'+milestones.length;
}
story(milestone);
toggle('#milestones','index',s=>story(Number(s)));
$('#earlier').onclick=()=>story(milestone-1);
$('#later').onclick=()=>story(milestone+1);

const caseList=[
  ["b01","Регулировочная плита","gen","correct","correct"],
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
  ["c12","Рёбра радиатора","edit","wrong","correct"]
];
function showCases(){
  const result={correct:'Совпало',wrong:'Ошибка',no_build:'Нет детали'};
  const cell=k=>'<td class="'+(k==='correct'?'match':'miss')+'">'+result[k]+'</td>';
  const rows=caseList.map(([id,name,kind,first,repeat])=>'<tr><td>'+id.toUpperCase()+' · '+name+'</td><td>'+(kind==='edit'?'Правка':'Создание')+'</td>'+cell(first)+cell(repeat)+'</tr>').join('');
  showDialog('<h3>Две серии по 12 задач</h3><p>Сравнение формы с эталоном. Для серии B проверяли исходную версию, для C — версию с исправлениями по B. На повторе использовали те же варианты программ.</p><div class="audit"><table><thead><tr><th>Деталь</th><th>Задача</th><th>Впервые</th><th>Повтор</th></tr></thead><tbody>'+rows+'</tbody></table><a class="text-link" href="data/report.json" download>Скачать данные JSON</a></div>');
}

const tests={
  ctb:['Модель решила 72 из 194 задач',
    'Для всех моделей взяли один ответ на английское задание CADTestBench Detailed. У нашей v2-think-dpo построились 146 деталей. Все проверки задания прошли 72.',
    'Дообучение дало 29 дополнительных решений относительно базовой Qwen на нашем языке. Условия опубликованных опытов с GPT и Claude отличаются.',
    chart('Решено с одного ответа',194,[['Наша v2-think-dpo · 4B',72,'highlight'],['FutureCAD-7B',59],['IterCAD-RL 4B',51],['Qwen3.5-4B без дообучения',43]],'Из 200 заданий убрали шесть с известными пересечениями с обучающими данными.'),
    ['archive.html#ctb','Все модели и условия']],
  ru:['Что даёт отбор ответов',
    'На 80 русских заданиях рабочая 4B решила 41 с первого ответа. При выборе из восьми вариантов с проверкой получилось 51.',
    'В экспериментальном режиме к девяти сбоям подключили 35B. Получили 53 верных детали, 26 построений с ошибками и один сбой. Это расчёт по двум прогонам.',
    chart('Архив 15 декабря · одни веса v1z-soup50',80,[['Один ответ',41],['Четыре варианта',49],['Восемь и проверка',51,'highlight'],['С помощью 35B',53]],'Построение удалось в 79 из 80 случаев в гибридном режиме. Для зачёта форма должна совпасть с заданием.'),
    ['archive.html#versions','История версий']],
  replay:['Плюс 20 верных деталей',
    'В отдельном прогоне 19 декабря сохранили ответы рабочей 4B. Добавили программные исправления, затем повторно измерили те же детали без обучения.',
    'До доработки на проверку инженеру могли попасть шесть неверных результатов. После неё 74 формы совпали с эталоном, по остальным шести работа остановлена.',
    chart('80 знакомых заданий · совпадение формы',80,[['До исправлений',54],['После исправлений',74,'highlight']],'Сверяли положение и габариты, объём, форму и признаки граней. Этот повтор не измеряет качество на новых заданиях.'),
    ['data/report.json','Данные повторной проверки']],
  sw:['24 сценария в SolidWorks',
    'В первой серии до разбора ошибок совпали 6 из 12, во второй — 8 из 12. Между сериями менялся код. Всего 7 неверных предложений дошли до ручной проверки, 3 задания остались без построения.',
    'После исправлений выполнили все 24 плана в SolidWorks. Проверены 40 документов и 128 операций. Сохранение с последующим открытием ещё предстоит испытать.',
    chart('Эталонная форма · две отдельные серии',12,[['B · впервые',6],['B · после исправлений',12,'highlight'],['C · впервые',8],['C · после исправлений',12,'highlight']],'24 из 24 — повтор известных сценариев. В 14 подошёл первый вариант, в 4 помог отбор, в 6 — программные исправления.'),
    ['#cases24','Все 24 результата']]
};
function test(key){
  pressed('#test-tabs','test',key);
  const [title,text,foot,graph,[url,label]]=tests[key];
  $('#test-result').innerHTML='<div><h3>'+title+'</h3><p>'+text+'</p><p>'+foot+'</p><a class="text-link" href="'+url+'">'+label+' ↗</a></div>'+graph;
}
$('#test-result').addEventListener('click',e=>{
  if(e.target.closest('a[href="#cases24"]')){e.preventDefault();showCases()}
});
toggle('#test-tabs','test',test);
$$('a[data-test]').forEach(a=>a.onclick=()=>test(a.dataset.test));
test('ctb');

const photos=[
 ['cmp_v1y_inside','Основание корпуса и плата. В этом опыте проверяли положение стоек и вырезы под разъёмы.'],
 ['cmp_v1y_top','Вид сверху. Четыре отверстия платы соосны стойкам основания.'],
 ['cmp_v1y_closed','Закрытый корпус. Крышка зафиксирована тремя сопряжениями SolidWorks.'],
 ['agent_v2_t3_step_mod','Отдельный опыт с импортом STEP. Толщина крышки увеличена с 3 до 4 мм, отверстия расширены до Ø4,5 мм.']
];
function photo(i){
  pressed('#shots','index',i);
  $('#sw-pic').src='assets/img/'+photos[i][0]+'.jpg';
  $('#sw-pic').alt=photos[i][1];$('#sw-caption').textContent=photos[i][1];
}
$('#shots').innerHTML=photos.map(([id,alt],i)=>'<button type="button" data-index="'+i+'"><img alt="'+alt+'" src="assets/img/'+id+'.jpg"></button>').join('');
toggle('#shots','index',photo);photo('0');
const dialog=$('#dialog');
function showDialog(html){$('#dialog-content').innerHTML=html;dialog.showModal();dialog.scrollTop=0}
$('#zoom').onclick=()=>showDialog('<img src="'+$('#sw-pic').src+'" alt="'+$('#sw-pic').alt+'"><p>'+$('#sw-caption').textContent+'</p>');
$('#dismiss').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};

function pitch(value){
  const l=220-value*1.25,r=220+value*1.25;
  pressed('#error-mode','pitch',value);
  $('#hole-l').setAttribute('cx',l);$('#hole-r').setAttribute('cx',r);
  $('#distance').setAttribute('d','M'+l+' 32H'+r);
  $('#extension').setAttribute('d','M'+l+' 24V106M'+r+' 24V106');
  $('#pitch').textContent=value+' мм';
}
toggle('#error-mode','pitch',pitch);pitch('98');
const deviations=[
  ['Перенос осей отверстий с ±54 на ±49',0],['Глухие отверстия вместо сквозных',0],
  ['Отверстия Ø8 вместо Ø7',1],['Смещение кармана на 5 мм',0],
  ['Карман глубиной 10 вместо 12',0],['Длина 97 вместо 95',1],
  ['Шаг креплений 70 вместо 80',1],['Пропали четыре крепления',1],
  ['Бобышка Ø34 вместо Ø38',0],['Буртик 9 вместо 7',0],
  ['Расточка глубиной 3 вместо 5',1],['Канал Ø24 вместо Ø22',1]
];
$('#cases').innerHTML=deviations.map(([label,stop])=>'<div>'+label+(stop?'<b>Остановлено</b>':'<b class="manual">Вручную</b>')+'</div>').join('');

// Slides and the scrolling report share a single DOM and all controls.
const slides=$$('section[data-slide]');
const routes=slides.map(el=>el.id);
let activeSlide=-1, lastNav='', enteredFullscreen=false;
function slideLink(n){
  const name=routes[n];
  const selected=(group,attr)=>$(group+' [aria-pressed="true"]').dataset[attr];
  const view={
    progress: '/'+(milestone+1),
    examples: '/'+partId+'/'+phase+'/'+panel,
    tests: '/'+selected('#test-tabs','test'),
    limits: '/'+selected('#error-mode','pitch'),
    solidworks: '/'+selected('#shots','index')
  };
  return '#show/'+name+(view[name]||'');
}
function readSlide(hash){
  const [,name,id,state,setting]=hash.split('/');
  if(name==='progress'&&milestones[Number(id)-1])story(Number(id)-1);
  if(name==='examples'&&ids.includes(id)){
    panel=['params','check','code'].includes(setting)?setting:'params';
    partId=id;phase=state==='before'?'before':'after';showPart();
  }
  if(name==='tests'&&Object.hasOwn(tests,id))test(id);
  if(name==='solidworks'&&/^\d$/.test(id)&&photos[Number(id)])photo(id);
  if(name==='limits'&&['98','108'].includes(id))pitch(id);
  slide(Math.max(0,routes.indexOf(name)),false);
}
document.addEventListener('click',e=>{
  if(activeSlide<0)return;
  const link=e.target.closest('a[href^="#"]');
  if(link&&routes.includes(link.hash.slice(1))){
    e.preventDefault();slide(routes.indexOf(link.hash.slice(1)));
  } else if(e.target.closest('section.show button'))history.replaceState(null,'',slideLink(activeSlide));
});
const menu=$('#menu'),nav=$('#navigation');
function menuOpen(open){
  menu.setAttribute('aria-expanded',open);nav.classList.toggle('open',open);
}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)});
function current(){
  const top=Math.min(innerHeight*.34,300);
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)return slides.length-1;
  return Math.max(0,slides.findLastIndex(el=>el.getBoundingClientRect().top<=top));
}
function navigation(){
  if(activeSlide>=0)return;
  const section=slides[current()].dataset.nav;
  if(section===lastNav)return;
  lastNav=section;
  for(const a of $$('nav a')){
    if(a.hash==='#'+section)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',navigation,{passive:true});
const list=$('#slide-list');
list.innerHTML=slides.map((s,i)=>'<option value="'+i+'">'+(i+1)+' / '+slides.length+' · '+s.dataset.slide+'</option>').join('');
function slide(n,writeHash=true){
  if(!slides[n])return;
  activeSlide=n;
  document.documentElement.classList.add('present');
  $('#deck').hidden=false;
  slides.forEach((el,i)=>el.classList.toggle('show',i===n));
  list.value=String(n);$('#back').disabled=n===0;$('#forward').disabled=n===slides.length-1;
  $('.deck-line').style.width=(100*(n+1)/slides.length)+'%';
  if(writeHash)history.replaceState(null,'',slideLink(n));
  window.scrollTo({top:0,behavior:'instant'});
  if(document.activeElement?.closest('section:not(.show)'))document.activeElement.blur();
  hero.update();detail.update();
}
function leave(id=routes[activeSlide],writeHash=true){
  activeSlide=-1;
  document.documentElement.classList.remove('present');
  $('#deck').hidden=true;
  slides.forEach(el=>el.classList.remove('show'));
  if(enteredFullscreen&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  enteredFullscreen=false;
  const target=routes.includes(id)?id:routes[0];
  if(writeHash)history.replaceState(null,'','#'+target);
  document.getElementById(target).scrollIntoView({behavior:'instant'});
  navigation();
}
function route(){
  const hash=location.hash.slice(1);
  if(['ctb','versions','astra','text','input','elements','base','links'].includes(hash)){
    location.replace('archive.html#'+hash);return;
  }
  if(hash.startsWith('show/'))readSlide(hash);
  else if(activeSlide!==-1)leave(hash,false);
  navigation();
}
$('#start').onclick=()=>slide(current());
$('#exit').onclick=()=>leave();
list.onchange=()=>{slide(Number(list.value));list.blur()};
$('#back').onclick=()=>slide(activeSlide-1);
$('#forward').onclick=()=>slide(activeSlide+1);
$('#help').onclick=()=>showDialog('<h3>Режим показа</h3><p>Стрелки влево и вправо переключают слайды. Home и End — первый и последний слайд. Список внизу позволяет перейти к любому разделу. Esc завершает показ.</p><p>На слайдах работают все переключатели. Чтобы повернуть модель, перетащите её. Пока фокус на модели, стрелки вращают её. Нажмите Tab для продолжения показа.</p>');
$('#fullscreen').hidden=!document.fullscreenEnabled;
$('#fullscreen').onclick=async()=>{
  try {
    if(document.fullscreenElement){await document.exitFullscreen();enteredFullscreen=false}
    else {await document.documentElement.requestFullscreen();enteredFullscreen=true}
  }catch{showDialog('<p>Браузер запретил полный экран. Можно продолжить показ в этом окне.</p>')}
};
document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape'){
    if(activeSlide>=0)leave();else menuOpen(false);
    return;
  }
  if(activeSlide<0||e.target===list)return;
  let n=activeSlide;
  switch(e.key){
    case 'ArrowRight':case 'PageDown':n++;break;
    case 'ArrowLeft':case 'PageUp':n--;break;
    case 'Home':n=0;break;
    case 'End':n=slides.length-1;break;
    default:return;
  }
  e.preventDefault();slide(n);
});
window.addEventListener('hashchange',route);
route();
})();
