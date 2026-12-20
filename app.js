const $=id=>document.getElementById(id);
const nutrientDefs=[
 ['Zinco','zinc','mg'],['Rame','copper','mg'],['Magnesio','magnesium','mg'],['Calcio','calcium','mg'],['Ferro','iron','mg'],['Potassio','potassium','mg'],['Fosforo','phosphorus','mg'],['Sodio','sodium','mg'],['Selenio','selenium','µg'],['Manganese','manganese','mg'],['Vitamina C','vitaminC','mg'],['Vitamina D','vitaminD','µg'],['Vitamina B12','vitaminB12','µg'],['Folati (B9)','folate','µg'],['Vitamina A','vitaminA','µg'],['Vitamina E','vitaminE','mg'],['Vitamina K','vitaminK','µg'],['Tiamina (B1)','thiamin','mg'],['Riboflavina (B2)','riboflavin','mg'],['Niacina (B3)','niacin','mg'],['Vitamina B6','vitaminB6','mg']
];
const blank=()=>({kcal:null,protein:null,carbs:null,fat:null,fiber:null,saturatedFat:null,sugars:null,cholesterol:null,water:null,zinc:null,copper:null,magnesium:null,calcium:null,iron:null,potassium:null,phosphorus:null,sodium:null,selenium:null,manganese:null,vitaminC:null,vitaminD:null,vitaminB12:null,folate:null,vitaminA:null,vitaminE:null,vitaminK:null,thiamin:null,riboflavin:null,niacin:null,vitaminB6:null});
const isoToday=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const state={date:isoToday(),foods:[],days:{},selected:null,goal:2000,usdaKey:'DEMO_KEY'};
function load(){try{const s=JSON.parse(localStorage.getItem('nutritrack-v1')||'{}');state.goal=s.goal||2000;state.usdaKey=s.usdaKey||'DEMO_KEY';state.days=s.days||{};if(s.date&&Array.isArray(s.foods)&&!state.days[s.date])state.days[s.date]=s.foods;state.foods=state.days[state.date]||[]}catch(e){}}
function save(){state.days[state.date]=state.foods;localStorage.setItem('nutritrack-v1',JSON.stringify({date:state.date,foods:state.foods,days:state.days,goal:state.goal,usdaKey:state.usdaKey}))}
function changeDate(date){if(!date)return;save();state.date=date;state.foods=state.days[date]||[];$('datePicker').value=date;render()}
function dayLabel(date){return new Intl.DateTimeFormat('it-IT',{weekday:'short',day:'numeric',month:'short'}).format(new Date(date+'T12:00:00'))}
function n(v,d=0){return v==null?'—':Number(v).toLocaleString('it-IT',{maximumFractionDigits:d})}
function sum(key){return state.foods.reduce((a,f)=>a+(Number(f.nutrients[key])||0)*f.grams/100,0)}
function totals(){const t={};Object.keys(blank()).forEach(k=>{const vals=state.foods.filter(f=>f.nutrients[k]!=null);t[k]=vals.length?vals.reduce((a,f)=>a+f.nutrients[k]*f.grams/100,0):null});return t}
function coverage(key){const count=state.foods.filter(f=>f.nutrients?.[key]!=null).length;return `${count}/${state.foods.length} alimenti`}
function render(){state.days[state.date]=state.foods;const t=totals();$('kcalTotal').textContent=n(t.kcal);$('kcalGoal').textContent=n(state.goal)+' kcal';const pct=Math.min(100,Math.round((t.kcal||0)/state.goal*100));$('kcalPercent').textContent=pct+'%';$('kcalBar').style.width=pct+'%';$('goalRing').style.background=`conic-gradient(var(--lime) ${pct*3.6}deg,#ffffff22 0deg)`;
 const macros=[['protein','proteinTotal','proteinBar',120],['carbs','carbsTotal','carbsBar',220],['fat','fatTotal','fatBar',65],['fiber','fiberTotal','fiberBar',30]];macros.forEach(([k,label,bar,g])=>{$(label).textContent=n(t[k],1)+' g';$(bar).style.width=Math.min(100,(t[k]||0)/g*100)+'%'});
 $('microGrid').innerHTML=nutrientDefs.slice(0,9).map(([label,key,unit])=>`<div class="micro-card"><span>${label}</span><b>${n(t[key],2)}</b><small>${unit}${t[key]==null?' · dato assente':' · '+coverage(key)}</small></div>`).join('');
 $('allNutrients').innerHTML=[['Energia','kcal','kcal'],['Proteine','protein','g'],['Carboidrati','carbs','g'],['Grassi','fat','g'],['Fibre','fiber','g'],['Grassi saturi','saturatedFat','g'],['Zuccheri','sugars','g'],['Colesterolo','cholesterol','mg'],['Acqua','water','g'],...nutrientDefs.map(([a,b,c])=>[a,b,c])].map(([label,key,unit])=>`<div class="nutrient-row"><span>${label}</span><b>${n(t[key],2)} ${t[key]==null?'':unit}</b><small>${coverage(key)}</small></div>`).join('');
 const groups=['Colazione','Pranzo','Cena','Spuntini'];$('mealList').innerHTML=groups.map(g=>{const fs=state.foods.map((f,i)=>({...f,_i:i})).filter(f=>f.meal===g);const kcal=fs.reduce((a,f)=>a+(f.nutrients.kcal||0)*f.grams/100,0);return `<article class="meal-card"><div class="meal-head"><strong>${g}</strong><span>${n(kcal)} kcal</span></div>${fs.length?fs.map((f)=>`<div class="food-line"><div>${esc(f.name)}<small>${n(f.grams)} g · ${esc(f.source||'Fonte non specificata')}${f.ingredients?.length?' · '+f.ingredients.map(x=>esc(x.name)+' '+n(x.grams)+' g').join(', '):''}</small></div><span class="food-actions"><b>${n((f.nutrients.kcal||0)*f.grams/100)} kcal</b><button class="remove-food" data-remove="${f._i}" aria-label="Rimuovi ${esc(f.name)}">×</button></span></div>`).join(''):'<div class="food-line"><span class="subtle">Nessun alimento aggiunto</span><span></span></div>'}</article>`}).join('');$('mealList').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{state.foods.splice(Number(b.dataset.remove),1);render()});renderHistory();save()}
