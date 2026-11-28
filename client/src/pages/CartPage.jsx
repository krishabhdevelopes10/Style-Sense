import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore.js'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function CartPage() {
  const { cart, handleError, loadCart, placeOrder, removeCartItem, updateCartItem } = useStore()
  const navigate = useNavigate()
  const items = cart.items || []
  const shipping = cart.total >= 2500 ? 0 : 99

  useEffect(() => {
    loadCart().catch(handleError)
  }, [handleError, loadCart])

  async function checkout() {
    try {
      await placeOrder()
    } catch (error) {
      handleError(error)
    }
  }

  async function updateQuantity(productId, size, quantity) {
    try {
      await updateCartItem(productId, size, quantity)
    } catch (error) {
      handleError(error)
    }
  }

  async function removeItem(productId, size) {
    try {
      await removeCartItem(productId, size)
    } catch (error) {
      handleError(error)
    }
  }

  return (
    <section className="view content-width inner-view" id="cart-view">
      <div className="page-heading">
        <p className="eyebrow">Your next good outfit</p>
        <h1>
          Your <em>shopping bag.</em>
        </h1>
      </div>
      {items.length ? (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => (
              <article className="cart-line" key={`${item.productId}-${item.size}`}>
                <img
                  className="cart-line-image"
                  src={item.product.image}
                  alt={item.product.name}
                />
                <div className="cart-line-details">
                  <p className="product-brand">{item.product.brand}</p>
                  <h3>{item.product.name}</h3>
                  <p className="cart-line-meta">Size: {item.size}</p>
                  <div className="cart-controls">
                    <label htmlFor={`quantity-${item.productId}-${item.size}`}>Qty</label>
                    <select
                      id={`quantity-${item.productId}-${item.size}`}
                      value={item.quantity}
                      aria-label={`Quantity of ${item.product.name}`}
                      onChange={(event) =>
                        updateQuantity(item.productId, item.size, event.target.value)
                      }
                    >
                      {Array.from({ length: 10 }, (_, index) => index + 1).map((quantity) => (
                        <option key={quantity} value={quantity}>
                          {quantity}
                        </option>
                      ))}
                    </select>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => removeItem(item.productId, item.size)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <span className="cart-line-price">
                  {money.format(item.product.price * item.quantity)}
                </span>
              </article>
            ))}
          </div>
          <aside className="cart-summary">
            <h2>A little summary</h2>
            <p className="summary-row">
              <span>Subtotal ({cart.itemCount} items)</span>
              <span>{money.format(cart.total)}</span>
            </p>
            <p className="summary-row">
              <span>Shipping</span>
              <span>{shipping ? money.format(shipping) : 'On us'}</span>
            </p>
            <p className="summary-row total">
              <span>Total</span>
              <span>{money.format(cart.total + shipping)}</span>
            </p>
            <p className="summary-note">
              Demo checkout only — no payment or shipping details are collected.
            </p>
            <button className="button button-dark button-full" type="button" onClick={checkout}>
              Place demo order <span aria-hidden="true">→</span>
            </button>
          </aside>
        </div>
      ) : (
        <div className="empty-panel">
          <span>▱</span>
          <h2>Something good belongs here.</h2>
          <p>Your next favourite is only a little browsing away.</p>
          <button className="button button-dark" type="button" onClick={() => navigate('/')}>
            Find your favourites
          </button>
        </div>
      )}
    </section>
  )
}

export default CartPage
