export async function onRequestPost(context) {
  try {
    const formData = await context.request.formData();
    const nome = formData.get('nome');
    const whatsapp = formData.get('whatsapp');
    const ativo = formData.get('ativo') || 'Não informado';
    const plano = formData.get('plano') || 'Não informado';
    const mensagem = formData.get('mensagem') || 'Sem mensagem';

    // TELEGRAM CONFIG (Pegando do ambiente ou hardcoded para teste se o usuário trocar)
    // O ideal é configurar no Dashboard do Cloudflare em Settings > Environment Variables
    const BOT_TOKEN = context.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID = context.env.TELEGRAM_CHAT_ID;

    if (!BOT_TOKEN || !CHAT_ID) {
      return new Response(JSON.stringify({ 
        sucesso: true, 
        aviso: "Dados recebidos, mas Telegram não configurado (Simulação)." 
      }), { headers: { "Content-Type": "application/json" } });
    }

    const texto = `
🚨 *NOVO LEAD (SENTINEL)* 🚨

👤 *Nome:* ${nome}
📱 *WhatsApp:* \`${whatsapp}\`
💰 *Ativo:* ${ativo}
📝 *Plano:* ${plano}
💬 *Msg:* ${mensagem}
    `;

    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: texto,
        parse_mode: 'Markdown'
      })
    });

    if (resp.ok) {
      return new Response(JSON.stringify({ sucesso: true, msg: "Enviado ao Telegram!" }), {
        headers: { "Content-Type": "application/json" }
      });
    } else {
      return new Response(JSON.stringify({ sucesso: false, erro: "Falha ao enviar Telegram" }), {
        headers: { "Content-Type": "application/json" },
        status: 500
      });
    }

  } catch (err) {
    return new Response(JSON.stringify({ sucesso: false, erro: err.message }), {
      headers: { "Content-Type": "application/json" },
      status: 500
    });
  }
}
