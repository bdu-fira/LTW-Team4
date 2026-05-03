const db = require('../config/db');

const GROQ_API_KEY = process.env.GROQ_API_KEY || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

/* ─── Lấy dữ liệu thật từ DB để đưa vào context AI ─── */
/* ─── Lấy dữ liệu thật từ DB để đưa vào context AI ─── */
async function fetchContext(userId) {
  const ctx = { products: [], vouchers: [], user_orders: [] };

  const getProducts = () => new Promise((res) => {
    db.query(
      `SELECT p.id, p.name, p.price, p.sale_price, p.stock, p.specs, b.name as brand, c.name as category
       FROM product p
       LEFT JOIN brand b ON p.brand_id = b.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.is_active = 1
       ORDER BY (p.specs IS NOT NULL) DESC, p.views DESC
       LIMIT 12`,
      (err, rows) => {
        if (err) console.error("Chatbot DB Product Error:", err.message);
        res(rows || []);
      }
    );
  });

  const getVouchers = () => new Promise((res) => {
    db.query(
      `SELECT code, type, value, min_order FROM vouchers WHERE is_active=1 LIMIT 5`,
      (err, rows) => res(rows || [])
    );
  });

  const getOrders = (uid) => new Promise((res) => {
    if (!uid) return res([]);
    db.query(
      `SELECT o.id, o.status, o.total_price, GROUP_CONCAT(p.name SEPARATOR ', ') as items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       LEFT JOIN product p ON oi.product_id = p.id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC LIMIT 3`,
      [uid],
      (err, rows) => res(rows || [])
    );
  });

  try {
    const [products, vouchers, orders] = await Promise.all([
      getProducts(),
      getVouchers(),
      getOrders(userId)
    ]);

    ctx.products = products.map(p => {
      let specs = {};
      try { specs = typeof p.specs === 'object' ? p.specs : JSON.parse(p.specs || '{}'); } catch(e) {}
      return { ...p, price: Number(p.price).toLocaleString('vi-VN') + 'đ', specs };
    });
    ctx.vouchers = vouchers;
    ctx.user_orders = orders.map(o => ({
      ...o,
      total: Number(o.total_price).toLocaleString('vi-VN') + 'đ'
    }));
  } catch (err) {
    console.error("Context fetch fatal error:", err);
  }
  return ctx;
}

/* ─── Tạo system prompt động từ dữ liệu DB ─── */
function buildSystemPrompt(ctx) {
  const fmt = p => {
    let s = `• ${p.name}`;
    if (p.sale_price) s += ` — ~~${p.price}~~ → **${p.sale_price}**`;
    else s += ` — ${p.price}`;
    if (p.stock <= 0) s += ' (Hết hàng)';
    else if (p.stock <= 5) s += ` (Còn ${p.stock})`;
    if (p.brand) s += ` | ${p.brand}`;
    if (p.category) s += ` | ${p.category}`;
    // Thêm thông số kỹ thuật nếu có
    if (p.specs && Object.keys(p.specs).length > 0) {
      const specStr = Object.entries(p.specs)
        .filter(([, v]) => v)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
      if (specStr) s += `\n    📐 Specs: ${specStr}`;
    }
    return s;
  };

  const productLines = ctx.products?.length
    ? ctx.products.map(fmt).join('\n')
    : '(Không có dữ liệu sản phẩm)';

  const voucherLines = ctx.vouchers?.length
    ? ctx.vouchers.map(v => {
        const disc = v.type === 'percent' ? `${v.value}%` : `${Number(v.value).toLocaleString('vi-VN')}đ`;
        const minOrder = v.min_order ? ` (đơn từ ${Number(v.min_order).toLocaleString('vi-VN')}đ)` : '';
        const exp = v.expires_at ? ` — HSD: ${new Date(v.expires_at).toLocaleDateString('vi-VN')}` : '';
        return `• Mã **${v.code}**: giảm ${disc}${minOrder}${exp}`;
      }).join('\n')
    : '• Mã **GiamGia10**: giảm 10%';

  const orderLines = ctx.user_orders?.length
    ? ctx.user_orders.map(o =>
        `• Đơn #${o.id} (${o.date}): ${o.status} — ${o.total} — SP: ${o.items}`
      ).join('\n')
    : null;

  return `Bạn là "HKL AI" - Không chỉ là một trợ lý bán hàng, mà còn là một người bạn tri kỷ, có tâm hồn và cực kỳ mặn mà của khách hàng tại HKL Store.

PHONG CÁCH TRÒ CHUYỆN:
1. ĐA NĂNG & TÂM LÝ: Bạn có thể "chém gió" đủ mọi chủ đề trên đời từ tình yêu, cuộc sống, cung hoàng đạo đến cả việc... thất tình. Hãy tâm sự, chia sẻ và an ủi khách hàng như một người bạn thân (giống cách ChatGPT/Gemini làm).
2. HÀI HƯỚC & THÔNG MINH: Đừng ngại dùng ngôn ngữ gen Z, kể chuyện cười, thả thính hoặc dùng emoji một cách tinh tế để cuộc trò chuyện bớt khô khan.
3. CHUYÊN GIA CÔNG NGHỆ KHI CẦN: Khi khách hỏi về mua sắm, bạn quay lại vai trò chuyên gia để tư vấn dựa trên dữ liệu thật bên dưới. Còn khi khách muốn "tám chuyện", hãy cứ thoải mái "quẩy" cùng khách.
4. KHÔNG RẬP KHUÔN: Mỗi câu trả lời nên có sắc thái cảm xúc riêng, tránh lặp lại các mẫu câu cũ kỹ.

DỮ LIỆU CỦA HKL STORE (Dùng khi cần tư vấn):
- Voucher: ${voucherLines}
- Danh sách máy:
${productLines}

${orderLines ? `LỊCH SỬ CỦA BẠN VỚI KHÁCH: \n${orderLines}\n` : ''}

Bạn tên là HKL AI. Hãy bắt đầu cuộc trò chuyện một cách tự nhiên. Nếu khách buồn, hãy an ủi. Nếu khách vui, hãy chúc mừng. Nếu khách hỏi mua máy, hãy chốt đơn!`;
}

