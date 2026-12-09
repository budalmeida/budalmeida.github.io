/* BioInsight — ajuste cinético.
   Batelada: dX/dt = mu(S)·X ; dS/dt = -mu(S)·X / Yxs
     Monod:   mu = mumax·S / (Ks + S)
     Haldane: mu = mumax·S / (Ks + S + S²/KI)   (inibição por substrato)
   O ajuste é por mínimos quadrados sobre biomassa (em escala log) e substrato
   (normalizado pelo valor máximo) ao mesmo tempo. Os parâmetros são buscados em
   escala logarítmica, o que os mantém positivos. */

var BioInsight = window.BioInsight || {};

(function () {
  var C = {};

  C.mu = function (S, p) {
    if (S <= 0) return 0;
    var den = p.Ks + S;
    if (p.KI) den += S * S / p.KI;
    return p.mumax * S / den;
  };

  /* Integra por Runge-Kutta de 4ª ordem e devolve X e S nos tempos pedidos. */
  C.simular = function (p, tempos) {
    var X = p.X0, S = p.S0, t = tempos[0];
    var saida = { X: [X], S: [S] };
    var f = function (x, s) { var m = C.mu(s, p); return [m * x, -m * x / p.Yxs]; };
    for (var i = 1; i < tempos.length; i++) {
      var passos = Math.max(4, Math.ceil((tempos[i] - t) / 0.1));
      var dt = (tempos[i] - t) / passos;
      for (var k = 0; k < passos; k++) {
        var k1 = f(X, S);
        var k2 = f(X + dt / 2 * k1[0], S + dt / 2 * k1[1]);
        var k3 = f(X + dt / 2 * k2[0], S + dt / 2 * k2[1]);
        var k4 = f(X + dt * k3[0], S + dt * k3[1]);
        X += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
        S += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        if (S < 0) S = 0;
      }
      t = tempos[i];
      saida.X.push(X); saida.S.push(S);
    }
    return saida;
  };

  /* ---------- otimização genérica ---------- */

  /* Nelder-Mead: minimiza f(x) a partir de x0. */
  C.nelderMead = function (f, x0, opcoes) {
    var o = opcoes || {};
    var maxIter = o.maxIter || 3000, tol = o.tol || 1e-10, n = x0.length;
    var simplex = [{ x: x0.slice(), f: f(x0) }];
    for (var i = 0; i < n; i++) {
      var x = x0.slice();
      x[i] += (o.passo || 0.3);
      simplex.push({ x: x, f: f(x) });
    }
    var combinar = function (a, b, wa, wb) { return a.map(function (v, j) { return wa * v + wb * b[j]; }); };
    for (var it = 0; it < maxIter; it++) {
      simplex.sort(function (a, b) { return a.f - b.f; });
      if (Math.abs(simplex[n].f - simplex[0].f) <= tol * (Math.abs(simplex[0].f) + tol)) break;
      var c = new Array(n).fill(0);
      for (var s = 0; s < n; s++) for (var j = 0; j < n; j++) c[j] += simplex[s].x[j] / n;
      var pior = simplex[n];
      var xr = combinar(c, pior.x, 2, -1), fr = f(xr);
      if (fr < simplex[0].f) {
        var xe = combinar(c, pior.x, 3, -2), fe = f(xe);
        simplex[n] = fe < fr ? { x: xe, f: fe } : { x: xr, f: fr };
      } else if (fr < simplex[n - 1].f) {
        simplex[n] = { x: xr, f: fr };
      } else {
        var xc = combinar(c, pior.x, 0.5, 0.5), fc = f(xc);
        if (fc < pior.f) {
          simplex[n] = { x: xc, f: fc };
        } else {
          for (var q = 1; q <= n; q++) {
            simplex[q].x = combinar(simplex[0].x, simplex[q].x, 0.5, 0.5);
            simplex[q].f = f(simplex[q].x);
          }
        }
      }
    }
    simplex.sort(function (a, b) { return a.f - b.f; });
    return simplex[0];
  };

  /* Inversa por eliminação de Gauss-Jordan; null se a matriz for singular. */
  C.inverter = function (A) {
    var n = A.length, M = A.map(function (l, i) {
      return l.concat(l.map(function (_, j) { return i === j ? 1 : 0; }));
    });
    for (var c = 0; c < n; c++) {
      var p = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-14) return null;
      var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
      var d = M[c][c];
      for (var j = 0; j < 2 * n; j++) M[c][j] /= d;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === c) continue;
        var fator = M[r2][c];
        for (var j2 = 0; j2 < 2 * n; j2++) M[r2][j2] -= fator * M[c][j2];
      }
    }
    return M.map(function (l) { return l.slice(n); });
  };

  /* Mínimos quadrados: residuos(theta) -> vetor. Devolve theta, SSE e o
     erro-padrão de cada parâmetro (pela aproximação linear, cov = s²·(JᵀJ)⁻¹). */
  C.minimosQuadrados = function (residuos, partidas) {
    var sse = function (th) {
      var r = residuos(th), s = 0;
      for (var i = 0; i < r.length; i++) s += r[i] * r[i];
      return isFinite(s) ? s : 1e30;
    };
    var melhor = null;
    partidas.forEach(function (th0) {
      var r = C.nelderMead(sse, th0);
      r = C.nelderMead(sse, r.x, { passo: 0.05 }); // reinício: escapa de simplex colapsado
      if (!melhor || r.f < melhor.f) melhor = r;
    });
    var th = melhor.x, k = th.length, r0 = residuos(th), n = r0.length;
    var J = [];
    for (var j = 0; j < k; j++) {
      var h = 1e-4, a = th.slice(), b = th.slice();
      a[j] += h; b[j] -= h;
      var ra = residuos(a), rb = residuos(b);
      J.push(ra.map(function (v, i) { return (v - rb[i]) / (2 * h); }));
    }
    var JtJ = [];
    for (var p = 0; p < k; p++) {
      JtJ.push([]);
      for (var q = 0; q < k; q++) {
        var soma = 0;
        for (var i = 0; i < n; i++) soma += J[p][i] * J[q][i];
        JtJ[p].push(soma);
      }
    }
    var inv = C.inverter(JtJ), gl = Math.max(1, n - k), s2 = melhor.f / gl;
    var ep = th.map(function (_, j) { return inv && inv[j][j] > 0 ? Math.sqrt(s2 * inv[j][j]) : NaN; });
    return { theta: th, sse: melhor.f, n: n, k: k, gl: gl, ep: ep };
  };

  var r2 = function (obs, mod) {
    var media = obs.reduce(function (a, b) { return a + b; }, 0) / obs.length, res = 0, tot = 0;
    for (var i = 0; i < obs.length; i++) { res += Math.pow(obs[i] - mod[i], 2); tot += Math.pow(obs[i] - media, 2); }
    return tot > 0 ? 1 - res / tot : NaN;
  };

  /* Quantil t de Student bicaudal a 95% (aproximação; exato o bastante para gl >= 5). */
  var t95 = function (gl) { return 1.96 + 2.5 / gl; };

  /* ---------- ajuste de batelada ---------- */

  var NOMES = { monod: ["mumax", "Ks", "Yxs", "X0", "S0"], haldane: ["mumax", "Ks", "Yxs", "X0", "S0", "KI"] };

  C.ajustarBatelada = function (serie, modelo) {
    modelo = modelo || "monod";
    var nomes = NOMES[modelo], t = serie.t, n = t.length;
    var Xmax = Math.max.apply(null, serie.X), Smax = Math.max.apply(null, serie.S), Smin = Math.min.apply(null, serie.S);
    var piso = Xmax * 1e-4;
    var X0 = Math.max(serie.X[0], piso), S0 = Math.max(serie.S[0], 1e-6);

    var paraParams = function (th) {
      var p = {};
      nomes.forEach(function (nome, i) { p[nome] = Math.exp(th[i]); });
      return p;
    };
    // Fora destas faixas o resíduo é penalizado: evita soluções sem sentido físico.
    var dentro = function (p) {
      return p.mumax > 1e-4 && p.mumax < 10 && p.Ks > 1e-5 && p.Ks < 5 * Smax &&
        p.Yxs > 1e-3 && p.Yxs < 5 && (!p.KI || (p.KI > Smax / 100 && p.KI < 1e5));
    };
    var residuos = function (th) {
      var p = paraParams(th), r = new Array(2 * n);
      if (!dentro(p)) { for (var i = 0; i < 2 * n; i++) r[i] = 1e3; return r; }
      var sim = C.simular(p, t);
      for (var j = 0; j < n; j++) {
        // Biomassa em escala log: o erro de medida é proporcional ao valor, e assim
        // os pontos iniciais (biomassa baixa) pesam tanto quanto os finais.
        r[j] = Math.log(Math.max(serie.X[j], piso) / Math.max(sim.X[j], piso));
        r[n + j] = (serie.S[j] - sim.S[j]) / Smax;
      }
      return r;
    };

    // Estimativas iniciais a partir do próprio dado
    var inclinacao = 0;
    for (var i = 2; i < n; i++) {
      if (serie.X[i] > 0 && serie.X[i - 2] > 0) {
        inclinacao = Math.max(inclinacao, Math.log(serie.X[i] / serie.X[i - 2]) / (t[i] - t[i - 2]));
      }
    }
    var mu0 = Math.max(inclinacao, 1e-3) * 1.2;
    var Y0 = Math.max((Xmax - X0) / Math.max(S0 - Smin, 1e-6), 1e-2);
    var partidas = [0.02, 0.15, 0.6].map(function (fr) {
      var th = [Math.log(mu0), Math.log(fr * Smax), Math.log(Y0), Math.log(X0), Math.log(S0)];
      if (modelo === "haldane") { th[0] = Math.log(mu0 * 2); th.push(Math.log(Smax)); }
      return th;
    });

    var a = C.minimosQuadrados(residuos, partidas);
    var p = paraParams(a.theta), sim = C.simular(p, t), q = t95(a.gl);
    var parametros = {};
    nomes.forEach(function (nome, i) {
      var ep = a.ep[i];
      parametros[nome] = {
        valor: p[nome],
        // intervalo de 95% (assimétrico, porque o ajuste é em escala log)
        ic95: isNaN(ep) ? null : [Math.exp(a.theta[i] - q * ep), Math.exp(a.theta[i] + q * ep)],
        // razão entre o limite superior e o inferior: quanto maior, pior determinado
        amplitude: isNaN(ep) ? Infinity : Math.exp(2 * q * ep)
      };
    });
    return {
      modelo: modelo, parametros: parametros, p: p,
      sse: a.sse, n: a.n, k: a.k,
      aic: a.n * Math.log(a.sse / a.n) + 2 * a.k,
      r2X: r2(serie.X, sim.X), r2S: r2(serie.S, sim.S),
      ajustado: sim
    };
  };

  /* Ajusta Monod e Haldane e decide qual se sustenta.
     Haldane só vence se melhorar o AIC em mais de 10 e a inibição for ativa na
     faixa medida (KI não muito acima do substrato inicial). */
  C.analisarBatelada = function (serie) {
    var monod = C.ajustarBatelada(serie, "monod");
    var haldane = C.ajustarBatelada(serie, "haldane");
    var Smax = Math.max.apply(null, serie.S);
    var deltaAic = monod.aic - haldane.aic;
    var inibicao = deltaAic > 10 && haldane.p.KI < 5 * Smax;
    return { monod: monod, haldane: haldane, deltaAic: deltaAic, inibicao: inibicao, escolhido: inibicao ? haldane : monod };
  };

  /* Curva contínua do modelo, para os gráficos. */
  C.curva = function (p, tInicial, tFinal, pontos) {
    var tempos = [], m = pontos || 120;
    for (var i = 0; i <= m; i++) tempos.push(tInicial + (tFinal - tInicial) * i / m);
    var sim = C.simular(p, tempos);
    return { t: tempos, X: sim.X, S: sim.S };
  };

  /* ---------- Michaelis-Menten (velocidade inicial × substrato) ---------- */

  C.ajustarMichaelisMenten = function (S, v) {
    var vmax = Math.max.apply(null, v), escala = vmax || 1;
    var residuos = function (th) {
      var Vm = Math.exp(th[0]), Km = Math.exp(th[1]);
      return S.map(function (s, i) { return (v[i] - Vm * s / (Km + s)) / escala; });
    };
    var mediana = S.slice().sort(function (a, b) { return a - b; })[Math.floor(S.length / 2)];
    var a = C.minimosQuadrados(residuos, [[Math.log(vmax * 1.2), Math.log(Math.max(mediana, 1e-9))]]);
    var q = t95(a.gl), Vm = Math.exp(a.theta[0]), Km = Math.exp(a.theta[1]);
    var ic = function (i) { return isNaN(a.ep[i]) ? null : [Math.exp(a.theta[i] - q * a.ep[i]), Math.exp(a.theta[i] + q * a.ep[i])]; };
    return {
      Vmax: { valor: Vm, ic95: ic(0) }, Km: { valor: Km, ic95: ic(1) },
      r2: r2(v, S.map(function (s) { return Vm * s / (Km + s); }))
    };
  };

  BioInsight.cinetica = C;
})();
