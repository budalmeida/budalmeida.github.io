# Gera as bateladas sinteticas de demonstracao do BioInsight.
# Uso: powershell -ExecutionPolicy Bypass -File ferramentas\gerar-bateladas.ps1
# Saida: dados\*.csv (para download/upload) e dados\bateladas-geradas.js (embutido no app).
# A semente e fixa: rodar de novo produz exatamente os mesmos arquivos.
# (Arquivo sem acentos de proposito: o PowerShell 5.1 le .ps1 sem BOM como ANSI.)

$ErrorActionPreference = 'Stop'
$inv = [Globalization.CultureInfo]::InvariantCulture
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$saida = Join-Path $raiz 'dados'
New-Item -ItemType Directory -Force $saida | Out-Null

# mu(S): Monod, ou Haldane quando ha constante de inibicao KI
function Mu($S, $p) {
  if ($S -le 0) { return 0.0 }
  $den = $p.Ks + $S
  if ($p.KI) { $den += $S * $S / $p.KI }
  return $p.mumax * $S / $den
}

# Integra dX/dt = mu X ; dS/dt = -mu X / Yxs por Runge-Kutta de 4a ordem
function Simular($p, $tFinal, $passoAmostra) {
  $dt = 0.01
  $X = [double]$p.X0; $S = [double]$p.S0; $t = 0.0
  $pontos = @()
  $proxima = 0.0
  while ($t -le $tFinal + 1e-9) {
    if ($t -ge $proxima - 1e-9) {
      $pontos += [pscustomobject]@{ t = [math]::Round($t, 4); X = $X; S = $S }
      $proxima += $passoAmostra
    }
    $f = {
      param($x, $s)
      $m = Mu $s $p
      return @(($m * $x), (-$m * $x / $p.Yxs))
    }
    $k1 = & $f $X $S
    $k2 = & $f ($X + $dt / 2 * $k1[0]) ($S + $dt / 2 * $k1[1])
    $k3 = & $f ($X + $dt / 2 * $k2[0]) ($S + $dt / 2 * $k2[1])
    $k4 = & $f ($X + $dt * $k3[0]) ($S + $dt * $k3[1])
    $X += $dt / 6 * ($k1[0] + 2 * $k2[0] + 2 * $k3[0] + $k4[0])
    $S += $dt / 6 * ($k1[1] + 2 * $k2[1] + 2 * $k3[1] + $k4[1])
    if ($S -lt 0) { $S = 0.0 }
    $t += $dt
  }
  return $pontos
}

function Gauss($rng) {
  $u1 = 1.0 - $rng.NextDouble(); $u2 = $rng.NextDouble()
  return [math]::Sqrt(-2.0 * [math]::Log($u1)) * [math]::Cos(2.0 * [math]::PI * $u2)
}

$bateladas = @(
  @{ id = 'bacillus-limpa'; semente = 11; ruido = 0.02; tFinal = 30; passo = 1.5
     p = @{ mumax = 0.325; Ks = 10.53; Yxs = 0.183; X0 = 0.1; S0 = 40.0 }
     pH0 = 7.0; quedaPH = 0.9; temp = 37.0; escalaS = 1.0 },
  # T. reesei QM 9414 em xilose a 1%, pH 3,5 (Schafner e Toledo, 1992)
  @{ id = 'trichoderma-ruido'; semente = 23; ruido = 0.08; tFinal = 60; passo = 3
     p = @{ mumax = 0.091; Ks = 0.469; Yxs = 0.470; X0 = 0.2; S0 = 10.0 }
     pH0 = 3.5; quedaPH = 0.2; temp = 28.0; escalaS = 1.0 },
  # substrato exportado em mg/L sob um cabecalho que diz g/L: a curadoria deve recusar
  @{ id = 'bradyrhizobium-unidade'; semente = 37; ruido = 0.03; tFinal = 168; passo = 8
     p = @{ mumax = 0.050; Ks = 0.5; Yxs = 0.40; X0 = 0.05; S0 = 10.0 }
     pH0 = 6.8; quedaPH = -0.6; temp = 28.0; escalaS = 1000.0 },
  # inibicao por substrato (Haldane): o ajuste de Monod nao deve se sustentar
  # S0 no topo da faixa do artigo (20-160 g/L) e amostragem a cada 2 h: com 120 g/L
  # e 3 h os dados nao distinguiam Haldane de Monod.
  @{ id = 'bacillus-inibicao'; semente = 53; ruido = 0.03; tFinal = 60; passo = 2
     p = @{ mumax = 0.325; Ks = 10.53; Yxs = 0.183; X0 = 0.1; S0 = 160.0; KI = 105.0 }
     pH0 = 7.0; quedaPH = 1.4; temp = 37.0; escalaS = 1.0 }
)

