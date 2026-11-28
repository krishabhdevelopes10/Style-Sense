import { useEffect, useRef, useState } from 'react'
import { useStore } from '../hooks/useStore.js'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function AuthDialog() {
  const { authMode, closeAuth, login, register, setAuthMode } = useStore()
  const dialogRef = useRef(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isRegister = authMode === 'register'

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      if (dialog?.open) dialog.close()
    }
  }, [])

  function closeDialog() {
    closeAuth()
    setErrorMessage('')
  }

  async function submit(event) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setIsSubmitting(true)
    setErrorMessage('')
    try {
      if (isRegister) {
        await register({
          name: values.get('name'),
          email: values.get('email'),
          password: values.get('password'),
        })
      } else {
        await login({
          email: values.get('email'),
          password: values.get('password'),
        })
      }
      closeDialog()
    } catch (error) {
      setErrorMessage(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      className="modal"
      ref={dialogRef}
      aria-labelledby="auth-title"
      onCancel={closeDialog}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeDialog()
      }}
    >
      <button className="modal-close" type="button" onClick={closeDialog} aria-label="Close">
        ×
      </button>
      <div className="modal-content auth-content">
        <span className="modal-mark">
          s<span>.</span>
        </span>
        <p className="eyebrow">Your style, your space</p>
        <h2 id="auth-title">
          {isRegister ? (
            <>
              Make yourself <em>at home.</em>
            </>
          ) : (
            <>
              Welcome <em>back.</em>
            </>
          )}
        </h2>
        <p className="modal-intro">
          {isRegister
            ? 'Create an account to make the good things yours.'
            : 'Sign in to save the pieces you love.'}
        </p>
        <form onSubmit={submit}>
          {isRegister && (
            <label className="form-field">
              Your name
              <input name="name" autoComplete="name" maxLength="60" required />
            </label>
          )}
          <label className="form-field">
            Email address
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label className="form-field">
            Password
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength="8"
              maxLength="200"
              required
            />
          </label>
          <p className="form-error" role="alert">
            {errorMessage}
          </p>
          <button className="button button-dark button-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait…' : isRegister ? 'Create my account' : 'Sign in'}
          </button>
        </form>
        <p className="switch-auth">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <button
            type="button"
            onClick={() => {
              setErrorMessage('')
              setAuthMode(isRegister ? 'login' : 'register')
            }}
          >
            {isRegister ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </div>
    </dialog>
  )
}

function ProductDialog() {
  const { addToCart, closeProduct, handleError, product, setNotice } = useStore()
  const dialogRef = useRef(null)
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.length === 1 ? product.sizes[0] : '',
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => {
      if (dialog?.open) dialog.close()
    }
  }, [product])

  async function addSelectedProduct() {
    if (!selectedSize) {
      setNotice('Choose a size before adding this piece to your bag.')
      return
    }
    try {
      await addToCart(product, selectedSize)
      closeProduct()
      setNotice('A good choice. Added to your bag.')
    } catch (error) {
      handleError(error)
    }
  }

  if (!product) return null

  return (
    <dialog
      className="modal product-modal"
      ref={dialogRef}
      aria-labelledby="product-title"
      onCancel={closeProduct}
      onClick={(event) => {
        if (event.target === dialogRef.current) closeProduct()
      }}
    >
      <button className="modal-close" type="button" onClick={closeProduct} aria-label="Close">
        ×
      </button>
      <div className="product-modal-content">
        <img className="product-modal-image" src={product.image} alt={product.name} />
        <div className="product-modal-details">
          <p className="product-brand">
            {product.brand} · {product.category}
          </p>
          <h2 id="product-title">{product.name}</h2>
          <p className="product-modal-price">
            {money.format(product.price)}{' '}
            <span className="old-price">{money.format(product.oldPrice)}</span>
          </p>
          <p className="product-description">{product.description}</p>
          <p className="size-heading">Choose your size</p>
          <div className="size-options">
            {product.sizes.map((size) => (
              <button
                className={`size-choice${size === selectedSize ? ' selected' : ''}`}
                key={size}
                type="button"
                aria-pressed={size === selectedSize}
                onClick={() => setSelectedSize(size)}
              >
                {size}
              </button>
            ))}
          </div>
          <button className="button button-dark" type="button" onClick={addSelectedProduct}>
            Add to bag <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </dialog>
  )
}

function StoreDialogs() {
  const { authMode, authOpen, notice, product, dismissNotice } = useStore()

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(dismissNotice, 2800)
    return () => window.clearTimeout(timer)
  }, [dismissNotice, notice])

  return (
    <>
      {authOpen && <AuthDialog key={authMode} />}
      {product && <ProductDialog key={product.id} />}
      <div className={`toast${notice ? ' visible' : ''}`} role="status" aria-live="polite">
        {notice}
      </div>
    </>
  )
}

export default StoreDialogs
