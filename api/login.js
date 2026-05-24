const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { password } = req.body;
  if (!password || typeof password !== 'string') {
    return res.status(400).json({ error: 'Password required' });
  }

  const sanitized = password.trim().slice(0, 256);
  if (!sanitized) {
    return res.status(400).json({ error: 'Password required' });
  }

  const { data: clients, error } = await supabase
    .from('clients')
    .select('id, first_name, last_name, password_hash');

  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error' });
  }

  let matched = null;
  for (const client of clients) {
    if (await bcrypt.compare(password, client.password_hash)) {
      matched = client;
      break;
    }
  }

  if (!matched) {
    // Consistent timing to resist enumeration
    await bcrypt.hash('dummy', 12);
    return res.status(401).json({ error: 'Invalid password' });
  }

  const token = jwt.sign(
    { clientId: matched.id, first_name: matched.first_name, last_name: matched.last_name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.status(200).json({ success: true, first_name: matched.first_name, last_name: matched.last_name, token });
};