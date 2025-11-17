import User from '../models/User.js'

export async function ensureDefaultUsers() {
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin360@loan.com'
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin360'
  const shopkeeperEmail = process.env.DEFAULT_SHOPKEEPER_EMAIL || 'shopkeeper@lms.com'
  const shopkeeperPassword = process.env.DEFAULT_SHOPKEEPER_PASSWORD || 'shop123'

  const admin = await User.findOne({ email: adminEmail })
  if (!admin) {
    await User.create({
      name: process.env.DEFAULT_ADMIN_NAME || 'Admin 360',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    })
    console.log(`Default admin created: ${adminEmail}`)
  }

  if (process.env.SEED_SHOPKEEPER !== 'false') {
    const shopkeeper = await User.findOne({ email: shopkeeperEmail })
    if (!shopkeeper) {
      await User.create({
        name: process.env.DEFAULT_SHOPKEEPER_NAME || 'Shopkeeper User',
        email: shopkeeperEmail,
        password: shopkeeperPassword,
        role: 'shopkeeper',
      })
      console.log(`Default shopkeeper created: ${shopkeeperEmail}`)
    }
  }
}


