(function(){
  const form = document.getElementById('evalForm');
  const resetBtn = document.getElementById('resetBtn');
  const uSpan = document.getElementById('uScore');
  const rSpan = document.getElementById('rScore');
  const mSpan = document.getElementById('mScore');
  const finalSpan = document.getElementById('finalScore');
  const statusBadge = document.getElementById('statusBadge');
  const recommendations = document.getElementById('recommendations');
  const historyTableBody = document.querySelector('#historyTable tbody');

  const wU = 0.4, wR = 0.3, wM = 0.3;

  const ctx = document.getElementById('barChart').getContext('2d');
  const barChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Usabilidad','Rendimiento','Fiabilidad'],
      datasets: [{label:'Puntuación (0-5)', data:[0,0,0], backgroundColor:['#0b63b8','#0ea5a4','#f5c542']}]
    },
    options: {scales:{y:{beginAtZero:true, max:5}}}
  });

  function calcUsability(sec){
    if(sec < 60) return 5;
    if(sec < 90) return 4;
    if(sec < 120) return 3;
    if(sec < 180) return 2;
    return 1;
  }
  function calcPerformance(score){
    if(score >= 90) return 5;
    if(score >= 70) return 4;
    if(score >= 50) return 3;
    if(score >= 30) return 2;
    return 1;
  }
  function calcReliability(broken){
    if(broken <= 0) return 5;
    if(broken == 1) return 4;
    if(broken == 2) return 3;
    if(broken <= 4) return 2;
    return 1;
  }

  function renderBadge(final){
    let el = document.createElement('span');
    if(final >= 4.2){
      el.innerHTML = '<span class="badge bg-success">Excelente</span>';
    } else if(final >= 3.0){
      el.innerHTML = '<span class="badge bg-warning text-dark">Aceptable</span>';
    } else {
      el.innerHTML = '<span class="badge bg-danger">Baja calidad</span>';
    }
    statusBadge.innerHTML = '';
    statusBadge.appendChild(el);
  }

  function makeRecommendations(u,r,m){
    let recs = [];
    if(u < 4) recs.push('Mejorar la usabilidad: simplificar flujo de inscripción y optimizar UX móvil.');
    if(r < 4) recs.push('Optimizar rendimiento: reducir recursos, usar caching y optimizar imágenes.');
    if(m < 4) recs.push('Revisar enlaces y procesos para mejorar la fiabilidad del sistema.');
    if(recs.length === 0) recs.push('Mantener las buenas prácticas actuales y monitoreo continuo.');
    recommendations.innerHTML = '<h6>Recomendaciones</h6><ul>' + recs.map(x => '<li>'+x+'</li>').join('') + '</ul>';
  }

  function saveHistory(entry){
    let hist = JSON.parse(localStorage.getItem('eval_history') || '[]');
    hist.unshift(entry);
    if(hist.length > 30) hist.pop();
    localStorage.setItem('eval_history', JSON.stringify(hist));
    renderHistory();
  }
  function renderHistory(){
    let hist = JSON.parse(localStorage.getItem('eval_history') || '[]');
    historyTableBody.innerHTML = '';
    hist.forEach((h,i)=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${i+1}</td><td>${h.u}</td><td>${h.r}</td><td>${h.m}</td><td>${h.final}</td>`;
      historyTableBody.appendChild(tr);
    });
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const time = Number(document.getElementById('timeUsability').value) || 0;
    const pages = Number(document.getElementById('pageSpeed').value) || 0;
    const broken = Number(document.getElementById('brokenLinks').value) || 0;

    const u = calcUsability(time);
    const r = calcPerformance(pages);
    const m = calcReliability(broken);

    const final = Math.round(((u*wU)+(r*wR)+(m*wM)) * 100) / 100;

    uSpan.innerText = u.toFixed(1);
    rSpan.innerText = r.toFixed(1);
    mSpan.innerText = m.toFixed(1);
    finalSpan.innerText = final.toFixed(2) + ' / 5';

    barChart.data.datasets[0].data = [u, r, m];
    barChart.update();

    renderBadge(final);
    makeRecommendations(u,r,m);

    saveHistory({u,r,m,final, time, pages, broken, date: new Date().toISOString()});
  });

  resetBtn.addEventListener('click', function(){
    form.reset();
    uSpan.innerText = '-'; rSpan.innerText = '-'; mSpan.innerText = '-'; finalSpan.innerText = '-';
    recommendations.innerHTML = '';
    statusBadge.innerHTML = '';
  });

  renderHistory();
})();