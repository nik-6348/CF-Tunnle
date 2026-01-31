const { spawn } = require("child_process");
const https = require("https");
const readline = require("readline");

// ================= CONSTANT =================
const SHORTLINK_API = "https://express-link-shortner-by-nik6348.vercel.app/api/links";
// ============================================

// ---------- USER INPUT ----------
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function ask(q) {
    return new Promise(res => rl.question(q, res));
}

(async () => {
    console.log("====================================");
    console.log("🌐 Cloudflare Tunnel Launcher");
    console.log("====================================");

    const port = await ask("🔌 Enter local port (e.g. 3000): ");
    const key = await ask("🔑 Enter shortlink key (e.g. test): ");
    rl.close();

    console.log("\n🚀 Starting tunnel...");
    startTunnel(port.trim(), key.trim());
})();

// ---------- SHORTLINK UPDATE ----------
function updateShortLink(url, key) {
    const payload = JSON.stringify({
        originalUrl: url,
        customAlias: key
    });

    const req = https.request(
        SHORTLINK_API,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(payload)
            }
        },
        res => {
            console.log("====================================");
            console.log("✅ Tunnel is LIVE");
            console.log("🌍 Public URL :", url);
            console.log("🔗 Short Link :", `${SHORTLINK_API.replace("/api/links", "")}/${key}`);
            console.log("====================================");
        }
    );

    req.on("error", err => {
        console.error("❌ Shortlink update failed:", err.message);
    });

    req.write(payload);
    req.end();
}

// ---------- CLOUDFLARE ----------
function startTunnel(port, key) {
    const cf = spawn("cloudflared", [
        "tunnel",
        "--url",
        `http://localhost:${port}`
    ]);

    const checkAndStart = (data) => {
        const text = data.toString();
        const match = text.match(/https:\/\/[a-zA-Z0-9.-]+\.trycloudflare\.com/);
        if (match) {
            updateShortLink(match[0], key);
        }
    };

    cf.stdout.on("data", data => {
        checkAndStart(data);
    });

    cf.stderr.on("data", data => {
        checkAndStart(data);
    });

    cf.on("close", code => {
        console.log(`⚠️ Tunnel stopped (code ${code}). Restarting in 5s...`);
        setTimeout(() => startTunnel(port, key), 5000);
    });
}
