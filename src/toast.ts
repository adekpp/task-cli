import { unlinkSync } from "fs";
import { tempPath } from "./paths.js";
import { writeUtf8Bom, runProcess } from "./fs.js";
import { ensureIcon } from "./icon.js";

function escapeXml(s: string) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function sendToast(title: string, body: string): Promise<boolean> {
    const iconPath = await ensureIcon();
    const imageLine = iconPath
        ? `<image placement='appLogoOverride' hint-crop='circle' src='file:///${escapeXml(iconPath.replace(/\\/g, "/"))}'/>`
        : "";

    const textLines = body.split("\n").map((l) => `      <text>${escapeXml(l)}</text>`).join("\n");

    const xml = [
        "<toast>",
        "  <visual>",
        "    <binding template='ToastGeneric'>",
        `      <text>${escapeXml(title)}</text>`,
        textLines,
        imageLine ? `      ${imageLine}` : "",
        "    </binding>",
        "  </visual>",
        "</toast>",
    ].filter(Boolean).join("\n");

    const psScript = [
        "[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null",
        "[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null",
        "",
        "$AppId = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe'",
        "",
        "$template = @'\n" + xml + "\n'@",
        "",
        "$xml = New-Object Windows.Data.Xml.Dom.XmlDocument",
        "$xml.LoadXml($template)",
        "$toast = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($AppId)",
        "$toast.Show([Windows.UI.Notifications.ToastNotification]::new($xml))",
    ].join("\n");

    const tmpFile = tempPath(`task-cli-notify-${Date.now()}.ps1`);
    writeUtf8Bom(tmpFile, psScript);

    const { exitCode } = await runProcess("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", tmpFile]);
    try { unlinkSync(tmpFile); } catch {}
    return exitCode === 0;
}
