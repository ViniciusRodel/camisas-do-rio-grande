# Servidor local do projeto. Atende so este computador (localhost) e so esta pasta.
$ErrorActionPreference = 'Stop'
$raiz = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$sep = [IO.Path]::DirectorySeparatorChar
# fotos das camisas prontas: pastas Gremio e Internacional, ao lado desta
$fora = [IO.Path]::GetFullPath((Join-Path $raiz '..'))
$clubes = @('Gremio', 'Internacional')
$tipos = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.webp'='image/webp'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg' }
$srv = $null
foreach ($porta in 8732..8751) {
  $l = New-Object System.Net.HttpListener
  $l.Prefixes.Add("http://localhost:$porta/")
  try { $l.Start(); $srv = $l; break } catch { }
  # porta ocupada: se ja for este mesmo projeto aberto, so abre o navegador nele
  try {
    $w = Invoke-WebRequest -Uri "http://localhost:$porta/raiz" -UseBasicParsing -TimeoutSec 3
    if ([string]$w.Content -eq $raiz) {
      Write-Host '  O projeto ja estava aberto. Abrindo no navegador.'
      if (-not $env:SEM_NAVEGADOR) { Start-Process "http://localhost:$porta/projeto/index.html" }
      exit 0
    }
  } catch { }
}
if ($null -eq $srv) { Write-Host 'Nao consegui abrir o projeto: nenhuma porta livre entre 8732 e 8751.'; exit 1 }
$url = "http://localhost:$porta/projeto/index.html"
Write-Host ''
Write-Host '  Camisas do Rio Grande - projeto 3D aberto em:'
Write-Host "  $url"
Write-Host ''
Write-Host '  Troque as fotos nas pastas Gremio e Internacional mantendo o nome. A camisa atualiza sozinha.'
Write-Host '  Deixe esta janela aberta enquanto usa. Para encerrar, feche a janela.'
Write-Host ''
if (-not $env:SEM_NAVEGADOR) { try { Start-Process $url } catch { Write-Host '  Abra o endereco acima no navegador.' } }
while ($srv.IsListening) {
  $ctx = $srv.GetContext()
  $r = $ctx.Response
  try {
    $r.Headers.Add('Cache-Control', 'no-store')
    $cam = $ctx.Request.Url.LocalPath
    $bytes = $null
    if ($cam -eq '/') {
      $r.Redirect($url)
      $bytes = New-Object byte[] 0
    } elseif ($cam -eq '/raiz') {
      $bytes = [Text.Encoding]::UTF8.GetBytes($raiz)
      $r.ContentType = 'text/plain; charset=utf-8'
    } elseif ($cam -eq '/lista') {
      $base = Join-Path $raiz 'Estampas'
      $itens = @(Get-ChildItem -LiteralPath $base -Recurse -File | Where-Object { $_.Extension -match '^\.(jpe?g|png|webp)$' } | ForEach-Object {
        $nome = $_.FullName.Substring($base.Length + 1).Replace('\', '/')
        '{"n":' + (ConvertTo-Json $nome -Compress) + ',"s":' + $_.Length + ',"t":' + [int64][Math]::Floor($_.LastWriteTimeUtc.Ticks / 10000) + '}'
      })
      foreach ($clube in $clubes) {
        $pasta = Join-Path $fora $clube
        if (Test-Path -LiteralPath $pasta) {
          $itens += @(Get-ChildItem -LiteralPath $pasta -File | Where-Object { $_.Extension -match '^\.(jpe?g|png|webp)$' } | ForEach-Object {
            '{"n":' + (ConvertTo-Json ('Fotos/' + $clube + '/' + $_.Name) -Compress) + ',"s":' + $_.Length + ',"t":' + [int64][Math]::Floor($_.LastWriteTimeUtc.Ticks / 10000) + '}'
          })
        }
      }
      $bytes = [Text.Encoding]::UTF8.GetBytes('[' + ($itens -join ',') + ']')
      $r.ContentType = 'application/json; charset=utf-8'
    } else {
      $base = $raiz
      $rel = $cam.TrimStart('/')
      if ($rel -match '^Fotos/(Gremio|Internacional)/([^/\\]+)$') { $base = Join-Path $fora $Matches[1]; $rel = $Matches[2] }
      $arq = [IO.Path]::GetFullPath((Join-Path $base $rel))
      $tipo = $tipos[[IO.Path]::GetExtension($arq).ToLower()]
      if ($tipo -and $arq.StartsWith($base + $sep) -and [IO.File]::Exists($arq)) {
        $fs = New-Object IO.FileStream($arq, [IO.FileMode]::Open, [IO.FileAccess]::Read, ([IO.FileShare]::ReadWrite -bor [IO.FileShare]::Delete))
        try { $ms = New-Object IO.MemoryStream; $fs.CopyTo($ms); $bytes = $ms.ToArray() } finally { $fs.Dispose() }
        $r.ContentType = $tipo
      } else { $r.StatusCode = 404; $bytes = [Text.Encoding]::UTF8.GetBytes('nao encontrado') }
    }
    $r.ContentLength64 = $bytes.Length
    if ($ctx.Request.HttpMethod -ne 'HEAD') { $r.OutputStream.Write($bytes, 0, $bytes.Length) }
  } catch { try { $r.StatusCode = 500 } catch { } }
  try { $r.Close() } catch { }
}
