# Servidor estático mínimo para testar o BioInsight em http://localhost:8123
# Uso: powershell -ExecutionPolicy Bypass -File ferramentas\servidor.ps1
# O app não precisa dele (abre por duplo clique); serve só para teste local.

param([int]$Porta = 8123)

$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$tipos = @{
  '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.js' = 'text/javascript; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.csv' = 'text/csv; charset=utf-8'
  '.md' = 'text/plain; charset=utf-8'; '.ico' = 'image/x-icon'
}

$servidor = New-Object System.Net.HttpListener
$servidor.Prefixes.Add("http://localhost:$Porta/")
$servidor.Start()
Write-Host "BioInsight em http://localhost:$Porta/ (Ctrl+C para parar)"

try {
  while ($servidor.IsListening) {
    $ctx = $servidor.GetContext()
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '' -or $rel.EndsWith('/')) { $rel += 'index.html' }
    $caminho = [IO.Path]::GetFullPath((Join-Path $raiz $rel))
    # Um pedido com erro (conexão cortada, HEAD) não pode derrubar o servidor.
    try {
      if ($caminho.StartsWith($raiz) -and (Test-Path $caminho -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($caminho)
        $ext = [IO.Path]::GetExtension($caminho).ToLower()
        $tipo = $tipos[$ext]; if (-not $tipo) { $tipo = 'application/octet-stream' }
        $ctx.Response.ContentType = $tipo
        $ctx.Response.Headers.Add('Cache-Control', 'no-store')
        $ctx.Response.ContentLength64 = $bytes.Length
        if ($ctx.Request.HttpMethod -ne 'HEAD') {
          $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        }
      } else {
        $ctx.Response.StatusCode = 404
      }
      Write-Host "$($ctx.Response.StatusCode) $($ctx.Request.HttpMethod) /$rel"
    } catch {
      Write-Host "erro /$rel : $($_.Exception.Message)"
    } finally {
      try { $ctx.Response.Close() } catch {}
    }
  }
} finally {
  $servidor.Stop()
}
