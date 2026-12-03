// DEMONSTRATION authentication. No passwords are checked or stored.
// Replace with real backend authentication (ENDPOINTS.base + '/auth/...').
import { local } from './storage'

const DEMO_USER = { id: 'demo-user', name: 'Demo User', email: 'demo@medinteract.example', role: 'admin', demo: true }

export const authService = {
  current() {
    return local.get('auth.user', local.get('auth.loggedOut', false) ? null : DEMO_USER)
  },
  async login({ email, name, role = 'user' }) {
    const user = { id: 'demo-' + email, name: name || email.split('@')[0], email, role, demo: true }
    local.set('auth.user', user)
    local.remove('auth.loggedOut')
    return user
  },
  async register({ name, email, role }) {
    return this.login({ name, email, role })
  },
  async update(patch) {
    const user = { ...this.current(), ...patch }
    local.set('auth.user', user)
    return user
  },
  async logout() {
    local.remove('auth.user')
    local.set('auth.loggedOut', true)
  },
}
