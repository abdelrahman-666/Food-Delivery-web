import { createContext, useContext, useReducer, useEffect } from 'react'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)

// loadedFor = the userId whose saved cart was loaded (prevents saving too early)
const emptyCart = { restaurant: null, items: [], loadedFor: null }

// The reducer: takes the current cart + an action, returns the new cart
function cartReducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return {
        restaurant: action.restaurant,
        items: action.items,
        loadedFor: action.userId,
      }

    case 'ADD': {
      const found = state.items.find((i) => i.menuItemId === action.item.menuItemId)
      if (found) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.menuItemId === action.item.menuItemId
              ? { ...i, quantity: Math.min(i.quantity + 1, 50) }
              : i
          ),
        }
      }
      return {
        ...state,
        restaurant: action.restaurant,
        items: [...state.items, { ...action.item, quantity: 1 }],
      }
    }

    case 'REPLACE':
      return {
        ...state,
        restaurant: action.restaurant,
        items: [{ ...action.item, quantity: 1 }],
      }

    case 'REMOVE': {
      const items = state.items.filter((i) => i.menuItemId !== action.menuItemId)
      return { ...state, restaurant: items.length > 0 ? state.restaurant : null, items }
    }

    case 'SET_QUANTITY': {
      // Quantity must stay between 1 and 50 (the API rejects anything else)
      const q = Math.max(1, Math.min(action.quantity, 50))
      return {
        ...state,
        items: state.items.map((i) =>
          i.menuItemId === action.menuItemId ? { ...i, quantity: q } : i
        ),
      }
    }

    case 'CLEAR':
      return { ...state, restaurant: null, items: [] }

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.userId
  const key = `talabat_cart_${userId}`

  const [cart, dispatch] = useReducer(cartReducer, emptyCart)

  // Reload the cart whenever the logged-in user changes
  useEffect(() => {
    const saved = userId ? localStorage.getItem(key) : null
    if (saved) {
      const data = JSON.parse(saved)
      dispatch({ type: 'LOAD', restaurant: data.restaurant, items: data.items, userId })
    } else {
      dispatch({ type: 'LOAD', restaurant: null, items: [], userId: userId ?? null })
    }
  }, [userId])

  // Save the cart on every change (only after this user's cart was loaded)
  useEffect(() => {
    if (!userId || cart.loadedFor !== userId) return
    localStorage.setItem(key, JSON.stringify({ restaurant: cart.restaurant, items: cart.items }))
  }, [cart, userId])

  // Returns false if the item belongs to another restaurant
  // (the page then shows ConfirmModal and calls replaceCart if the user agrees)
  function addItem(rest, item) {
    if (cart.restaurant && cart.restaurant.restaurantId !== rest.restaurantId) {
      return false
    }
    dispatch({
      type: 'ADD',
      restaurant: { restaurantId: rest.restaurantId, name: rest.name, deliveryFee: rest.deliveryFee ?? 0 },
      item,
    })
    return true
  }

  function replaceCart(rest, item) {
    dispatch({
      type: 'REPLACE',
      restaurant: { restaurantId: rest.restaurantId, name: rest.name, deliveryFee: rest.deliveryFee ?? 0 },
      item,
    })
  }

  function removeItem(menuItemId) {
    dispatch({ type: 'REMOVE', menuItemId })
  }

  function setQuantity(menuItemId, quantity) {
    dispatch({ type: 'SET_QUANTITY', menuItemId, quantity })
  }

  function clearCart() {
    dispatch({ type: 'CLEAR' })
  }

  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0)

  const value = {
    restaurantId: cart.restaurant?.restaurantId ?? null,
    restaurantName: cart.restaurant?.name ?? '',
    deliveryFee: cart.restaurant?.deliveryFee ?? 0,
    items: cart.items,
    subtotal,
    itemCount,
    addItem,
    replaceCart,
    removeItem,
    setQuantity,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext)
}
