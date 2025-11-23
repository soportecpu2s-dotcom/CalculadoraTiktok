document.addEventListener("DOMContentLoaded", () => {
    const btnCalcular = document.getElementById("btnCalcular");
    if (btnCalcular) {
        btnCalcular.addEventListener("click", calcular);
    }

    // Add enter key support for inputs
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                calcular();
            }
        });
    });
});

function calcular() {
    const costoProducto = parseFloat(document.getElementById("costoProducto").value) || 0;
    const costoEmbalaje = parseFloat(document.getElementById("costoEmbalaje").value) || 0;
    const precioVenta = parseFloat(document.getElementById("precioVenta").value) || 0;
    const comisionVentaPct = parseFloat(document.getElementById("comisionVenta").value) || 0;
    const ivaPct = parseFloat(document.getElementById("iva").value) || 0;
    const isrPct = parseFloat(document.getElementById("isr").value) || 0;
    const comisionServicio = parseFloat(document.getElementById("comisionServicio").value) || 0;
    const envio = parseFloat(document.getElementById("envio").value) || 0;
    const envioCubierto = document.getElementById("envioCubierto").checked;
    const descuentoCampaña = parseFloat(document.getElementById("descuentoCampaña").value) || 0;

    const escenarios = [
        { nombre: "Campaña 10%", descuento: 10 },
        { nombre: "Campaña 15%", descuento: 15 },
        { nombre: "Precio original", descuento: descuentoCampaña }
    ];

    let mejoresGanancia = -Infinity;

    // First pass to find best scenario
    escenarios.forEach(esc => {
        const precioFinal = precioVenta * (1 - esc.descuento / 100);
        const comisionVenta = precioFinal * (comisionVentaPct / 100);
        const iva = comisionVenta * (ivaPct / 100);
        const isr = comisionVenta * (isrPct / 100);
        const envioReal = envioCubierto ? 0 : envio;
        const costoTotal = costoProducto + costoEmbalaje + envioReal + comisionVenta + iva + isr + comisionServicio;
        const ganancia = precioFinal - costoTotal;
        if (ganancia > mejoresGanancia) mejoresGanancia = ganancia;
    });

    let html = "";
    escenarios.forEach(esc => {
        const precioFinal = precioVenta * (1 - esc.descuento / 100);
        const comisionVenta = precioFinal * (comisionVentaPct / 100);
        const iva = comisionVenta * (ivaPct / 100);
        const isr = comisionVenta * (isrPct / 100);
        const envioReal = envioCubierto ? 0 : envio;
        const costoTotal = costoProducto + costoEmbalaje + envioReal + comisionVenta + iva + isr + comisionServicio;
        const ganancia = precioFinal - costoTotal;
        const gananciaPct = costoTotal > 0 ? (ganancia / costoTotal) * 100 : 0;

        // Determine if this is the best scenario (handling potential float precision issues)
        const isBest = Math.abs(ganancia - mejoresGanancia) < 0.01 && ganancia !== -Infinity;
        const clase = isBest ? "result-box highlight" : "result-box";

        html += `<div class="${clase}">
      <h3>${esc.nombre}</h3>
      <p>Precio final: <span>$${precioFinal.toFixed(2)}</span></p>
      <p>Comisión venta: <span>$${comisionVenta.toFixed(2)}</span></p>
      <p>IVA: <span>$${iva.toFixed(2)}</span></p>
      <p>ISR: <span>$${isr.toFixed(2)}</span></p>
      <p>Comisión servicio: <span>$${comisionServicio.toFixed(2)}</span></p>
      <p>Envío: <span>$${envioReal.toFixed(2)}</span></p>
      <p>Costo total: <span>$${costoTotal.toFixed(2)}</span></p>
      <p class="ganancia-neta">Ganancia: <span>$${ganancia.toFixed(2)}</span></p>
      <p>Margen: <span>${gananciaPct.toFixed(2)}%</span></p>
    </div>`;
    });

    document.getElementById("resultados").innerHTML = html;

    // Desglose final (Detailed Breakdown)
    // We'll use the "Precio original" scenario (or the user defined campaign discount) for the detailed table
    // Or simply show the breakdown for the current inputs as defined by the user

    const precioFinal = precioVenta * (1 - descuentoCampaña / 100);
    const comisionVenta = precioFinal * (comisionVentaPct / 100);
    const iva = comisionVenta * (ivaPct / 100);
    const isr = comisionVenta * (isrPct / 100);
    const envioReal = envioCubierto ? 0 : envio;
    const costoTotal = costoProducto + costoEmbalaje + envioReal + comisionVenta + iva + isr + comisionServicio;
    const ganancia = precioFinal - costoTotal;

    const desgloseHTML = `
    <h2>Desglose Final (Configuración Actual)</h2>
    <table>
      <thead>
        <tr>
          <th>Concepto</th>
          <th>Monto ($)</th>
          <th>Detalles</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Precio de Venta Base</td>
          <td>$${precioVenta.toFixed(2)}</td>
          <td>Precio de lista</td>
        </tr>
        <tr>
          <td>Descuento (${descuentoCampaña}%)</td>
          <td>-$${(precioVenta * (descuentoCampaña / 100)).toFixed(2)}</td>
          <td>Descuento aplicado</td>
        </tr>
        <tr>
          <td><strong>Precio Final</strong></td>
          <td><strong>$${precioFinal.toFixed(2)}</strong></td>
          <td>Precio al cliente</td>
        </tr>
        <tr>
          <td>Costo Producto + Embalaje</td>
          <td>-$${(costoProducto + costoEmbalaje).toFixed(2)}</td>
          <td>Costo directo</td>
        </tr>
        <tr>
          <td>Envío</td>
          <td>-$${envioReal.toFixed(2)}</td>
          <td>${envioCubierto ? 'Cubierto por TikTok' : 'Pagado por vendedor'}</td>
        </tr>
        <tr>
          <td>Comisiones e Impuestos</td>
          <td>-$${(comisionVenta + iva + isr + comisionServicio).toFixed(2)}</td>
          <td>Comisión (${comisionVentaPct}%) + IVA + ISR + Fija</td>
        </tr>
        <tr>
          <td><strong>Ganancia Neta</strong></td>
          <td><strong style="color: var(--accent-color)">$${ganancia.toFixed(2)}</strong></td>
          <td>Utilidad final</td>
        </tr>
      </tbody>
    </table>
  `;

    document.getElementById("desglose").innerHTML = desgloseHTML;
}
