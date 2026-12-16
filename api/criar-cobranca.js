export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' })

  const { valor, descricao, cpf } = req.body

  if (!valor) return res.status(400).json({ error: 'Valor é obrigatório' })

  try {
    const response = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MP_TOKEN}`,
        'X-Idempotency-Key': `${Date.now()}-${Math.random()}`
      },
      body: JSON.stringify({
        transaction_amount: valor / 100,
        description: descricao || 'Pacote de fotos e vídeos',
        payment_method_id: 'pix',
        payer: {
          email: 'cliente@email.com',
          identification: {
            type: 'CPF',
            number: cpf ? cpf.replace(/\D/g, '') : '00000000000'
          }
        }
      })
    })

    const data = await response.json()

    if (!response.ok) {
      console.error('MP error:', JSON.stringify(data))
      return res.status(response.status).json({ error: data.message || 'Erro ao criar cobrança' })
    }

    const qr = data.point_of_interaction?.transaction_data
    return res.status(200).json({
      id: String(data.id),
      qrCodeBase64: qr?.qr_code_base64 || '',
      copyPaste: qr?.qr_code || '',
      status: data.status
    })
  } catch (err) {
    console.error('Erro criar-cobranca:', err)
    return res.status(500).json({ error: 'Erro interno: ' + err.message })
  }
}