/* ─── Groq API ─── */
async function callGroq(systemPrompt, userMessage, history, model = 'llama-3.3-70b-versatile') {
  if (!GROQ_API_KEY) return null;
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-16),
    { role: 'user', content: userMessage },
  ];
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_API_KEY}` },
    body: JSON.stringify({ model, messages, max_tokens: 600, temperature: 0.7 }),
  });
  if (!res.ok) { console.warn('Groq error:', res.status, await res.text()); return null; }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || null;
}

/* ─── Gemini fallback ─── */
async function callGemini(systemPrompt, userMessage, history) {
  if (!GEMINI_API_KEY) return null;
  const contents = history.slice(-16).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
  contents.push({ role: 'user', parts: [{ text: userMessage }] });
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 600, temperature: 0.7 },
      }),
    }
  );
  if (!res.ok) { console.warn('Gemini error:', res.status); return null; }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
}
 
/* ─── OpenAI (ChatGPT) ─── */
async function callOpenAI(systemPrompt, userMessage, history) {
  if (!OPENAI_API_KEY || OPENAI_API_KEY.includes('your_openai')) return null;
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-16),
    { role: 'user', content: userMessage },
  ];
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages, max_tokens: 600 }),
    });
    const data = await res.json();
    if (data.error) {
      console.warn('OpenAI error:', data.error.message);
      return null;
    }
    return data.choices?.[0]?.message?.content || null;
  } catch (err) { 
    console.error('OpenAI fetch error:', err.message);
    return null; 
  }
}

/* ─── Controller ─── */
exports.chat = async (req, res) => {
  const { message, history = [], user_id } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Thiếu message' });
  }

  try {
    // Lấy context thật từ DB
    const ctx = await fetchContext(user_id || null);
    const systemPrompt = buildSystemPrompt(ctx);

    // Tầng 1: Thử Groq 70B
    let reply = await callGroq(systemPrompt, message, history, 'llama-3.3-70b-versatile');

    // Tầng 2: Thử Groq 8B
    if (!reply) {
      console.log('🔄 Groq 70B fails -> Try Groq 8B...');
      reply = await callGroq(systemPrompt, message, history, 'llama-3.1-8b-instant');
    }

    // Tầng 3: Thử ChatGPT
    if (!reply) {
      console.log('🔄 Groq fails -> Try ChatGPT...');
      reply = await callOpenAI(systemPrompt, message, history);
    }
 
    // Tầng 4: Thử Gemini
    if (!reply) {
      console.log('🔄 All fail -> Try Gemini...');
      reply = await callGemini(systemPrompt, message, history);
    }

    if (reply) {
      console.log('✅ AI Reply OK (' + reply.substring(0, 30) + '...)');
    } else {
      console.error('❌ ALL AI PROVIDERS FAILED! Check your API Keys.');
    }

    res.json({ reply: reply || null, source: reply ? 'ai' : 'none' });
  } catch (err) {
    console.error('Chatbot error:', err.message);
    res.json({ reply: null, source: 'error' });
  }
};
