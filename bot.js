// bot.js
const express = require("express");
const qrcode = require("qrcode");
const { Client, LocalAuth, Buttons, List } = require("whatsapp-web.js");
const app = express();
const PORT = 5500;
let qrCodeImage = null;

const messagesFLow = {
    greeting: `Olá, parabéns! 🎉
Confirmamos o teu nome: 
Confirmamos o teu número: 
O teu prêmio de 25.000MT já está reservado no sistema.
Como já foi explicado no vídeo, para concluir só falta efetuar a taxa de verificação de 250MT.
Queres que eu já te envie os detalhes de pagamento?
(responde com "Sim")

➝ Celia Paulino –
Atendimento - Teleprêmio`,
    paymentDetails: `Perfeito! Para concluir, deves efetuar a taxa de verificação de 250MT. Aqui estão os detalhes para o pagamento via M-Pesa:

Envia 250MT para o número 872051358 em nome de CELIA PAULINO NHANOMBE.

Depois de fazeres o pagamento, envia o comprovativo em texto (copiado do SMS ou do histórico da transação) para que eu possa validar rapidamente o teu pagamento.

Aguardo o teu comprovativo para confirmar o pagamento.

➝ Celia Paulino –
Atendimento - Teleprêmio`,
    paymentConfirmed: `Excelente! por favor aguarda um momento enquanto verifico o teu pagamento. Isto pode levar entre 1 a 3 horas. Assim que o pagamento for confirmado, enviarei os detalhes para resgatares o teu prêmio de 25.000MT.`,
    paymentFailed: `Lamento, mas não consegui confirmar o teu pagamento. Por favor, verifica o comprovativo e tenta novamente. Se precisares de ajuda, estou aqui para ajudar-te!`,

}

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: "new", // ou false para ver a janela
        // executablePath: undefined, // ← deixa o puppeteer usar o Chromium interno
        args: [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-web-security",
            "--disable-features=IsolateOrigins,site-per-process,ImprovedCookieControls"
        ],
    },
});

client.on("qr", async (qr) => {
    console.log("QR gerado! Acesse: http://localhost:3000/qr");
    qrCodeImage = await qrcode.toDataURL(qr);
});

client.on("ready", () => {
    console.log("Bot conectado com sucesso!");
    qrCodeImage = null;
});

client.on("authenticated", () => {
    console.log("Autenticado! Sessão salva.");
});

client.on("auth_failure", () => {
    console.error("Falha na autenticação.");
});

client.on("message", async (msg) => {
    const texto = msg.body?.trim().toLowerCase();

    if (texto.includes("olá") || texto.includes("oi") || texto.includes("eu")) {
        await msg.reply(messagesFLow.greeting);
    } else if (texto.includes("sim") || texto.includes("nao")) {
        await msg.reply(messagesFLow.paymentDetails);
    } else if (texto.includes("id") || texto.includes("confirmado")) {
        await msg.reply(messagesFLow.paymentConfirmed);
    } else if (!texto.includes("id") || !texto.includes("confirmado")) {
        await msg.reply(messagesFLow.paymentFailed);
    }

    // if (texto === "oi" || texto === "olá") {
    //     await msg.reply("Olá! Bot local funcionando.");
    // } else if (texto === "menu") {
    //     await msg.reply("1) Produtos\n2) Suporte");
    // } else if (texto === "1") {
    //     await msg.reply("Produtos: Camisa, Calça, Tênis.");
    // } else if (texto) {
    //     await msg.reply("Digite 'menu' para ver opções.");
    // }
});

// Servidor web para QR
app.get("/", (_, res) => {
    res.send('<h2>Bot WhatsApp Local</h2><p>Acesse: <a href="/qr">/qr</a></p>');
});

app.get("/qr", (req, res) => {
    if (qrCodeImage) {
        res.send(`<h3>Escanear QR:</h3><img src="${qrCodeImage}" /><br><small>Atualize se não carregar.</small>`);
    } else {
        res.send("<h3>Bot já conectado ou QR não disponível.</h3>");
    }
});

client.on('disconnected', (reason) => {
  console.log('Bot desconectado:', reason);

  if (reason === 'SESSION_LOST' || reason === 'NAVIGATION_ERROR') {
    console.log('Celular desligado ou sem internet. Reconectando...');
    // Tenta reconectar automaticamente
    setTimeout(() => client.initialize(), 5000);
  }
});

app.listen(PORT, () => {
    console.log(`Servidor: http://localhost:${PORT}`);
});

client.initialize();