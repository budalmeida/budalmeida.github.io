/* BioInsight — gráfico de dispersão (medido) com linha (modelo), em SVG puro.
   Sem biblioteca externa, para funcionar offline e por duplo clique. */

var BioInsight = window.BioInsight || {};

(function () {
  var NS = "http://www.w3.org/2000/svg";
  var el = function (nome, attrs, texto) {
    var e = document.createElementNS(NS, nome);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (texto !== undefined) e.textContent = texto;
    return e;
  };

  /* Marcas "redondas" de eixo entre 0 e max. */
  var marcas = function (max) {
    if (!(max > 0)) return [0, 1];
    var bruto = max / 4, pot = Math.pow(10, Math.floor(Math.log10(bruto))), n = bruto / pot;
    var passo = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pot, saida = [];
    for (var v = 0; v <= max + passo * 0.999; v += passo) saida.push(Math.round(v / passo) * passo);
    return saida;
  };

  /* opcoes: { titulo, unidade, cor, medido: {t, y}, modelo: {t, y} } */
  BioInsight.grafico = function (container, o) {
    var L = 640, A = 300, m = { e: 52, d: 14, t: 14, b: 40 };
    var tMax = Math.max.apply(null, o.medido.t.concat(o.modelo.t));
    var yMarcas = marcas(Math.max.apply(null, o.medido.y.concat(o.modelo.y)));
    var tMarcas = marcas(tMax), yTeto = yMarcas[yMarcas.length - 1], tTeto = Math.max(tMax, tMarcas[tMarcas.length - 2] || tMax);
    var x = function (t) { return m.e + (L - m.e - m.d) * t / tTeto; };
    var y = function (v) { return A - m.b - (A - m.t - m.b) * v / yTeto; };
    var num = function (v) { return Number(v).toLocaleString("pt-BR", { maximumSignificantDigits: 3 }); };

    var svg = el("svg", { viewBox: "0 0 " + L + " " + A, role: "img", "aria-label": o.titulo + ": medido e modelo ao longo do tempo" });
    yMarcas.forEach(function (v) {
      svg.appendChild(el("line", { x1: m.e, x2: L - m.d, y1: y(v), y2: y(v), "class": "g-grade" }));
      svg.appendChild(el("text", { x: m.e - 8, y: y(v) + 4, "text-anchor": "end", "class": "g-rotulo" }, num(v)));
    });
    tMarcas.forEach(function (v) {
      if (v > tTeto) return;
      svg.appendChild(el("text", { x: x(v), y: A - m.b + 18, "text-anchor": "middle", "class": "g-rotulo" }, num(v)));
    });
    svg.appendChild(el("line", { x1: m.e, x2: L - m.d, y1: y(0), y2: y(0), "class": "g-eixo" }));
    svg.appendChild(el("text", { x: (m.e + L - m.d) / 2, y: A - 4, "text-anchor": "middle", "class": "g-rotulo" }, o.eixoX || "tempo (h)"));

    var caminho = o.modelo.t.map(function (t, i) { return (i ? "L" : "M") + x(t).toFixed(1) + " " + y(o.modelo.y[i]).toFixed(1); }).join(" ");
    svg.appendChild(el("path", { d: caminho, fill: "none", stroke: o.cor, "stroke-width": 2.5, "stroke-linejoin": "round" }));
    o.medido.t.forEach(function (t, i) {
      var c = el("circle", { cx: x(t), cy: y(o.medido.y[i]), r: 4, fill: "#fff", stroke: o.cor, "stroke-width": 2 });
      c.appendChild(el("title", {}, num(t) + (o.eixoX ? "" : " h") + ": " + num(o.medido.y[i]) + " " + o.unidade));
      svg.appendChild(c);
    });

    var figura = document.createElement("figure");
    figura.className = "grafico";
    var legenda = document.createElement("figcaption");
    legenda.innerHTML = "<strong></strong><span><i class='g-ponto'></i>medido</span><span><i class='g-linha'></i>modelo</span>";
    legenda.querySelector("strong").textContent = o.titulo + " (" + o.unidade + ")";
    legenda.style.setProperty("--cor-serie", o.cor);
    figura.appendChild(legenda);
    figura.appendChild(svg);
    container.appendChild(figura);
  };
})();
