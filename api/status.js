export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido' })

  const { id } = req.query

  if (!id) return res.status(400).json({ error: 'ID obrigatório' })

  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
      headers: {
        'Authorization': `Bearer ${process.env.MP_TOKEN}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Erro ao consultar' })
    }

    return res.status(200).json({ status: data.status })
  } catch (err) {
    console.error('Erro status:', err)
    return res.status(500).json({ error: 'Erro interno: ' + err.message })
  }
}
