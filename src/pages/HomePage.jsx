import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axiosClient from '../api/axiosClient'
import { useLogo } from '../utils/useLogo'
import Spinner from '../components/Spinner'
import { CUISINES } from '../constants/cuisines'
import { useAuth } from '../context/AuthContext'
import './HomePage.css'

const toPath = (cuisine) => `/restaurants?cuisine=${encodeURIComponent(cuisine)}`
const byRatingList = (list) =>
    [...list].sort((a, b) => b.averageRating - a.averageRating || b.reviewCount - a.reviewCount)

// One line icon per cuisine, plus the three ordering steps
const ICONS = {
    Egyptian: 'M2 20 12 4l10 16Z M12 4l3 16',
    Italian: 'M3 12h18a9 8 0 0 1-18 0Z M7 12c0-5 6-3 5-8 M12 12c0-5 6-3 5-8',
    Burgers: 'M4 10a8 6 0 0 1 16 0Z M3 13.5h18 M4 17h16a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z',
    Pizza: 'M12 21 3 6c5-4 13-4 18 0Z M5 9c4-3 10-3 14 0 M10 12h.01 M14 11h.01 M12 16h.01',
    Seafood: 'M3 12c4-7 11-7 15 0-4 7-11 7-15 0Z M18 12l3-4v8Z M7 11h.01',
    Grill: 'M4 9h16a8 7 0 0 1-16 0Z M8 15l-3 6 M16 15l3 6 M9 2c-2 2 2 2 0 4 M15 2c-2 2 2 2 0 4',
    'Middle Eastern': 'M3 21 21 3 M6 14l4 4 M10 10l4 4 M14 6l4 4',
    'Fast Food': 'M6 10l1 11h10l1-11c-3 3-9 3-12 0Z M8 11V4 M12 12V2 M16 11V5',
    Asian: 'M3 12h18a9 8 0 0 1-18 0Z M5 9 20 2 M8 10l13-4',
    Desserts: 'M5 12a7 6 0 0 1 14 0Z M6 12l2 9h8l2-9 M12 6V3',
    French: 'M3 17c1-8 5-11 9-11s8 3 9 11l-5-2c-2-2-6-2-8 0Z M9 7l-1 8 M15 7l1 8',
    Mexican: 'M3 18a9 10 0 0 1 18 0Z M5 10l2-2 2 1 3-3 3 3 2-1 2 2',
    Indian: 'M5 11h14v3a7 6 0 0 1-14 0Z M3 11h18 M12 11V8 M9 2c-2 2 2 2 0 4 M15 2c-2 2 2 2 0 4',
    menu: 'M6 2h12v20H6Z M9 7h6 M9 11h6 M9 15h3',
    bag: 'M5 8h14l1 13H4Z M9 11V6a3 3 0 0 1 6 0v5',
    scooter: 'M3 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M17 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M7 17h8l3-9h-3 M3 14c0-4 7-4 8 0 M3 9h6v3H3Z',
}

const STEPS = [
    ['menu', 'Choose a restaurant', 'Compare ratings, delivery times and fees, then open a menu.'],
    ['bag', 'Fill your cart', 'Add your favourite dishes, sign in and check out.'],
    ['scooter', 'Follow your order', 'Watch its status from the kitchen to your door.'],
]

function Icon({ name }) {
    return (
        <svg className="hp-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS[name]} />
        </svg>
    )
}

function useRestaurants() {
    const [state, setState] = useState({ status: 'loading', all: [], dishes: {} })

    useEffect(() => {
        let cancelled = false

        async function load() {
            try {
                const res = await axiosClient.get('/restaurants', { params: { page: 1, pageSize: 50 } })
                const all = res.data.items ?? []
                if (cancelled) return
                setState({ status: 'ready', all, dishes: {} })

                // Restaurants have no image field, so borrow photos from the menus on show
                const shown = byRatingList(all).slice(0, 8)
                const ids = [...new Set(shown.map((r) => r.restaurantId))]
                const responses = await Promise.allSettled(
                    ids.map((id) => axiosClient.get(`/restaurants/${id}/menu-items`)),
                )
                if (cancelled) return
                const dishes = Object.fromEntries(
                    ids.map((id, i) => [id, responses[i].value?.data?.find((m) => m.imageUrl?.trim())]),
                )
                setState({ status: 'ready', all, dishes })
            } catch {
                if (!cancelled) setState({ status: 'error', all: [], dishes: {} })
            }
        }

        load()
        return () => {
            cancelled = true
        }
    }, [])

    return state
}

