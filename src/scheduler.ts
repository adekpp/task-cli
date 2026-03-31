import { unlinkSync } from "fs";
import { tempPath, ICON_PATH } from "./paths.js";
import { writeUtf8Bom, writeFile, runProcess } from "./fs.js";
import { ensureIcon } from "./icon.js";

function escapeXml(s: string) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function escapePsString(s: string) {
    return s.replace(/'/g, "''");
}

function escapeVbsString(s: string) {
    return s.replace(/"/g, '""');
}

export async function scheduleToast(taskId: string, description: string, triggerAt: Date): Promise<{ ok: boolean; error?: string }> {
    const taskName = `TaskCLI_${taskId}`;
    const iconPath = await ensureIcon();
    const imageLine = iconPath
        ? `<image placement="appLogoOverride" hint-crop="circle" src="file:///${escapeXml(iconPath.replace(/\\/g, "/"))}"/>`
        : "";

    const xml = [
        "<toast>",
        "  <visual>",
        "    <binding template='ToastGeneric'>",
        `      <text>${escapeXml("Przypomnienie")}</text>`,
        `      <text>${escapeXml(description)}</text>`,
        imageLine ? `      ${imageLine}` : "",
        "    </binding>",
        "  </visual>",
        "</toast>",
    ].filter(Boolean).join("\n");

    const toastPs = [
        "[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null",
        "[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null",
        "$AppId = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe'",
        "$template = @'\n" + xml + "\n'@",
        "$xml = New-Object Windows.Data.Xml.Dom.XmlDocument",
        "$xml.LoadXml($template)",
        "$toast = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($AppId)",
        "$toast.Show([Windows.UI.Notifications.ToastNotification]::new($xml))",
    ].join("\n");

    const scriptPath = tempPath(`task-cli-${taskId}.ps1`);
    writeUtf8Bom(scriptPath, toastPs);

    const vbsPath = tempPath(`task-cli-${taskId}.vbs`);
    const vbs = 'CreateObject("WScript.Shell").Run "powershell -NoProfile -ExecutionPolicy Bypass -File ""' + escapeVbsString(scriptPath) + '""", 0, False';
    writeFile(vbsPath, vbs);

    const localIso = triggerAt.getFullYear()
        + "-" + String(triggerAt.getMonth() + 1).padStart(2, "0")
        + "-" + String(triggerAt.getDate()).padStart(2, "0")
        + "T" + String(triggerAt.getHours()).padStart(2, "0")
        + ":" + String(triggerAt.getMinutes()).padStart(2, "0")
        + ":" + String(triggerAt.getSeconds()).padStart(2, "0");

    const registerScript = [
        "$taskName = '" + escapePsString(taskName) + "'",
        "$triggerTime = [DateTime]::ParseExact('" + localIso + "', 'yyyy-MM-ddTHH:mm:ss', [System.Globalization.CultureInfo]::InvariantCulture)",
        "$action = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument ('\"' + '" + escapePsString(vbsPath) + "' + '\"')",
        "$trigger = New-ScheduledTaskTrigger -Once -At $triggerTime",
        "$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -DeleteExpiredTaskAfter (New-TimeSpan -Minutes 5)",
        "$trigger.EndBoundary = $triggerTime.AddMinutes(10).ToString('yyyy-MM-ddTHH:mm:ss')",
        "Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null",
    ].join("\n");

    const registerPath = tempPath(`task-cli-register-${taskId}.ps1`);
    writeFile(registerPath, registerScript);

    const { exitCode, stdout, stderr } = await runProcess("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", registerPath]);
    try { unlinkSync(registerPath); } catch {}
    return exitCode === 0 ? { ok: true } : { ok: false, error: [stderr, stdout].filter(Boolean).join("\n") };
}

export async function unscheduleToast(taskId: string): Promise<void> {
    const ps = "Unregister-ScheduledTask -TaskName 'TaskCLI_" + escapePsString(taskId) + "' -Confirm:$false -ErrorAction SilentlyContinue";
    await runProcess("powershell", ["-NoProfile", "-Command", ps]);
    try { unlinkSync(tempPath(`task-cli-${taskId}.ps1`)); } catch {}
    try { unlinkSync(tempPath(`task-cli-${taskId}.vbs`)); } catch {}
}
