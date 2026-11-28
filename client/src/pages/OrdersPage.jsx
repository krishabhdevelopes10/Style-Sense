import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../hooks/useStore.js'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function OrdersPage() {
  const { handleError, loadOrders, openAuth, user } = useStore()
  const [orders, setOrders] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return
    loadOrders().then(setOrders).catch(handleError)
  }, [handleError, loadOrders, user])

  return (
    <section className="view content-width inner-view" id="orders-view">
      <div className="page-heading">
        <p className="eyebrow">The good things on their way</p>
        <h1>
          Your <em>orders.</em>
        </h1>
      </div>
      {!user ? (
        <div className="empty-panel">
          <h2>Sign in to view your orders.</h2>
          <button className="button button-dark" type="button" onClick={() => openAuth('login')}>
            Sign in
          </button>
        </div>
      ) : orders.length ? (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-heading">
                <span>
                  <strong>{order.number}</strong> · {new Date(order.createdAt).toLocaleDateString()}
                </span>
                <strong>{money.format(order.total)}</strong>
              </div>
              <div className="order-products">
                {order.items.slice(0, 3).map((item) => (
                  <img key={item.productId} src={item.product.image} alt="" />
                ))}
                <p>
                  {order.items.map((item) => (
                    <span key={`${item.productId}-${item.size}`}>
                      {item.product.name} · {item.size} × {item.quantity}
                      <br />
                    </span>
                  ))}
                </p>
                <p className="order-total">
                  Order placed
                  <br />
                  <strong>Demo order</strong>
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-panel">
          <span>✳</span>
          <h2>Every good thing starts somewhere.</h2>
          <p>Your placed orders will show up here.</p>
          <button className="button button-dark" type="button" onClick={() => navigate('/')}>
            Explore the collection
          </button>
        </div>
      )}
    </section>
  )
}

export default OrdersPage