function Photo({ dish, icon }) {
    const [failed, setFailed] = useState(false)

    if (!dish || failed) {
        return <span className="hm-photo hm-photo--empty" aria-hidden="true">{icon ?? '🍽️'}</span>
    }

    return <img className="hm-photo" src={dish.imageUrl} alt={dish.title} onError={() => setFailed(true)} />
}

// Dishes from a signed-in customer's latest orders, with today's price and photo
function useOrderAgain(enabled) {
    const [dishes, setDishes] = useState([])

    useEffect(() => {
        if (!enabled) return
        let cancelled = false
        const values = (results) => results.filter((r) => r.status === 'fulfilled').map((r) => r.value.data)

        async function load() {
            try {
                const res = await axiosClient.get('/orders/my', { params: { page: 1, pageSize: 10 } })
                const recent = (res.data.items ?? []).filter((o) => o.status !== 'Cancelled').slice(0, 5)
                const orders = values(await Promise.allSettled(recent.map((o) => axiosClient.get(`/orders/${o.orderId}`))))
                const ids = [...new Set(orders.map((o) => o.restaurantId))]
                const menus = values(await Promise.allSettled(ids.map((id) => axiosClient.get(`/restaurants/${id}/menu-items`))))
                const onMenu = new Map(menus.flat().map((m) => [m.menuItemId, m]))
                const places = new Map(orders.map((o) => [o.restaurantId, o.restaurantName]))
                const ordered = [...new Set(orders.flatMap((o) => o.items.map((i) => i.menuItemId)))]
                const found = ordered
                    .map((id) => onMenu.get(id))
                    .filter((m) => m && m.isAvailable !== false)
                    .slice(0, 4)
                    .map((m) => ({ ...m, place: places.get(m.restaurantId) }))
                if (!cancelled) setDishes(found)
            } catch {
                // Optional section, so it stays hidden if orders can't be loaded
            }
        }

        load()
        return () => {
            cancelled = true
        }
    }, [enabled])

    return enabled ? dishes : []
}

// Icons grow as the pointer gets near them, like a dock
function CuisineDock() {
    const magnify = (e) => {
        if (e.pointerType !== 'mouse') return
        for (const item of e.currentTarget.children) {
            const box = item.getBoundingClientRect()
            const distance = Math.hypot(e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2)
            item.style.setProperty('--near', Math.max(0, 1 - distance / 170).toFixed(3))
        }
    }
    const reset = (e) => {
        for (const item of e.currentTarget.children) item.style.setProperty('--near', 0)
    }

    return (
        <section className="hp-section">
            <h2>Pick your craving</h2>
            <div className="hp-dock" onPointerMove={magnify} onPointerLeave={reset}>
                {CUISINES.map((name) => (
                    <Link key={name} to={toPath(name)}>
                        <span><Icon name={name} /></span>
                        {name}
                    </Link>
                ))}
            </div>
        </section>
    )
}

// Tracks the pointer so the card can lean towards it and catch the light
const tilt = (e) => {
    const card = e.currentTarget
    const box = card.getBoundingClientRect()
    const x = (e.clientX - box.x) / box.width
    const y = (e.clientY - box.y) / box.height
    card.style.setProperty('--rx', `${(0.5 - y) * 16}deg`)
    card.style.setProperty('--ry', `${(x - 0.5) * 16}deg`)
    card.style.setProperty('--x', `${x * 100}%`)
    card.style.setProperty('--y', `${y * 100}%`)
}
const level = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
}

