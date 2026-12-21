import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, IdCard, Lock, User } from 'lucide-react'
import { AuthLayout } from '../layouts/AuthLayout'
import { Input } from '../components/Input'
import { Button } from '../components/Button'
import { Alert } from '../components/Alert'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { parseApiError } from '../services/apiClient'

interface FormErrors {
  fullName?: string
  userName?: string
  password?: string
  confirmPassword?: string
}

export function RegisterPage() {
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [apiError, setApiError] = useState<string | null>(null)

  function validate(): boolean {
    const next: FormErrors = {}
    const trimmedName = fullName.trim()
    const trimmedUser = userName.trim()

    if (!trimmedName) {
      next.fullName = 'Full name is required.'
    } else if (trimmedName.length > 100) {
      next.fullName = 'Full name must be 100 characters or fewer.'
    }

    if (!trimmedUser) {
      next.userName = 'Username is required.'
    } else if (trimmedUser.length < 3 || trimmedUser.length > 50) {
      next.userName = 'Username must be between 3 and 50 characters.'
    }

    if (!password) {
      next.password = 'Password is required.'
    } else if (password.length < 8 || password.length > 100) {
      next.password = 'Password must be between 8 and 100 characters.'
    }

    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.'
    }

    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setApiError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      const created = await register({
        fullName: fullName.trim(),
        userName: userName.trim(),
        password,
      })
      toast.success('Account registered', `Chemist account @${created.userName} created.`)
      navigate('/login', {
        replace: true,
        state: { registeredUser: created.userName },
      })
    } catch (error) {
      setApiError(parseApiError(error).message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create chemist account"
      subtitle="Register a new pharmacy operator account to access Our Chemist."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {apiError && (
          <Alert tone="error" title="Registration failed">
            {apiError}
          </Alert>
        )}

        <Input
          label="Full name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="e.g. Dr. Amaka Okafor"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value)
            if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }))
          }}
          error={errors.fullName}
          leftElement={<IdCard className="h-4 w-4" />}
          required
        />

        <Input
          label="Username"
          name="userName"
          type="text"
          autoComplete="username"
          placeholder="3–50 characters (stored lowercase)"
          value={userName}
          onChange={(e) => {
            setUserName(e.target.value)
            if (errors.userName) setErrors((prev) => ({ ...prev, userName: undefined }))
          }}
          hint="Usernames are normalized to lowercase by the backend."
          error={errors.userName}
          leftElement={<User className="h-4 w-4" />}
          required
        />

        <Input
          label="Password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
          }}
          error={errors.password}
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

        <Input
          label="Confirm password"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            if (errors.confirmPassword)
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
          }}
          error={errors.confirmPassword}
          leftElement={<Lock className="h-4 w-4" />}
          required
        />

        <Button type="submit" size="lg" loading={submitting} className="w-full">
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}
