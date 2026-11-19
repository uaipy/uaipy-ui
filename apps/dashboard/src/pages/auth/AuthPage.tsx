import { useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent, ClipboardEvent, InputHTMLAttributes } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { Button, Typography, notify } from '@uaipy/ui'
import { ChartNoAxesCombined, CircleCheck, Cpu, RefreshCw, UserRound } from 'lucide-react'
import { TokenDeliveryChannelSelector } from '../../components/auth/TokenDeliveryChannelSelector'
import { authService } from '../../services/auth-service'
import type {
  AccountType,
  AuthRequest,
  CodeRouteState,
  TokenDeliveryChannel,
} from '../../types/auth'
import logo from '../../assets/auth/logo.png'
import lineLogin from '../../assets/auth/line-login.svg'
import lineRegister from '../../assets/auth/line-register.svg'
import lineCode from '../../assets/auth/line-code.svg'
import './auth.css'

type AuthMode = 'login' | 'register' | 'code'

type AuthPageProps = { mode?: AuthMode }

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 2) return digits ? `(${digits}` : ''
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

function AuthAside({ mode }: { mode: AuthMode }) {
  const benefits =
    mode === 'register'
      ? [
          {
            id: 'signup',
            icon: <UserRound aria-hidden="true" />,
            text: <>Cadastro rápido e simples</>,
          },
          {
            id: 'free',
            icon: <CircleCheck aria-hidden="true" />,
            text: <>Completamente gratuito</>,
          },
        ]
      : mode === 'login'
        ? [
            {
              id: 'realtime',
              icon: <RefreshCw aria-hidden="true" />,
              text: (
                <>
                  Monitoramento em <strong>tempo real</strong>
                </>
              ),
            },
            {
              id: 'analytics',
              icon: <ChartNoAxesCombined aria-hidden="true" />,
              text: (
                <>
                  Análise de dados <strong>avançada</strong>
                </>
              ),
            },
            {
              id: 'devices',
              icon: <Cpu aria-hidden="true" />,
              text: (
                <>
                  <strong>Controle total</strong> dos seus dispositivos
                </>
              ),
            },
          ]
        : []

  return (
    <aside className="auth-aside">
      <div className="auth-aside-content">
        <div className="auth-aside-intro">
          <div className="auth-logo-crop">
            <img src={logo} alt="UAI.py" />
          </div>
          <p>
            {mode === 'register' ? (
              'Crie sua conta.'
            ) : mode === 'code' ? (
              'Falta pouco, informe o código para se autenticar.'
            ) : (
              <>
                Gerencie seus dispositivos IoT de forma <strong>simples</strong> e{' '}
                <strong>inteligente</strong>.
              </>
            )}
          </p>
          <img
            className="auth-line"
            src={mode === 'register' ? lineRegister : mode === 'code' ? lineCode : lineLogin}
            alt=""
          />
        </div>
        {benefits.length > 0 && (
          <ul className="auth-benefits">
            {benefits.map((item) => (
              <li key={item.id}>
                {item.icon} <span>{item.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}

function AuthField({
  id,
  label,
  hint,
  error,
  ...inputProps
}: {
  id: string
  label: string
  hint?: string
  error?: string
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...inputProps}
      />
      {error ? (
        <span className="auth-error" id={`${id}-error`}>
          {error}
        </span>
      ) : hint ? (
        <span className="auth-hint" id={`${id}-hint`}>
          {hint}
        </span>
      ) : null}
    </div>
  )
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function AuthPage({ mode = 'login' }: AuthPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const codeRoute = location.state as CodeRouteState | null
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [accountType, setAccountType] = useState<AccountType>('enthusiast')
  const [channel, setChannel] = useState<TokenDeliveryChannel>('email')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const codeInputs = useRef<Array<HTMLInputElement | null>>([])
  const register = useMutation({ mutationFn: authService.register })
  const requestCode = useMutation({ mutationFn: authService.requestCode })
  const verifyCode = useMutation({ mutationFn: authService.verifyCode })
  const isSubmitting = register.isPending || requestCode.isPending

  const emailIsValid = emailPattern.test(email.trim())
  const phoneIsValid = phone.replace(/\D/g, '').length === 11
  const registerIsValid = name.trim().length > 1 && phoneIsValid && emailIsValid
  const loginUsesPhone = mode === 'login' && channel === 'whatsapp'

  async function submitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (mode === 'register' && !registerIsValid) {
      const firstInvalidId =
        name.trim().length < 2
          ? 'register-name'
          : !phoneIsValid
            ? 'register-phone'
            : 'register-email'
      document.getElementById(firstInvalidId)?.focus()
      return
    }
    if (loginUsesPhone ? !phoneIsValid : !emailIsValid) {
      document.getElementById(loginUsesPhone ? 'login-phone' : 'login-email')?.focus()
      return
    }
    setError('')
    const request: AuthRequest = {
      channel,
      recipient: channel === 'whatsapp' ? phone : email.trim(),
    }
    try {
      if (mode === 'register') {
        await register.mutateAsync({ name: name.trim(), email: email.trim(), phone, accountType })
      }
      const message = await requestCode.mutateAsync(request)
      notify({ id: 'auth-code', variant: 'success', title: 'Código enviado', description: message })
      navigate('/validar-codigo', {
        state: { recipient: request.recipient, channel } satisfies CodeRouteState,
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível solicitar o código.')
    }
  }

  function changeDigit(index: number, value: string) {
    const next = [...digits]
    next[index] = value.replace(/\D/g, '').slice(-1)
    setDigits(next)
    setError('')
    if (next[index] && index < 5) codeInputs.current[index + 1]?.focus()
  }

  function handleCodeKey(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !digits[index] && index > 0)
      codeInputs.current[index - 1]?.focus()
  }

  function handleCodePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    event.preventDefault()
    setDigits(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ''))
    codeInputs.current[Math.min(pasted.length, 5)]?.focus()
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (digits.join('').length !== 6) {
      setError('Digite os 6 dígitos do código.')
      codeInputs.current[digits.findIndex((digit) => !digit)]?.focus()
      return
    }
    setError('')
    try {
      const user = await verifyCode.mutateAsync(digits.join(''))
      notify({ variant: 'success', title: `Bem-vindo, ${user.name?.split(' ')[0] ?? ''}` })
      navigate('/', { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível validar o código.')
      codeInputs.current[0]?.focus()
    }
  }

  async function resendCode() {
    if (!codeRoute) return
    setError('')
    try {
      const message = await requestCode.mutateAsync(codeRoute)
      setDigits(['', '', '', '', '', ''])
      notify({
        id: 'auth-code',
        variant: 'success',
        title: 'Novo código enviado',
        description: message,
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível solicitar outro código.')
    }
  }

  return (
    <div className="auth-page">
      <AuthAside mode={mode} />
      <main className="auth-panel">
        {mode === 'code' ? (
          <div className="auth-content auth-content-code">
            <header className="auth-heading">
              <Typography as="h1" size="2xl" weight="semibold">
                Validar código
              </Typography>
              <p>
                {codeRoute ? (
                  <>
                    Digite o código de <strong>6 dígitos</strong> enviado{' '}
                    {codeRoute.channel === 'whatsapp' ? 'por WhatsApp para' : 'para o e-mail'}{' '}
                    <strong>{codeRoute.recipient}</strong>.
                  </>
                ) : (
                  <>Inicie pelo login para solicitar um código.</>
                )}
              </p>
            </header>
            {codeRoute ? (
              <>
                <form className="auth-code-form" onSubmit={submitCode} noValidate>
                  <div className="auth-code-inputs" aria-label="Código de 6 dígitos">
                    {digits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(element) => {
                          codeInputs.current[index] = element
                        }}
                        value={digit}
                        onChange={(event) => changeDigit(index, event.target.value)}
                        onKeyDown={(event) => handleCodeKey(index, event)}
                        onPaste={handleCodePaste}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        aria-label={`Dígito ${index + 1} de 6`}
                        aria-invalid={!!error}
                        aria-describedby={error ? 'code-error' : undefined}
                      />
                    ))}
                  </div>
                  {error && (
                    <p className="auth-error auth-form-error" id="code-error" role="alert">
                      {error}
                    </p>
                  )}
                  <Button
                    className="auth-primary"
                    size="large"
                    type="submit"
                    loading={verifyCode.isPending}
                  >
                    {verifyCode.isPending ? 'Validando…' : 'Validar código'}
                  </Button>
                </form>
                <p className="auth-switch">
                  Deseja recomeçar?{' '}
                  <Button
                    variant="ghost"
                    type="button"
                    disabled={requestCode.isPending}
                    onClick={resendCode}
                  >
                    Solicitar novamente
                  </Button>
                </p>
              </>
            ) : (
              <p className="auth-switch">
                <Link to="/login">Ir para login</Link>
              </p>
            )}
          </div>
        ) : mode === 'register' ? (
          <div className="auth-content auth-content-register">
            <header className="auth-heading">
              <Typography as="h1" size="2xl" weight="semibold">
                Cadastro
              </Typography>
              <p>Primeiro, selecione o tipo de conta que deseja criar</p>
            </header>
            <div className="auth-account-types" role="group" aria-label="Tipo de conta">
              <Button
                variant="ghost"
                type="button"
                className={accountType === 'scientist' ? 'selected' : ''}
                aria-pressed={accountType === 'scientist'}
                onClick={() => setAccountType('scientist')}
              >
                <strong>Cientista</strong>
                <span>
                  Usar a plataforma para análise mais profunda e profissional dos dados coletados.
                </span>
              </Button>
              <Button
                variant="ghost"
                type="button"
                className={accountType === 'enthusiast' ? 'selected' : ''}
                aria-pressed={accountType === 'enthusiast'}
                onClick={() => setAccountType('enthusiast')}
              >
                <strong>Entusiasta</strong>
                <span>
                  Usar a plataforma de forma casual, para visualização de dados e estudos.
                </span>
              </Button>
            </div>
            <form className="auth-register-form" onSubmit={submitCredentials} noValidate>
              <AuthField
                id="register-name"
                label="*Nome"
                placeholder="Nome completo"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                error={
                  submitted && name.trim().length < 2 ? 'Informe seu nome completo.' : undefined
                }
                required
              />
              <AuthField
                id="register-phone"
                label="*Telefone"
                placeholder="(34) 99999-9999"
                hint="Digite apenas números"
                value={phone}
                onChange={(event) => setPhone(formatPhone(event.target.value))}
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                error={
                  submitted && !phoneIsValid
                    ? 'Informe um telefone com DDD e 11 dígitos.'
                    : undefined
                }
                required
              />
              <AuthField
                id="register-email"
                label="*E-mail"
                placeholder="email@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                autoComplete="email"
                error={submitted && !emailIsValid ? 'Informe um e-mail válido.' : undefined}
                required
              />
              <TokenDeliveryChannelSelector value={channel} onChange={setChannel} />
              {error && (
                <p className="auth-error auth-form-error" role="alert">
                  {error}
                </p>
              )}
              <Button className="auth-primary" size="large" type="submit" loading={isSubmitting}>
                {isSubmitting ? 'Continuando…' : 'Cadastrar'}
              </Button>
            </form>
            <p className="auth-switch">
              Já tem conta? <Link to="/login">Fazer login</Link>
            </p>
          </div>
        ) : (
          <div className="auth-content auth-content-login">
            <header className="auth-heading">
              <Typography as="h1" size="2xl" weight="semibold">
                Bem-vindo de volta
              </Typography>
              <p>
                Informe seu {loginUsesPhone ? 'telefone' : 'e-mail'} para continuar com um{' '}
                <strong>código</strong> de acesso.
              </p>
            </header>
            <form className="auth-login-form" onSubmit={submitCredentials} noValidate>
              <TokenDeliveryChannelSelector value={channel} onChange={setChannel} />
              {loginUsesPhone ? (
                <AuthField
                  id="login-phone"
                  label="Telefone (WhatsApp)"
                  placeholder="(34) 99999-9999"
                  hint="Digite apenas números"
                  value={phone}
                  onChange={(event) => setPhone(formatPhone(event.target.value))}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  error={
                    submitted && !phoneIsValid
                      ? 'Informe um telefone com DDD e 11 dígitos.'
                      : undefined
                  }
                  required
                />
              ) : (
                <AuthField
                  id="login-email"
                  label="E-mail"
                  placeholder="email@email.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  type="email"
                  autoComplete="email"
                  error={submitted && !emailIsValid ? 'Informe um e-mail válido.' : undefined}
                  required
                />
              )}
              {error && (
                <p className="auth-error auth-form-error" role="alert">
                  {error}
                </p>
              )}
              <Button className="auth-primary" size="large" type="submit" loading={isSubmitting}>
                {isSubmitting ? 'Continuando…' : 'Continuar'}
              </Button>
            </form>
            <p className="auth-switch">
              Primeira vez por aqui? <Link to="/cadastro">Faça seu cadastro</Link>
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
