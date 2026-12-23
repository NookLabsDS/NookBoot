// Stampa su Windows passando dal driver: chiede alla stampante che carta ha e quanto può stampare,
// poi adatta la foto a quella misura. Chromium invece impagina su un foglio suo e il driver taglia il resto.
const { spawn } = require('child_process');

const SCRIPT = `$ProgressPreference='SilentlyContinue'; $ErrorActionPreference='Stop'
try { [Console]::OutputEncoding=[Text.Encoding]::UTF8 } catch {}
$img=$null
try {
  Add-Type -AssemblyName System.Drawing
  $script:img=[Drawing.Image]::FromFile($env:NB_FILE)
  $d=New-Object Drawing.Printing.PrintDocument
  if ($env:NB_PRINTER) { $d.PrinterSettings.PrinterName=$env:NB_PRINTER }
  if (-not $d.PrinterSettings.IsValid) { throw 'Stampante non trovata: scegline una nella scheda Stampa' }
  $d.PrintController=New-Object Drawing.Printing.StandardPrintController
  $d.DocumentName='NookBooth'; $d.OriginAtMargins=$false
  $def=$d.DefaultPageSettings.PaperSize
  # misure in centesimi di pollice: 10x15 va da 100x148 mm (394x583) a 4x6 pollici (400x600)
  function Far($p) { [Math]::Abs([Math]::Min($p.Width,$p.Height)-398)+[Math]::Abs([Math]::Max($p.Width,$p.Height)-592) }
  $edge='senza bord|senza margin|borderless|no border|full bleed'
  if ($env:NB_PAPER -ne 'driver') {
    $fit=@($d.PrinterSettings.PaperSizes | Where-Object { (Far $_) -le 45 } | Sort-Object { Far $_ })
    $free=@($fit | Where-Object { $_.PaperName -match $edge })
    if ($free.Count -and $def.PaperName -notmatch $edge) { $d.DefaultPageSettings.PaperSize=$free[0] }
    elseif ((Far $def) -gt 45 -and $fit.Count) { $d.DefaultPageSettings.PaperSize=$fit[0] }
  }
  $d.DefaultPageSettings.Landscape=$false
  $script:left=[int]$env:NB_COPIES; $script:info=''; $script:err=$null
  $d.add_PrintPage({ param($s,$e)
    try {
      $g=$e.Graphics; $pageW=[double]$e.PageBounds.Width; $pageH=[double]$e.PageBounds.Height
      $a=$e.PageSettings.PrintableArea; $x=[double]$a.X; $y=[double]$a.Y; $w=[double]$a.Width; $h=[double]$a.Height
      if ($w -le 0 -or $h -le 0) { $x=0.0; $y=0.0; $w=$pageW; $h=$pageH }
      $script:info=$e.PageSettings.PaperSize.PaperName+'|'+[Math]::Round($pageW*0.254)+'x'+[Math]::Round($pageH*0.254)+'|'+[Math]::Round($w*0.254)+'x'+[Math]::Round($h*0.254)
      $ox=$x; $oy=$y   # l'origine del disegno è l'angolo dell'area stampabile
      if ($w -ge $pageW*0.96 -and $h -ge $pageH*0.96) { $x=0.0; $y=0.0; $w=$pageW; $h=$pageH }   # senza bordi: tutto il foglio
      if (($w -gt $h) -ne ($script:img.Width -gt $script:img.Height)) { $script:img.RotateFlip([Drawing.RotateFlipType]::Rotate270FlipNone) }
      $kx=$w/$script:img.Width; $ky=$h/$script:img.Height
      $k=[Math]::Min($kx,$ky)
      if ([Math]::Max($kx,$ky)/$k -lt 1.04) { $k=[Math]::Max($kx,$ky) }   # differenza minima: niente filo bianco
      $k=$k*[double]$env:NB_ZOOM/100
      $iw=$script:img.Width*$k; $ih=$script:img.Height*$k
      $g.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.PixelOffsetMode=[Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $g.DrawImage($script:img,(New-Object Drawing.RectangleF ([single]($x-$ox+($w-$iw)/2)),([single]($y-$oy+($h-$ih)/2)),([single]$iw),([single]$ih)))
    } catch { $script:err=$_.Exception.Message; $e.Cancel=$true }
    $script:left--; $e.HasMorePages=($script:left -gt 0 -and -not $script:err)
  })
  $d.Print()
  if ($script:err) { throw $script:err }
  'OK|'+$script:info
} catch { $m=$_.Exception; while ($m.InnerException) { $m=$m.InnerException }; 'ERR|'+($m.Message -replace '\\s+',' ') }
finally { if ($script:img) { $script:img.Dispose() } }
`;

function printWindows(file, { printer = '', copies = 1, paper = '10x15', zoom = 100 }, exe = 'powershell.exe') {
  return new Promise((resolve) => {
    const p = spawn(exe, ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(SCRIPT, 'utf16le').toString('base64')], {
      windowsHide: true, env: { ...process.env, NB_FILE: file, NB_PRINTER: printer, NB_COPIES: String(copies), NB_PAPER: paper, NB_ZOOM: String(+zoom || 100) } });
    let out = '';
    const t = setTimeout(() => { p.kill(); resolve({ ok: false, error: 'la stampante non risponde' }); }, 90000);
    p.stdout.on('data', (d) => { out += d; });
    p.on('error', (e) => { clearTimeout(t); resolve({ ok: false, error: e.message }); });
    p.on('close', () => {
      clearTimeout(t);
      const m = /^(OK|ERR)\|(.*)$/m.exec(out.replace(/\r/g, ''));
      if (!m) return resolve({ ok: false, error: 'il comando di stampa di Windows non è partito' });
      if (m[1] === 'ERR') return resolve({ ok: false, error: m[2] });
      const [name, size, area] = m[2].split('|');
      resolve({ ok: true, paper: { name, size, area } });
    });
  });
}
module.exports = { printWindows };