function renderHistory(){const el=$('historyChart');if(!el)return;const days=Array.from({length:7},(_,i)=>{const d=new Date(state.date+'T12:00:00');d.setDate(d.getDate()-6+i);const key=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);const foods=state.days[key]||[];const kcal=foods.reduce((a,f)=>a+(Number(f.nutrients?.kcal)||0)*Number(f.grams||0)/100,0);return {key,label:new Intl.DateTimeFormat('it-IT',{weekday:'short'}).format(d),kcal}});const max=Math.max(state.goal,...days.map(x=>x.kcal),1);el.innerHTML=days.map(x=>`<button class="history-day ${x.key===state.date?'selected':''}" data-day="${x.key}" title="${dayLabel(x.key)}: ${n(x.kcal)} kcal"><span class="history-bar-wrap"><i style="height:${Math.max(x.kcal?3:0,x.kcal/max*100)}%"></i></span><b>${x.kcal? n(x.kcal):'—'}</b><small>${x.label}</small></button>`).join('');el.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>changeDate(b.dataset.day));const filled=days.filter(x=>x.kcal>0);$('weeklyAverage').textContent='Media: '+(filled.length?n(filled.reduce((a,x)=>a+x.kcal,0)/filled.length)+' kcal':'—')}
function exportCSV(){const rows=[['Data','Pasto','Alimento','Grammi','Fonte','kcal','Proteine g','Carboidrati g','Grassi g','Fibre g','Zinco mg','Rame mg','Magnesio mg','Calcio mg','Ferro mg']];Object.entries(state.days).sort(([a],[b])=>a.localeCompare(b)).forEach(([date,foods])=>foods.forEach(f=>{const v=k=>f.nutrients[k]==null?'':(f.nutrients[k]*f.grams/100).toString().replace('.',',');rows.push([date,f.meal,f.name,f.grams,f.source,v('kcal'),v('protein'),v('carbs'),v('fat'),v('fiber'),v('zinc'),v('copper'),v('magnesium'),v('calcium'),v('iron')])}));const csv='\ufeff'+rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='nutritrack-diario.csv';a.click();URL.revokeObjectURL(url)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function mapUSDA(food){
 const x=blank();
 const ids={1008:'kcal',1003:'protein',1005:'carbs',1004:'fat',1079:'fiber',1258:'saturatedFat',2000:'sugars',1087:'calcium',1089:'iron',1090:'magnesium',1091:'phosphorus',1092:'potassium',1093:'sodium',1095:'zinc',1098:'copper',1103:'selenium',1101:'manganese',1162:'vitaminC',1114:'vitaminD',1178:'vitaminB12',1177:'folate',1106:'vitaminA',1109:'vitaminE',1185:'vitaminK',1165:'thiamin',1166:'riboflavin',1167:'niacin',1175:'vitaminB6'};
 // Food Search returns nutrientId/value; Food Details can return nutrient.number/amount.
 for(const item of food.foodNutrients||[]){
   const id=Number(item.nutrientId??item.nutrient?.number??item.nutrientNumber);
   const key=ids[id]; if(!key)continue;
   const raw=item.value??item.amount;
   if(raw==null||!Number.isFinite(Number(raw)))continue;
   let value=Number(raw);
   const unit=String(item.unitName??item.nutrient?.unitName??'').toLowerCase();
   const micro=['zinc','copper','magnesium','calcium','iron','potassium','phosphorus','sodium','manganese','vitaminC','vitaminE','thiamin','riboflavin','niacin','vitaminB6'];
   const microGram=['selenium','vitaminD','vitaminB12','folate','vitaminA','vitaminK'];
   if(micro.includes(key)&&(unit==='µg'||unit==='ug'))value/=1000;
   else if(microGram.includes(key)&&unit==='mg')value*=1000;
   x[key]=value;
 }
 return {name:food.description,nutrients:x,source:'USDA FoodData Central · '+(food.dataType||'database'),id:'usda-'+food.fdcId};
}
function queryVariants(q){
 const normalized=q.toLocaleLowerCase('it-IT').trim();
 const aliases={
  'pasta al pomodoro':['spaghetti with tomato sauce','pasta with tomato sauce','pasta with tomato-based sauce'],
  'pasta col pomodoro':['spaghetti with tomato sauce','pasta with tomato sauce'],
  'pasta al sugo':['pasta with tomato sauce','spaghetti with tomato sauce'],
  'arista':['roasted pork loin','pork loin roasted','pork roast'],
  'arista di maiale':['roasted pork loin','pork loin roasted'],
  'petto di pollo':['chicken breast cooked','chicken breast roasted'],
  'pasta in bianco':['plain cooked pasta','cooked spaghetti'],
  'riso in bianco':['white rice cooked','cooked white rice'],
  'patate al forno':['potatoes roasted'],
  'uovo sodo':['egg hard boiled']
 };
 return aliases[normalized]||[q];
}
function mapOFF(p){const z=p.nutriments||{},x=blank();const pairs={kcal:['energy-kcal_100g','energy-kcal'],protein:['proteins_100g'],carbs:['carbohydrates_100g'],fat:['fat_100g'],fiber:['fiber_100g'],saturatedFat:['saturated-fat_100g'],sugars:['sugars_100g'],sodium:['sodium_100g'],salt:['salt_100g'],zinc:['zinc_100g'],magnesium:['magnesium_100g'],calcium:['calcium_100g'],iron:['iron_100g'],potassium:['potassium_100g'],phosphorus:['phosphorus_100g'],vitaminC:['vitamin-c_100g'],vitaminD:['vitamin-d_100g'],vitaminB12:['vitamin-b12_100g'],vitaminA:['vitamin-a_100g'],vitaminE:['vitamin-e_100g'],vitaminK:['vitamin-k_100g'],folate:['folates_100g'],copper:['copper_100g'],selenium:['selenium_100g'],manganese:['manganese_100g']};Object.entries(pairs).forEach(([k,keys])=>{for(const key of keys){if(z[key]!=null){let v=Number(z[key]);if(k==='sodium')v*=1000;x[k]=v;break}}});if(x.kcal==null&&z['energy-kj_100g'])x.kcal=Number(z['energy-kj_100g'])/4.184;return {name:p.product_name_it||p.product_name||p.generic_name||'Prodotto senza nome',nutrients:x,source:'Open Food Facts',id:'off-'+p.code}}
function isCompositeMeal(text){
 const q=text.toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 return /\b(pasta|spaghetti|penne|fusilli|rigatoni|maccheroni|riso|risotto|arista|lonza|maiale|pollo)\b/.test(q) && /\b(al|alla|allo|con|e|in|con poco|con tanto|con abbondante)\b|pomodor|sugo|passata|pesto|parmigian|grana|formagg|patat|arrosto|in bianco/.test(q);
}
async function searchFood(q){
 if(isCompositeMeal(q)){
  $('searchResults').innerHTML='<div class="status-msg recipe-hint"><strong>Questo sembra un piatto composto.</strong><br>Per evitare di proporti confezioni di sugo al posto della ricetta, usa “Crea ricetta dal testo”. La ricetta verrà scomposta in ingredienti e potrai controllare le quantità.</div>';
  return;
 }
 $('searchResults').innerHTML='<div class="status-msg">Ricerca in corso nei database…</div>';
 const results=[];
 try{
  const r=await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=8&fields=code,product_name,product_name_it,generic_name,nutriments,brands`);
  if(r.ok){const d=await r.json();(d.products||[]).filter(p=>p.product_name||p.product_name_it).forEach(p=>results.push(mapOFF(p)))}
 }catch(e){}
 const key=state.usdaKey||'DEMO_KEY';
 for(const term of queryVariants(q).slice(0,2)){
  try{
   const r=await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(key)}&query=${encodeURIComponent(term)}&pageSize=12&dataType=Foundation,SR%20Legacy,Survey%20(FNDDS)`);
   if(r.ok){const d=await r.json();(d.foods||[]).forEach(f=>results.push(mapUSDA(f)))}
   else if(r.status===429){$('searchResults').innerHTML='<div class="status-msg error">Limite temporaneo della banca dati USDA raggiunto. Riprova più tardi o configura una chiave API personale gratuita nelle impostazioni.</div>';return;}
  }catch(e){}
 }
 const seen=new Set();
 const unique=results.filter(f=>{const k=(f.id||f.name).toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
 unique.sort((a,b)=>{const score=f=>(f.nutrients.kcal!=null?2:0)+(f.nutrients.protein!=null?1:0)+(f.nutrients.carbs!=null?1:0)+(f.nutrients.fat!=null?1:0)+(Object.values(f.nutrients).filter(v=>v!=null).length/100);return score(b)-score(a)});
 $('searchResults').innerHTML=unique.length?unique.slice(0,16).map((f,i)=>{const have=Object.values(f.nutrients).filter(v=>v!=null).length;const macros=['kcal','protein','carbs','fat','fiber'].filter(k=>f.nutrients[k]!=null).length;return `<div class="result-item"><div><strong>${esc(f.name)}</strong><small>${esc(f.source)} · ${macros}/5 valori base · ${have}/${Object.keys(blank()).length} nutrienti disponibili per 100 g</small></div><button data-result="${i}">Seleziona</button></div>`}).join(''):'<div class="status-msg">Nessun risultato affidabile trovato per “'+esc(q)+'”.</div>';
 window.searchResults=unique;$('searchResults').querySelectorAll('[data-result]').forEach(b=>b.addEventListener('click',()=>openFood(unique[Number(b.dataset.result)])));
}
function openFood(food){state.selected=food;$('modalFoodName').textContent=food.name;const available=Object.values(food.nutrients).filter(v=>v!=null).length;const base=['kcal','protein','carbs','fat','fiber'].filter(k=>food.nutrients[k]!=null).length;$('modalFoodSource').textContent='Fonte: '+food.source+' · per 100 g · '+base+'/5 valori base e '+available+'/'+Object.keys(blank()).length+' nutrienti disponibili. I dati mancanti resteranno segnalati, non saranno considerati zero.';$('gramsInput').value=100;updatePreview();$('foodModal').classList.remove('hidden')}
function updatePreview(){if(!state.selected)return;const f=state.selected.nutrients,g=Math.max(0,Number($('gramsInput').value)||0)/100;const keys=[['Energia','kcal','kcal'],['Proteine','protein','g'],['Carboidrati','carbs','g'],['Grassi','fat','g'],['Fibre','fiber','g'],...nutrientDefs.map(([l,k,u])=>[l,k,u])];$('nutrientPreview').innerHTML=keys.map(([l,k,u])=>`${l}: <b>${f[k]==null?'dato non disponibile':n(f[k]*g,2)+' '+u}</b>`).join('　·　')}
function addSelected(){const grams=Number($('gramsInput').value);if(!grams||grams<=0||grams>5000){alert('Inserisci una quantità valida tra 1 e 5000 grammi.');return}state.foods.push({...state.selected,grams,meal:$('mealSelect').value,addedAt:Date.now()});$('foodModal').classList.add('hidden');state.selected=null;render()}
async function lookupBarcode(code){$('searchResults').innerHTML='<div class="status-msg">Ricerca codice a barre…</div>';try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json`);const d=await r.json();if(d.status===1)openFood(mapOFF(d.product));else $('searchResults').innerHTML='<div class="status-msg">Prodotto non trovato nel database.</div>'}catch(e){$('searchResults').innerHTML='<div class="status-msg error">Errore di connessione. Riprova.</div>'}}

// Compositore ricette: regole locali trasparenti + valori ingredienti USDA.
// Non è un modello AI generativo: copre esplicitamente le preparazioni riconosciute.
let recipeDraft=[];let recipeOriginal='';
function inferRecipe(text){
 const q=text.toLocaleLowerCase('it-IT').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
 const rows=[];
 const add=(name,query,grams,role)=>rows.push({name,query,grams,role,food:null});
 const amount=(re,def)=>{const m=q.match(re);return m?Number(m[1].replace(',','.')):def};
 const explicit=(kind)=>{const a=amount(new RegExp('(\\d+(?:[.,]\\d+)?)\\s*g\\s*(?:di\\s*)?(?:'+kind+')'),null);if(a!=null)return a;return amount(new RegExp('(?:'+kind+')\\s*(?:di\\s*)?(\\d+(?:[.,]\\d+)?)\\s*g'),null)};
 const explicitPasta=explicit('pasta|spaghetti|penne|fusilli|rigatoni|maccheroni');
 const explicitRice=explicit('riso');
 const explicitTomato=explicit('pomodoro|passata|sugo');
 const explicitOil=explicit('olio');
 const explicitPesto=explicit('pesto');
 const explicitCheese=explicit('parmigiano|grana|formaggio');
 const qty=(found,def)=>found==null?def:found;
 const little=/pochissimo|pochissima|appena|poco|poca|leggero|leggera|leggerissimo|leggerissima/.test(q);
 const much=/tanto|tanta|abbondante|molto|molta/.test(q);
 if(/\b(pasta|spaghetti|penne|fusilli|rigatoni|maccheroni)\b/.test(q)){
  // Quantità esplicita rispettata; altrimenti porzione standard di pasta SECCA.
  add('Pasta secca','spaghetti dry enriched',explicitPasta??80,'base');
  if(/pomodor|sugo|passata/.test(q)) add('Pomodoro / passata','tomato sauce canned',qty(explicitTomato,little?30:much?150:80),'condiment');
  if(/pesto/.test(q)) add('Pesto','pesto sauce',qty(explicitPesto,little?15:much?50:30),'condiment');
  if(/parmigian|grana|formagg/.test(q)) add('Formaggio grattugiato','parmesan cheese grated',qty(explicitCheese,little?5:10),'condiment');
  if(!/senza\s+olio|senza\s+condimento|no\s+olio/.test(q)) add('Olio extravergine (stima)','olive oil',qty(explicitOil,little?5:7),'condiment');
 }else if(/\b(riso|risotto)\b/.test(q)){
  add('Riso secco','white rice raw enriched',explicitRice??80,'base');
  if(/pomodor|sugo|passata/.test(q))add('Pomodoro / passata','tomato sauce canned',little?30:much?150:80,'condiment');
  if(!/senza\s+olio/.test(q))add('Olio extravergine (stima)','olive oil',little?5:7,'condiment');
 }else if(/\b(arista|lonza|maiale)\b/.test(q)){
  add('Arista / lonza di maiale arrosto','pork loin roasted',amount(/(\d+(?:[.,]\d+)?)\s*g\s*(?:di\s*)?(?:arista|lonza|maiale)/,150),'base');
  if(/patat/.test(q))add('Patate arrosto','potatoes roasted',amount(/(\d+(?:[.,]\d+)?)\s*g\s*(?:di\s*)?patate/,150),'side');
 }
 return rows;
}
async function fetchRecipeFood(query){
 const key=state.usdaKey||'DEMO_KEY';
 const alternatives={
  'spaghetti dry enriched':['spaghetti dry enriched','pasta dry enriched','macaroni dry enriched'],
  'tomato sauce canned':['tomato sauce canned','tomato sauce no salt added','tomatoes crushed canned'],
  'olive oil':['olive oil'],
  'parmesan cheese grated':['cheese parmesan grated'],
  'pesto sauce':['pesto sauce'],
  'white rice raw enriched':['rice white long grain raw enriched','white rice raw'],
  'pork loin roasted':['pork loin roasted'],
  'potatoes roasted':['potatoes roasted']
 };
 const terms=alternatives[query]||[query];
 let candidates=[];
 for(const term of terms){
  try{
   const r=await fetch(`https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(key)}&query=${encodeURIComponent(term)}&pageSize=20&dataType=Foundation,SR%20Legacy,Survey%20(FNDDS)`);
   if(r.status===429)throw new Error('RATE_LIMIT');
   if(!r.ok)continue;
   const d=await r.json();
   (d.foods||[]).forEach(raw=>{const food=mapUSDA(raw);if(food.nutrients.kcal!=null)candidates.push({food,raw,term})});
  }catch(e){if(e.message==='RATE_LIMIT')throw e;}
  if(candidates.length)break;
 }
 if(!candidates.length)return null;
 const tokens=query.toLowerCase().split(/\s+/).filter(t=>t.length>3);
 candidates.sort((a,b)=>{
  const rank=x=>{const name=(x.raw.description||'').toLowerCase();let s=Object.values(x.food.nutrients).filter(v=>v!=null).length/100;
   if(query==='olive oil')s+=/olive oil/.test(name)?20:-20;
   if(query==='spaghetti dry enriched')s+=(/spaghetti|pasta|macaroni/.test(name)?10:0)-(/cooked|boiled|prepared/.test(name)?12:0);
   if(query==='tomato sauce canned')s+=(/tomato sauce|tomatoes, canned|tomato puree/.test(name)?10:0)-(/pasta sauce|arrabbiata|marinara|pizza sauce/.test(name)?8:0);
   if(query==='pork loin roasted')s+=(/pork loin/.test(name)?10:0);
   if(query==='potatoes roasted')s+=(/potato/.test(name)?10:0);
   return s;};return rank(b)-rank(a);
 });
 return candidates[0].food;
}
async function startRecipe(){
 const text=$('foodSearch').value.trim();if(!text){$('recipeIntro').textContent='Scrivi prima il nome del piatto nel campo di ricerca.';$('recipeIngredients').innerHTML='';$('recipeModal').classList.remove('hidden');$('confirmRecipe').disabled=true;return}
 recipeOriginal=text;recipeDraft=inferRecipe(text);$('recipeTitle').textContent=text;$('recipeIntro').textContent='Sto interpretando il piatto e cercando i valori dei singoli ingredienti. Le quantità sono stime modificabili, non misurazioni.';$('recipeIngredients').innerHTML='<div class="status-msg">Ricerca ingredienti e valori nutrizionali…</div>';$('recipeQuality').textContent='';$('confirmRecipe').disabled=true;$('recipeModal').classList.remove('hidden');
 if(!recipeDraft.length){$('recipeIngredients').innerHTML='<div class="recipe-quality">Non riconosco ancora questa ricetta. In questa prima versione il compositore supporta piatti a base di pasta, riso e alcune preparazioni di maiale. Non verranno inventati valori.</div>';return}
 try{for(const item of recipeDraft)item.food=await fetchRecipeFood(item.query);renderRecipeDraft();}catch(e){$('recipeIngredients').innerHTML='<div class="status-msg error">Il database USDA ha temporaneamente raggiunto il limite di richieste. Attendi qualche minuto o inserisci una chiave API personale nelle impostazioni; la ricetta non è stata salvata.</div>';}
}
function renderRecipeDraft(){
 $('recipeIngredients').innerHTML=recipeDraft.map((x,i)=>`<div class="recipe-row"><div><strong>${esc(x.name)}</strong><small>${x.food?esc(x.food.name)+' · USDA':'Valori non reperiti: ingrediente da correggere'}</small></div><input type="number" min="1" max="2000" step="1" value="${x.grams}" data-recipe-grams="${i}" aria-label="Grammi ${esc(x.name)}"></div>`).join('');
 $('recipeIngredients').querySelectorAll('[data-recipe-grams]').forEach(el=>el.oninput=()=>{recipeDraft[Number(el.dataset.recipeGrams)].grams=Number(el.value)||0;updateRecipeQuality()});updateRecipeQuality();
}
function updateRecipeQuality(){const missing=recipeDraft.filter(x=>!x.food||!x.food.nutrients.kcal||!x.grams||x.grams<=0);const estimated=recipeDraft.filter(x=>x.role!=='base').length;$('recipeQuality').textContent=missing.length?`${missing.length} ingrediente/i senza valori affidabili o quantità valida. Correggi o riprova prima di aggiungere.`:`Quantità principali: ${recipeDraft.filter(x=>x.role==='base').map(x=>x.grams+' g').join(', ')}. Condimenti stimati: ${estimated}. Controlla le quantità: il testo non permette di conoscere i grammi reali.`;$('confirmRecipe').disabled=missing.length>0||!recipeDraft.length}
function confirmRecipe(){
 const valid=recipeDraft.filter(x=>x.food&&x.grams>0);if(valid.length!==recipeDraft.length||!valid.length)return;
 const totalGrams=valid.reduce((a,x)=>a+x.grams,0);const total=blank();Object.keys(total).forEach(k=>{const values=valid.filter(x=>x.food.nutrients[k]!=null);total[k]=values.length===valid.length?values.reduce((a,x)=>a+x.food.nutrients[k]*x.grams/100,0):null});
 const per100={};Object.keys(total).forEach(k=>per100[k]=total[k]==null?null:total[k]*100/totalGrams);
 state.foods.push({name:recipeOriginal,grams:totalGrams,nutrients:per100,source:'Ricetta composta · ingredienti USDA; quantità stimate e modificabili',ingredients:valid.map(x=>({name:x.name,grams:x.grams,source:x.food.source})),meal:$('recipeMeal').value,addedAt:Date.now()});$('recipeModal').classList.add('hidden');render();
}

function tab(name){document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));['search','barcode','photo','voice'].forEach(t=>$(t+'Tab').classList.toggle('hidden',t!==name))}
$('datePicker').value=state.date;$('prevDay').onclick=()=>{const d=new Date(state.date+'T12:00:00');d.setDate(d.getDate()-1);changeDate(new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10))};$('nextDay').onclick=()=>{const d=new Date(state.date+'T12:00:00');d.setDate(d.getDate()+1);changeDate(new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10))};$('datePicker').onchange=e=>changeDate(e.target.value);$('exportCsv').onclick=exportCSV;$('searchBtn').onclick=()=>{const q=$('foodSearch').value.trim();if(q)searchFood(q)};$('foodSearch').addEventListener('keydown',e=>{if(e.key==='Enter')$('searchBtn').click()});document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>tab(b.dataset.tab));$('addFoodTop').onclick=()=>$('addPanel').scrollIntoView({behavior:'smooth'});$('recipeFromText').onclick=startRecipe;$('closeRecipe').onclick=()=>$('recipeModal').classList.add('hidden');$('confirmRecipe').onclick=confirmRecipe;$('gramsInput').oninput=updatePreview;$('confirmAdd').onclick=addSelected;$('closeModal').onclick=()=>$('foodModal').classList.add('hidden');$('settingsBtn').onclick=()=>$('settingsModal').classList.remove('hidden');$('closeSettings').onclick=()=>$('settingsModal').classList.add('hidden');$('goalInput').value=state.goal;$('usdaKey').value=state.usdaKey==='DEMO_KEY'?'':state.usdaKey;$('saveSettings').onclick=()=>{state.goal=Number($('goalInput').value)||2000;state.usdaKey=$('usdaKey').value.trim()||'DEMO_KEY';render();$('settingsModal').classList.add('hidden')};$('clearDay').onclick=()=>{if(confirm('Vuoi cancellare tutti gli alimenti registrati oggi?')){state.foods=[];render();$('settingsModal').classList.add('hidden')}};$('lookupBarcode').onclick=()=>lookupBarcode($('barcodeInput').value.trim());$('barcodeInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('lookupBarcode').click()});
$('mealPhoto').onchange=e=>{const file=e.target.files[0];if(!file)return;const url=URL.createObjectURL(file);$('photoPreview').innerHTML=`<img src="${url}" alt="Foto del pasto selezionata">`};
$('voiceBtn').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('voiceStatus').textContent='La dettatura non è supportata da questo browser. Puoi usare la ricerca testuale.';return}const rec=new SR();rec.lang='it-IT';rec.onresult=e=>{const said=e.results[0][0].transcript;$('foodSearch').value=said;tab('search');$('voiceStatus').textContent='Hai detto: '+said;$('searchBtn').click()};rec.onerror=()=>{$('voiceStatus').textContent='Non è stato possibile acquisire la voce. Riprova.'};rec.start();$('voiceStatus').textContent='Ti ascolto…'};
let scannerInstance=null;$('startScan').onclick=async()=>{if(scannerInstance){scannerInstance.stop().catch(()=>{});scannerInstance=null;$('startScan').textContent='Attiva fotocamera';return}try{if(!window.Html5Qrcode){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}scannerInstance=new Html5Qrcode('scanner');await scannerInstance.start({facingMode:'environment'},{fps:10,qrbox:{width:230,height:130},formatsToSupport:[Html5QrcodeSupportedFormats.EAN_13,Html5QrcodeSupportedFormats.EAN_8,Html5QrcodeSupportedFormats.UPC_A,Html5QrcodeSupportedFormats.UPC_E]},code=>{scannerInstance.stop().catch(()=>{});scannerInstance=null;$('startScan').textContent='Attiva fotocamera';lookupBarcode(code)},()=>{});$('startScan').textContent='Ferma fotocamera'}catch(e){$('searchResults').innerHTML='<div class="status-msg error">Fotocamera non disponibile. Inserisci il codice manualmente.</div>'}};
load();render();