$js = New-Object Text.StringBuilder
[void]$js.AppendLine('/* GERADO por ferramentas/gerar-bateladas.ps1 - nao editar a mao. */')
[void]$js.AppendLine('var BioInsight = window.BioInsight || {};')
[void]$js.AppendLine('BioInsight.BATELADAS_GERADAS = {')

$n = 0
foreach ($b in $bateladas) {
  $rng = New-Object System.Random($b.semente)
  $pontos = Simular $b.p $b.tFinal $b.passo
  $Xfinal = $b.p.X0 + $b.p.Yxs * $b.p.S0
  $linhas = @('tempo_h,biomassa_g_L,substrato_g_L,pH,temperatura_C')
  foreach ($pt in $pontos) {
    $X = $pt.X * (1 + $b.ruido * (Gauss $rng)); if ($X -lt 0) { $X = 0 }
    $S = $pt.S * (1 + $b.ruido * (Gauss $rng)) + 0.02 * (Gauss $rng); if ($S -lt 0) { $S = 0 }
    $S = $S * $b.escalaS
    $pH = $b.pH0 - $b.quedaPH * ($pt.X - $b.p.X0) / ($Xfinal - $b.p.X0) + 0.03 * (Gauss $rng)
    $T = $b.temp + 0.15 * (Gauss $rng)
    $casasS = 3; if ($b.escalaS -gt 1) { $casasS = 0 }
    $linhas += ('{0},{1},{2},{3},{4}' -f `
      $pt.t.ToString('0.##', $inv), $X.ToString('F3', $inv), $S.ToString("F$casasS", $inv),
      $pH.ToString('F2', $inv), $T.ToString('F1', $inv))
  }
  $csv = ($linhas -join "`n") + "`n"
  [IO.File]::WriteAllText((Join-Path $saida "$($b.id).csv"), $csv, (New-Object Text.UTF8Encoding($false)))

  $g = $b.p
  $modelo = 'monod'; $ki = 'null'
  if ($g.KI) { $modelo = 'haldane'; $ki = $g.KI.ToString($inv) }
  $n++
  $virgula = ','; if ($n -eq $bateladas.Count) { $virgula = '' }
  [void]$js.AppendLine(('  "{0}": {{' -f $b.id))
  [void]$js.AppendLine(('    gabarito: {{ modelo: "{0}", mumax: {1}, Ks: {2}, Yxs: {3}, KI: {4}, X0: {5}, S0: {6}, ruido: {7} }},' -f `
    $modelo, $g.mumax.ToString($inv), $g.Ks.ToString($inv), $g.Yxs.ToString($inv), $ki,
    $g.X0.ToString($inv), $g.S0.ToString($inv), $b.ruido.ToString($inv)))
  [void]$js.AppendLine(('    csv: "{0}"' -f ($csv -replace "`n", '\n')))
  [void]$js.AppendLine("  }$virgula")
  Write-Host ("{0}: {1} pontos, X final teorico {2:F2} g/L" -f $b.id, $pontos.Count, $Xfinal)
}
[void]$js.AppendLine('};')
[IO.File]::WriteAllText((Join-Path $saida 'bateladas-geradas.js'), $js.ToString(), (New-Object Text.UTF8Encoding($false)))