function HomePage() {
    const logo = useLogo()
    const { isAuthenticated, role } = useAuth()
    const { status, all, dishes: photos } = useRestaurants()
    const past = useOrderAgain(isAuthenticated && role === 'Customer')

    const withDish = (r) => ({ ...r, dish: photos[r.restaurantId] })
    const dishes = byRatingList(all).slice(0, 6).map(withDish).filter((r) => r.dish).slice(0, 3)
    const plateIcons = ['🍔', '🍕', '🍜']
    const listed = byRatingList(all).slice(0, 8).map(withDish)
    const cuisines = CUISINES.filter((name) => all.some((r) => r.cuisineCategory === name)).map((name) => ({ name }))

    const account = []
    if (!isAuthenticated) account.push(['/login', 'Sign in'], ['/register', 'Create an account'])
    else {
        if (role === 'Customer') account.push(['/cart', 'Your cart'], ['/my-orders', 'My orders'])
        account.push(['/profile', 'Profile'])
    }

    return (
        <main className="hm">
            <section className="hm-hero hm-wrap">
                <div>
                    <h1>Hungry now? Dinner’s on its way.</h1>
                    <p>Pick a restaurant, fill your cart and follow your order to the door.</p>
                    <div className="hm-actions">
                        <Link to="/restaurants" className="hm-btn">Find your food</Link>
                        <a href="#how" className="hm-link">How ordering works</a>
                    </div>
                </div>

                <div className="hm-table">
                    {[0, 1, 2].map((i) => {
                        const r = dishes[i]
                        const plate = <Photo key={r?.dish.menuItemId} dish={r?.dish} icon={plateIcons[i]} />
                        return r ? (
                            <Link key={i} to={`/restaurants/${r.restaurantId}`} className={`hm-plate hm-plate--${i}`}>
                                {plate}
                                <span className="hm-tag">{r.dish.title}</span>
                            </Link>
                        ) : (
                            <div key={i} className={`hm-plate hm-plate--${i}`}>{plate}</div>
                        )
                    })}
                    <span className="hm-scooter" aria-hidden="true">🛵</span>
                </div>
            </section>

            <div className="hp">
                <div className="hm-wrap">
                    <CuisineDock />

                    {past.length > 0 && (
                        <section className="hp-again">
                            <h2>Order again</h2>
                            <div className="hp-tilts">
                                {past.map((d) => (
                                    <Link key={d.menuItemId} to={`/restaurants/${d.restaurantId}`} className="hp-tilt"
                                        onPointerMove={tilt} onPointerLeave={level}>
                                        <Photo dish={d.imageUrl?.trim() ? d : null} icon={d.title[0]} />
                                        <span className="hp-tilt__text">
                                            <strong>{d.title}</strong>
                                            <small>{d.place}</small>
                                            <b>{Number(d.price).toFixed(2)} EGP</b>
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="hp-section">
                        <div className="hp-head">
                            <h2>Top rated restaurants</h2>
                            <Link to="/restaurants">All restaurants</Link>
                        </div>
                        {status === 'loading' && <Spinner message="Loading restaurants..." />}
                        {status === 'error' && (
                            <p>We couldn’t load restaurants. <Link to="/restaurants">Try the restaurant list</Link>.</p>
                        )}
                        {status === 'ready' && listed.length === 0 && <p>No restaurants are available right now.</p>}
                        <ol className="hp-flow">
                            {listed.slice(0, 6).map((r, i) => (
                                <li key={r.restaurantId}>
                                    <Link to={`/restaurants/${r.restaurantId}`}>
                                        <span className="hp-flow__rank">{i + 1}</span>
                                        <span className="hp-flow__thumb"><Photo key={r.dish?.menuItemId} dish={r.dish} icon={r.name[0]} /></span>
                                        <span className="hp-flow__name">
                                            <strong>{r.name}</strong>
                                            <small>{r.cuisineCategory}, {r.estimatedDeliveryMinutes} mins, {Number(r.deliveryFee).toFixed(2)} EGP delivery</small>
                                        </span>
                                        <b>{r.reviewCount > 0 ? `★ ${Number(r.averageRating).toFixed(1)}` : 'New'}</b>
                                        <span className="hp-flow__run" aria-hidden="true">
                                            <span>
                                                {Array.from({ length: 8 }, (_, n) => (
                                                    <span key={n}>
                                                        {r.name}
                                                        {r.dish ? <img src={r.dish.imageUrl} alt="" /> : <Icon name={r.cuisineCategory} />}
                                                    </span>
                                                ))}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>

                <section id="how" className="hp-how">
                    <div className="hm-wrap">
                        <h2>From menu to doorstep</h2>
                        <p>Ordering takes three steps.</p>
                        <ol>
                            {STEPS.map(([icon, title, text]) => (
                                <li key={title}>
                                    <span className="hp-how__art"><Icon name={icon} /></span>
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                </li>
                            ))}
                        </ol>
                        <Link to={isAuthenticated ? '/restaurants' : '/login'} className="hm-btn">Start your order</Link>
                    </div>
                </section>
            </div>

            <footer className="hp-footer">
                <div className="hm-wrap hp-footer__main">
                    <div>
                        <img src={logo} alt="Talabat" />
                        <p>Food from your favourite restaurants, delivered to your door.</p>
                    </div>
                    <nav aria-label="Cuisines">
                        <h3>Cuisines</h3>
                        {cuisines.slice(0, 5).map((c) => <Link key={c.name} to={toPath(c.name)}>{c.name}</Link>)}
                        <Link to="/restaurants">All restaurants</Link>
                    </nav>
                    <nav aria-label="Account">
                        <h3>Your account</h3>
                        {account.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
                    </nav>
                </div>
                <p className="hm-wrap hp-footer__legal">© {new Date().getFullYear()} Talabat food delivery project</p>
            </footer>
        </main>
    )
}

export default HomePage