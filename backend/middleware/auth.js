import jwt from 'jsonwebtoken';

export const auth = (req, res, next) => {
  // Get token from header
  const authHeader = req.header('Authorization');
  
  if (!authHeader) {
    return res.status(401).json({ message: 'No authorization header, access denied' });
  }

  // Extract bearer token
  const token = authHeader.startsWith('Bearer ') 
    ? authHeader.substring(7, authHeader.length) 
    : authHeader;

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'skillgap_ai_jwt_super_secret_key_12345!');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(440).json({ message: 'Session expired or invalid token' });
  }
};
