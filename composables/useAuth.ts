export const useAuth = () => {
  const user = useState<any>('auth_user', () => null)
  const loading = useState('auth_loading', () => false)

  const fetchUser = async () => {
    try {
      const data = await $fetch('/api/auth/me')
      user.value = (data as any).user
    } catch {
      user.value = null
    }
  }

  const login = async (email: string, password: string) => {
    const data = await $fetch('/api/auth/login', { method: 'POST', body: { email, password } })
    user.value = (data as any).user
    await navigateTo('/dashboard')
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    await navigateTo('/login')
  }

  const isRole = (...roles: string[]) => roles.includes(user.value?.role)
  const canManage = () => isRole('SUPER_ADMIN', 'ADMIN')
  const canDispatch = () => isRole('SUPER_ADMIN', 'ADMIN', 'DISPATCHER')

  return { user, loading, fetchUser, login, logout, isRole, canManage, canDispatch }
}
