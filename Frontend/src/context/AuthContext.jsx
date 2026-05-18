import { createContext, useContext, useReducer, useEffect } from 'react'

const AuthContext = createContext(null)

const initialState = {
  user: null,
  token: null,
  loading: true,
  isAuthenticated: false,
}

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload.user, token: action.payload.token, isAuthenticated: true, loading: false }
    case 'LOGOUT':
      return { ...initialState, loading: false }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  useEffect(() => {
    const token = localStorage.getItem('ue_token')
    const user  = localStorage.getItem('ue_user')
    if (token && user) {
      dispatch({ type: 'LOGIN_SUCCESS', payload: { token, user: JSON.parse(user) } })
    } else {
      dispatch({ type: 'SET_LOADING', payload: false })
    }
  }, [])

  const login = (user, token) => {
    localStorage.setItem('ue_token', token)
    localStorage.setItem('ue_user', JSON.stringify(user))
    dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token } })
  }

  const logout = () => {
    localStorage.removeItem('ue_token')
    localStorage.removeItem('ue_user')
    dispatch({ type: 'LOGOUT' })
  }

  const updateUser = (updates) => {
    const updatedUser = { ...state.user, ...updates }
    localStorage.setItem('ue_user', JSON.stringify(updatedUser))
    dispatch({ type: 'UPDATE_USER', payload: updates })
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
