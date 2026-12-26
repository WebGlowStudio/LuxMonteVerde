(function(){
  var burger=document.getElementById('burger'), nav=document.getElementById('nav');
  function setMenu(open){
    nav.classList.toggle('open',open);
    burger.setAttribute('aria-expanded', open?'true':'false');
    burger.setAttribute('aria-label', open?'Zatvori meni':'Otvori meni');
  }
  burger.addEventListener('click', function(){ setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function(e){ if(e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && nav.classList.contains('open')){ setMenu(false); burger.focus(); } });
  window.addEventListener('resize', function(){ if(window.innerWidth>900) setMenu(false); });

  var MIN=new Date(2026,11,26), MAX=new Date(2027,11,31);
  var today=new Date(); today.setHours(0,0,0,0);
  if(today>MIN) MIN=today;
  var view=new Date(MIN.getFullYear(), MIN.getMonth(), 1);
  var months=['Januar','Februar','Mart','April','Maj','Jun','Jul','Avgust','Septembar','Oktobar','Novembar','Decembar'];
  var dows=['Pon','Uto','Sre','Čet','Pet','Sub','Ned'];
  var grid=document.getElementById('cal-grid'), label=document.getElementById('cal-month');
  var prev=document.getElementById('cal-prev'), next=document.getElementById('cal-next');
  var start=null, end=null;
  var fIn=document.getElementById('f-in'), fOut=document.getElementById('f-out');
  function key(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function fmt(d){return d?d.getDate()+'. '+(d.getMonth()+1)+'. '+d.getFullYear()+'.':'nije izabran';}
  function parse(s){if(!s)return null;var p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2]);}
  function render(){
    label.textContent=months[view.getMonth()]+' '+view.getFullYear()+'.';
    prev.disabled=(view.getFullYear()===MIN.getFullYear()&&view.getMonth()===MIN.getMonth());
    next.disabled=(view.getFullYear()===MAX.getFullYear()&&view.getMonth()===MAX.getMonth());
    grid.innerHTML='';
    dows.forEach(function(d){var s=document.createElement('span');s.className='dow';s.textContent=d;s.setAttribute('aria-hidden','true');grid.appendChild(s);});
    var first=new Date(view.getFullYear(),view.getMonth(),1);
    var off=(first.getDay()+6)%7;
    for(var i=0;i<off;i++){var e=document.createElement('button');e.type='button';e.className='empty';e.disabled=true;e.tabIndex=-1;e.setAttribute('aria-hidden','true');grid.appendChild(e);}
    var days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
    for(var d=1;d<=days;d++){
      var dt=new Date(view.getFullYear(),view.getMonth(),d);
      var b=document.createElement('button');b.type='button';b.textContent=String(d);b.dataset.date=key(dt);
      b.setAttribute('aria-label', d+'. '+months[view.getMonth()].toLowerCase()+' '+view.getFullYear()+'.');
      if(dt<MIN||dt>MAX){b.disabled=true;}
      if(+dt===+today) b.classList.add('today');
      if((start&&+dt===+start)||(end&&+dt===+end)){b.classList.add('sel');b.setAttribute('aria-pressed','true');}
      else if(start&&end&&dt>start&&dt<end){b.classList.add('in-range');}
      grid.appendChild(b);
    }
  }
  function sync(){
    document.getElementById('sum-in').textContent=fmt(start);
    document.getElementById('sum-out').textContent=fmt(end);
    document.getElementById('sum-n').textContent=(start&&end)?Math.round((end-start)/86400000):0;
    fIn.value=start?key(start):'';
    fOut.value=end?key(end):'';
  }
  grid.addEventListener('click', function(e){
    var b=e.target.closest('button[data-date]'); if(!b||b.disabled) return;
    var d=parse(b.dataset.date);
    if(!start || (start&&end)){ start=d; end=null; }
    else if(d>start){ end=d; }
    else { start=d; end=null; }
    render(); sync();
  });
  prev.addEventListener('click', function(){ view=new Date(view.getFullYear(), view.getMonth()-1, 1); render(); });
  next.addEventListener('click', function(){ view=new Date(view.getFullYear(), view.getMonth()+1, 1); render(); });
  function fromForm(){
    var a=parse(fIn.value), b=parse(fOut.value);
    start=a; end=(a&&b&&b>a)?b:null;
    if(a) view=new Date(a.getFullYear(), a.getMonth(), 1);
    render();
    document.getElementById('sum-in').textContent=fmt(start);
    document.getElementById('sum-out').textContent=fmt(end);
    document.getElementById('sum-n').textContent=(start&&end)?Math.round((end-start)/86400000):0;
  }
  fIn.addEventListener('change', fromForm);
  fOut.addEventListener('change', fromForm);
  render(); sync();

  var form=document.getElementById('upit');
  var out=document.getElementById('poruka');
  var note=document.getElementById('f-note');
  function dmy(d){return d?d.getDate()+'. '+(d.getMonth()+1)+'. '+d.getFullYear()+'.':'';}
  function build(){
    var apt=(form.querySelector('input[name="apartman"]:checked')||{}).value||'Apartman 1';
    var gosti=document.getElementById('f-gosti').value||'2';
    var ime=(document.getElementById('f-ime').value||'').trim();
    if(!start||!end){ note.textContent='Izaberite datum dolaska i datum odlaska u kalendaru.'; return ''; }
    if(end<=start){ note.textContent='Datum odlaska mora biti posle datuma dolaska.'; return ''; }
    var nights=Math.round((end-start)/86400000);
    var lines=['Upit za direktnu rezervaciju – MonteVerde, Apartmani Vojinović'];
    if(ime) lines.push('Ime: '+ime);
    lines.push('Apartman: '+apt);
    lines.push('Dolazak: '+dmy(start));
    lines.push('Odlazak: '+dmy(end));
    lines.push('Broj noćenja: '+nights);
    lines.push('Broj gostiju: '+gosti);
    lines.push('Molim potvrdu dostupnosti.');
    return lines.join('\n');
  }
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var text=build();
    if(!text) return;
    out.value=text;
    note.textContent='Poruka je spremna. Kopirajte je i pošaljite na Instagram @lux_monteverde.';
  });
  document.getElementById('copy-msg').addEventListener('click', function(){
    var text=out.value || build();
    if(!text){ return; }
    out.value=text;
    function ok(){ note.textContent='Poruka je kopirana.'; }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(ok).catch(function(){ out.select(); document.execCommand('copy'); ok(); });
    } else {
      out.select(); document.execCommand('copy'); ok();
    }
  });
})();
