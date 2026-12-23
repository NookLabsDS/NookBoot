// Stampa su Windows passando dal driver: chiede alla stampante che carta ha e quanto può stampare,
// poi adatta la foto a quella misura. Chromium invece impagina su un foglio suo e il driver taglia il resto.
const { spawn } = require('child_process');

const SCRIPT = `$ProgressPreference='SilentlyContinue'; $ErrorActionPreference='Stop'
try { [Console]::OutputEncoding=[Text.Encoding]::UTF8 } catch {}
$img=$null
# Cambia una voce del "print ticket" scegliendola fra quelle che il driver dichiara. Restituisce il valore di prima.
function Set-Feature($ticket,$caps,$feature,$option) {
  $u='http://schemas.microsoft.com/windows/2003/08/printing/printschemaframework'
  foreach ($f in $caps.SelectNodes("//*[local-name()='Feature']")) {
    $fn=$f.GetAttribute('name'); if ($fn -notmatch $feature) { continue }
    foreach ($o in $f.SelectNodes("*[local-name()='Option']")) {
      $on=$o.GetAttribute('name'); if ($on -notmatch $option) { continue }
      $names=foreach ($q in $fn,$on) {
        $pre,$loc=$q -split ':',2; $uri=$f.GetNamespaceOfPrefix($pre); $p=$ticket.DocumentElement.GetPrefixOfNamespace($uri)
        if (-not $p) { $p='nb'+$ticket.DocumentElement.Attributes.Count; [void]$ticket.DocumentElement.SetAttribute("xmlns:$p",$uri) }
        "\${p}:$loc"
      }
      $was='-'
      foreach ($x in @($ticket.SelectNodes("//*[local-name()='Feature']"))) {
        if (($x.GetAttribute('name') -split ':')[-1] -eq ($fn -split ':')[-1]) {
          $old=$x.SelectSingleNode("*[local-name()='Option']"); if ($old) { $was=($old.GetAttribute('name') -split ':')[-1] }
          [void]$x.ParentNode.RemoveChild($x)
        }
      }
      $nf=$ticket.CreateElement($ticket.DocumentElement.Prefix,'Feature',$u); $nf.SetAttribute('name',$names[0])
      $no=$ticket.CreateElement($ticket.DocumentElement.Prefix,'Option',$u); $no.SetAttribute('name',$names[1])
      [void]$nf.AppendChild($no); [void]$ticket.DocumentElement.AppendChild($nf)
      return $was
    }
  }
  return ''
}
# Chiede "senza bordi" e "adatta" a ogni stampa: le preferenze salvate in Windows possono azzerarsi.
function Set-Borderless($d) {
  Add-Type -AssemblyName System.Printing,ReachFramework
  $name=$d.PrinterSettings.PrinterName
  $q=(New-Object System.Printing.LocalPrintServer).GetPrintQueue($name)
  $base=$q.UserPrintTicket; if (-not $base) { $base=$q.DefaultPrintTicket }
  $caps=New-Object Xml.XmlDocument; $caps.Load($q.GetPrintCapabilitiesAsXml($base))
  $t=New-Object Xml.XmlDocument; $t.Load($base.GetXmlStream())
  $was=Set-Feature $t $caps 'Borderless$' ':Borderless$'
  if ($was -eq '') { return 'non previsto' }
  $fit=Set-Feature $t $caps 'Scaling$' ':[A-Za-z]*Fit[A-Za-z]*$'
  $ms=New-Object IO.MemoryStream; $t.Save($ms); $ms.Position=0
  $new=New-Object System.Printing.PrintTicket $ms
  $conv=New-Object System.Printing.Interop.PrintTicketConverter $name,([System.Printing.Interop.PrintTicketConverter]::MaxPrintSchemaVersion)
  try {
    $b=$conv.ConvertPrintTicketToDevMode($new,[System.Printing.Interop.BaseDevModeType]::UserDefault)
    $back=$conv.ConvertDevModeToPrintTicket($b).PageBorderless
  } finally { $conv.Dispose() }
  $h=[Runtime.InteropServices.Marshal]::AllocHGlobal($b.Length)
  try { [Runtime.InteropServices.Marshal]::Copy($b,0,$h,$b.Length); $d.PrinterSettings.SetHdevmode($h); $d.DefaultPageSettings.SetHdevmode($h) }
  finally { [Runtime.InteropServices.Marshal]::FreeHGlobal($h) }
  "prima $was, ora $back"+$(if ($fit) { ", adatta (prima $fit)" })
}
try {
  Add-Type -AssemblyName System.Drawing
  if ($env:NB_FILE) { $script:img=[Drawing.Image]::FromFile($env:NB_FILE) }
  $d=New-Object Drawing.Printing.PrintDocument
  if ($env:NB_PRINTER) { $d.PrinterSettings.PrinterName=$env:NB_PRINTER }
  if (-not $d.PrinterSettings.IsValid) { throw 'Stampante non trovata: scegline una nella scheda Stampa' }
  $d.PrintController=New-Object Drawing.Printing.StandardPrintController
  $d.DocumentName='NookBooth'; $d.OriginAtMargins=$false
  $script:edges='preferenze del driver'
  if ($env:NB_MODE -eq 'print' -and $env:NB_CLEAR -eq '1') {
    try { Get-PrintJob -PrinterName $d.PrinterSettings.PrinterName | Remove-PrintJob; Start-Sleep -Milliseconds 800 } catch {}
  }
  if ($env:NB_MODE -eq 'print' -and $env:NB_PAPER -ne 'driver') {
    try { $script:edges=Set-Borderless $d } catch { $m=$_.Exception; while ($m.InnerException) { $m=$m.InnerException }; $script:edges='non impostato: '+($m.Message -replace '[\\s|]+',' ') }
  }
  $def=$d.DefaultPageSettings.PaperSize
  # Misure in centesimi di pollice. I fogli SELPHY (RP-108, KP-108) misurano 100x148 mm: per Windows sono la "cartolina giapponese" (tipo 43).
  function Far($p) { [Math]::Abs([Math]::Min($p.Width,$p.Height)-400)+[Math]::Abs([Math]::Max($p.Width,$p.Height)-600) }
  $edge='senza bord|senza margin|borderless|no border|full bleed'
  $all=@($d.PrinterSettings.PaperSizes | ForEach-Object { $_ })
  $fit=@($all | Where-Object { (Far $_) -le 60 } | Sort-Object { if ($_.PaperName -match $edge) { 0 } elseif ($_.RawKind -eq 43) { 1 } else { 2 } }, { Far $_ })
  $pick=$def
  if ($env:NB_PAPER -like 'n:*') {
    $pick=$all | Where-Object { $_.PaperName -eq $env:NB_PAPER.Substring(2) } | Select-Object -First 1
    if (-not $pick) { throw 'Questa stampante non ha la carta scelta: scegline un''altra nella scheda Stampa' }
  } elseif ($env:NB_PAPER -ne 'driver' -and $fit.Count) {
    $keep=(Far $def) -le 60 -and ($def.RawKind -eq 43 -or $fit[0].RawKind -ne 43) -and ($def.PaperName -match $edge -or $fit[0].PaperName -notmatch $edge)
    if (-not $keep) { $pick=$fit[0] }
  }
  if ($env:NB_MODE -eq 'list') {
    foreach ($p in $all) { 'C|'+$p.PaperName+'|'+[Math]::Round($p.Width*0.254)+'x'+[Math]::Round($p.Height*0.254) }
    'OK|'+$d.PrinterSettings.PrinterName+'|'+$pick.PaperName; return
  }
  if ($pick.PaperName -ne $def.PaperName) { $d.DefaultPageSettings.PaperSize=$pick }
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
  'OK|'+$script:info+'|'+$script:edges
} catch { $m=$_.Exception; while ($m.InnerException) { $m=$m.InnerException }; 'ERR|'+($m.Message -replace '\\s+',' ') }
finally { if ($script:img) { $script:img.Dispose() } }
`;

