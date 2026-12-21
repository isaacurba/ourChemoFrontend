import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, User } from 'lucide-react'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/Input'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { parseApiError } from '../services/apiClient'

interface LocationState {
  from?: string
  registeredUser?: string
}

export function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = (location.state as LocationState | null) ?? {}
  const { login } = useAuth()
  const toast = useToast()

  const [userName, setUserName] = useState(state.registeredUser ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMessage(null)

    if (!userName.trim()) {
      setErrorMessage('Please enter your chemist username.')
      return
    }
    if (!password) {
      setErrorMessage('Please enter your password.')
      return
    }

    setSubmitting(true)
    try {
      const session = await login({ userName, password })
      toast.success('Welcome back', `Signed in as @${session.userName}`)
      const target = state.from && state.from !== '/login' ? state.from : '/'
      navigate(target, { replace: true })
    } catch (error) {
      setErrorMessage(parseApiError(error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Enter your chemist credentials to manage inventory and record sales."
      footer={
        <>
          Need a chemist account?{' '}
          <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {state.registeredUser && !errorMessage && (
          <Alert tone="success" title="Account created">
            Account <strong>@{state.registeredUser}</strong> is ready. Sign in below to continue.
          </Alert>
        )}

        {errorMessage && (
          <Alert tone="error" title="Sign-in failed">
            {errorMessage}
          </Alert>
        )}

        <Input
          label="Username"
          name="userName"
          type="text"
          autoComplete="username"
          autoFocus
          placeholder="e.g. chemist1"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          leftElement={<User className="h-4 w-4" />}
          required
        />

        <Input
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftElement={<Lock className="h-4 w-4" />}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="rounded p-1 text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          required
        />

        <Button type="submit" size="lg" loading={submitting} className="w-full">
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
