const headersCors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json"
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers: headersCors };
  if (event.httpMethod !== "POST") return { statusCode: 405, headers: headersCors, body: JSON.stringify({ erro: "Método inválido" }) };

  try {
    const { cepOrigem, cepDestino, peso } = JSON.parse(event.body);
    const TOKEN = process.env.MELHOR_ENVIO_TOKEN;
    if (!TOKEN) throw new Error("Token não configurado");

    const resposta = await fetch("https://melhorenvio.com.br/api/v2/me/shipment/calculate", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${TOKEN}`
      },
      body: JSON.stringify({
        from: { postal_code: cepOrigem },
        to: { postal_code: cepDestino },
        package: { weight: peso },
        services: [1, 2, 3]
      })
    });

    const dados = await resposta.json();
    if (!resposta.ok) throw new Error(dados.message || "Erro na cotação");

    return { statusCode: 200, headers: headersCors, body: JSON.stringify(dados) };
  } catch (erro) {
    return { statusCode: 500, headers: headersCors, body: JSON.stringify({ erro: erro.message }) };
  }
};
