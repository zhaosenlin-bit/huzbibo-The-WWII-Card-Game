/* 启动 KARDS PC 客户端并抓取窗口
   用法: node tools/launch-and-grab.js <exe> <关键字> <输出png> [等待秒] */
'use strict';
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const EXE = process.argv[2];
const KEY = process.argv[3] || 'KARDS';
const OUT = process.argv[4] || path.join(__dirname, '..', 'tools', 'shots', 'kards.png');
const WAIT = Number(process.argv[5] || 30);

console.log('启动: ' + EXE);
const child = execFile(EXE, { cwd: path.dirname(EXE) }, (err) => {
  if (err) console.log('进程退出: ' + (err.message || ''));
});
child.on('error', e => console.log('启动失败: ' + e.message));

setTimeout(() => {
  console.log('抓取窗口...');
  const ps = `
Add-Type -AssemblyName System.Drawing
$sig = @'
using System;
using System.Text;
using System.Runtime.InteropServices;
public class Cap {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern int GetWindowTextLength(IntPtr h);
  [DllImport("user32.dll")] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint flags);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
}
'@
Add-Type -TypeDefinition $sig -ErrorAction SilentlyContinue
$hits = New-Object System.Collections.ArrayList
$cb = [Cap+EnumProc]{ param($h, $l)
  if ([Cap]::IsWindowVisible($h)) {
    $len = [Cap]::GetWindowTextLength($h)
    if ($len -gt 0) {
      $sb = New-Object System.Text.StringBuilder ($len + 2)
      [void][Cap]::GetWindowText($h, $sb, $sb.Capacity)
      $r = New-Object Cap+RECT
      [void][Cap]::GetWindowRect($h, [ref]$r)
      if (($r.R - $r.L) -gt 200) { $null = $hits.Add(@{ H = $h; T = $sb.ToString(); W = $r.R - $r.L; Ht = $r.B - $r.T }) }
    }
  }
  return $true
}
[void][Cap]::EnumWindows($cb, [IntPtr]::Zero)
Write-Host "可见窗口:"
$hits | ForEach-Object { Write-Host ("   [{0}x{1}] {2}" -f $_.W, $_.Ht, $_.T) }
$t = $hits | Where-Object { $_.T -like "*${KEY}*" } | Select-Object -First 1
if (-not $t) { Write-Host "没找到匹配 '$KEY' 的窗口"; exit 1 }
$bmp = New-Object System.Drawing.Bitmap($t.W, $t.Ht)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$dc = $g.GetHdc()
[void][Cap]::PrintWindow($t.H, $dc, 2)
$g.ReleaseHdc($dc)
$g.Dispose()
$bmp.Save("${OUT}", [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Host "已保存 ${OUT}  ($($t.W)x$($t.Ht))"
`;
  const { execSync } = require('child_process');
  try {
    console.log(execSync('powershell -NoProfile -ExecutionPolicy Bypass -Command ' +
      JSON.stringify(ps), { encoding: 'utf8', timeout: 60000 }));
  } catch (e) {
    console.log('抓取失败: ' + (e.stdout || '') + (e.message || ''));
  }
  process.exit(0);
}, WAIT * 1000);
