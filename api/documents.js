const { createClient } = require('@supabase/supabase-js');
const jwt = require('jsonwebtoken');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Verify authenticated user
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const token = authHeader.slice(7);

  if (!token) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Verify active session
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid' });
  }

  // Get documents by user ID, using Supabase RPC function
  const { data: documents, error } = await supabase
    .rpc('get_client_documents', { p_client_id: payload.clientId });

  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Could not fetch documents' });
  }

  if (!documents || documents.length === 0) {
    return res.status(200).json({ client: payload.name, documents: [] });
  }

  // Return document data
  const signedUrls = await Promise.all(
    documents.map(async (doc) => {
      const { data } = await supabase.storage
        .from('client-docs')
        .createSignedUrl(doc.storage_path, 3600);
      return {
        name: doc.name,
        url: data?.signedUrl ?? null,
        type: doc.type,
        created_at: doc.created_at,
      };
    })
  );

  return res.status(200).json({ client: payload.name, documents: signedUrls });
};