// Lancia lo script e restituisce le righe utili
function run(env, exe = 'powershell.exe') {
  return new Promise((resolve) => {
    const p = spawn(exe, ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(SCRIPT, 'utf16le').toString('base64')], { windowsHide: true, env: { ...process.env, ...env } });
    const parts = [];
    const t = setTimeout(() => { p.kill(); resolve({ ok: false, error: 'la stampante non risponde' }); }, 90000);
    p.stdout.on('data', (d) => parts.push(d));
    p.on('error', (e) => { clearTimeout(t); resolve({ ok: false, error: e.message }); });
    p.on('close', () => {
      clearTimeout(t);
      const rows = Buffer.concat(parts).toString('utf8').split(/\r?\n/).map((l) => l.split('|'));
      const end = rows.find((r) => r[0] === 'OK' || r[0] === 'ERR');
      if (!end) return resolve({ ok: false, error: 'il comando di stampa di Windows non è partito' });
      if (end[0] === 'ERR') return resolve({ ok: false, error: end.slice(1).join('|') });
      resolve({ ok: true, end, rows });
    });
  });
}
async function printWindows(file, { printer = '', copies = 1, paper = '10x15', zoom = 100, clear = false }, exe) {
  const r = await run({ NB_MODE: 'print', NB_CLEAR: clear ? '1' : '', NB_FILE: file, NB_PRINTER: printer, NB_COPIES: String(copies), NB_PAPER: paper, NB_ZOOM: String(+zoom || 100) }, exe);
  return r.ok ? { ok: true, paper: { name: r.end[1], size: r.end[2], area: r.end[3], edges: r.end[4] } } : r;
}
// Le carte che il driver offre e quella che verrebbe usata
async function papers({ printer = '', paper = '10x15' }, exe) {
  const r = await run({ NB_MODE: 'list', NB_PRINTER: printer, NB_PAPER: paper.startsWith('n:') ? '10x15' : paper }, exe);
  return r.ok ? { ok: true, printer: r.end[1], pick: r.end[2], list: r.rows.filter((x) => x[0] === 'C').map((x) => ({ name: x[1], size: x[2] })) } : r;
}
module.exports = { printWindows, papers };
