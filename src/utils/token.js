import jwt from 'jsonwebtoken'

export function generateTokens(user) {
  const payload = {
    id: user._id,
    email: user.email,
    role: user.role,
  }

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET || 'changeme', {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  })

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'changeme-refresh', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  })

  return { accessToken, refreshToken }
}


