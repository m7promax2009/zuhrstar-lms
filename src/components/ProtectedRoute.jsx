import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'

const ProtectedRoute = () => {
	const { user, accessToken } = useSelector(state => state.auth)
	const isAuthenticated = Boolean(user || accessToken)
	return isAuthenticated ? <Outlet /> : <Navigate to='/login' replace />
}

export default ProtectedRoute
