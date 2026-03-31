import { existsSync, unlinkSync } from "fs";
import { ICON_PATH } from "./paths.js";
import { writeFile, runProcess } from "./fs.js";
import { tempPath } from "./paths.js";

export async function ensureIcon(): Promise<string | null> {
    if (existsSync(ICON_PATH)) return ICON_PATH;

    const ps = `
Add-Type -AssemblyName System.Drawing

$size = 128
$bmp = New-Object System.Drawing.Bitmap($size, $size)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'
$g.TextRenderingHint = 'AntiAlias'

# Background circle
$brush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#0891b2'))
$g.FillEllipse($brush, 4, 4, 120, 120)

# Checkmark
$pen = New-Object System.Drawing.Pen([System.Drawing.Color]::White, 10)
$pen.StartCap = 'Round'
$pen.EndCap = 'Round'
$pen.LineJoin = 'Round'
$g.DrawLine($pen, 35, 68, 55, 88)
$g.DrawLine($pen, 55, 88, 93, 45)

$g.Dispose()
$bmp.Save('${ICON_PATH.replace(/\\/g, "\\\\").replace(/'/g, "''")}', [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
`;

    const scriptPath = tempPath("task-cli-icon-gen.ps1");
    writeFile(scriptPath, ps);
    const { exitCode } = await runProcess("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", scriptPath]);
    try { unlinkSync(scriptPath); } catch {}

    if (exitCode !== 0 || !existsSync(ICON_PATH)) return null;
    return ICON_PATH;
}
