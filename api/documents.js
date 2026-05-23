const { createClient } = require('@supabase/supabase-js');
const jwt = require('jsonwebtoken');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const token = authHeader.slice(7);

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid' });
  }

  const { data: files, error } = await supabase.storage
    .from('client-docs')
    .list(payload.clientId, { sortBy: { column: 'created_at', order: 'desc' } });

  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not fetch documents' });
  }

  if (!files || files.length === 0) {
    return res.status(200).json({ client: payload.name, documents: [] });
  }

  const signedUrls = await Promise.all(
    files.map(async (file) => {
      const { data } = await supabase.storage
        .from('client-docs')
        .createSignedUrl(`${payload.clientId}/${file.name}`, 3600);
      return {
        name: file.name,
        url: data?.signedUrl ?? null,
        size: file.metadata?.size ?? null,
        created_at: file.created_at,
      };
    })
  );

  return res.status(200).json({ client: payload.name, documents: signedUrls });
};