let T = [], t = [];

document.getElementById("simForm").addEventListener("submit", function (e) {
  e.preventDefault();

  // Leer los valores ingresados
  const C = parseFloat(document.getElementById("C").value);
  const Tamb = parseFloat(document.getElementById("Tamb").value);
  const T0 = parseFloat(document.getElementById("T0").value);
  const Pmin = parseFloat(document.getElementById("Pmin").value);
  const Pmax = parseFloat(document.getElementById("Pmax").value);
  const h = parseFloat(document.getElementById("h").value);
  const tiempoTotal = parseFloat(document.getElementById("tiempoTotal").value);
  const dt = parseFloat(document.getElementById("dt").value);
  const tipoCarga = document.getElementById("tipoCarga").value;

  const pasos = Math.floor(tiempoTotal / dt);
  T = [T0];
  t = [0];

  function potencia(tiempo) {
    if (tipoCarga === "oscilatoria") {
      return Pmin + (Pmax - Pmin) * (Math.sin(tiempo / 10) + 1) / 2;
    } else if (tipoCarga === "constante") {
      return (Pmin + Pmax) / 2;
    } else {
      return Pmin + Math.random() * (Pmax - Pmin);
    }
  }

  // Simulación usando método de Euler
  for (let i = 1; i <= pasos; i++) {
    let tiempo = i * dt;
    t.push(tiempo);
    let P = potencia(tiempo);
    let dTdt = (P - h * (T[i - 1] - Tamb)) / C;
    T.push(T[i - 1] + dTdt * dt);
  }

  // Estadísticas
  const Tmax = Math.max(...T).toFixed(2);
  const Tmin = Math.min(...T).toFixed(2);
  const Tavg = (T.reduce((a, b) => a + b, 0) / T.length).toFixed(2);
  document.getElementById("stats").innerText = `Máx: ${Tmax}°C | Mín: ${Tmin}°C | Prom: ${Tavg}°C`;

  // Gráfico con Chart.js
  const ctx = document.getElementById("grafica").getContext("2d");
  if (window.graficaSimulacion) window.graficaSimulacion.destroy();
  window.graficaSimulacion = new Chart(ctx, {
    type: 'line',
    data: {
      labels: t,
      datasets: [{
        label: 'Temperatura (°C)',
        data: T,
        borderColor: 'red',
        fill: false,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      scales: {
        x: { title: { display: true, text: 'Tiempo (s)' } },
        y: { title: { display: true, text: 'Temperatura (°C)' } }
      }
    }
  });
});

// Exportar a CSV
document.getElementById("descargarCSV").addEventListener("click", function () {
  if (T.length === 0 || t.length === 0) {
    alert("Primero debes ejecutar la simulación.");
    return;
  }

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Tiempo (s),Temperatura (°C)\n";

  for (let i = 0; i < t.length; i++) {
    csvContent += `${t[i]},${T[i].toFixed(2)}\n`;
  }

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "simulacion_temperatura.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});
