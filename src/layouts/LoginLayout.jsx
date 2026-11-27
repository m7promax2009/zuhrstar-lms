import { EyeClosed, EyeIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { login } from '../redux/authSlice'
import { useNavigate } from 'react-router-dom'
import { authAPI } from '../Api/api'
import Logo from '../assets/logo.png'

// ─── Splash Screen ────────────────────────────────────────────────────────────
const SplashScreen = ({ fading }) => {
	const [grown, setGrown] = useState(false)

	useEffect(() => {
		const t = setTimeout(() => setGrown(true), 50)
		return () => clearTimeout(t)
	}, [])

	return (
		<div
			style={{
				position: 'fixed',
				inset: 0,
				zIndex: 9999,
				backgroundColor: '#3F8CFF',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				transition: 'opacity 1s ease',
				opacity: fading ? 0 : 1,
			}}
		>
			<img
				src={Logo}
				alt='ZuhrStar'
				style={{
					width: grown ? 400 : 0,
					transition: 'width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
					filter: 'brightness(0) invert(1)',
				}}
			/>
		</div>
	)
}

// ─── Login Page ───────────────────────────────────────────────────────────────
const LoginLayout = () => {
	const dispatch = useDispatch()
	const navigate = useNavigate()

	const [splash, setSplash] = useState(true)
	const [splashVisible, setSplashVisible] = useState(true)
	const [showPassword, setShowPassword] = useState(false)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState(null)

	const [studentData, setStudentData] = useState({
		studentPhone: '',
		password: '',
	})

	// Splash: 3s show → fade out → unmount
	useEffect(() => {
		const fadeTimer = setTimeout(() => setSplashVisible(false), 3000)
		const removeTimer = setTimeout(() => setSplash(false), 3800)
		return () => {
			clearTimeout(fadeTimer)
			clearTimeout(removeTimer)
		}
	}, [])

	const handleSubmit = async e => {
		e.preventDefault()
		setLoading(true)
		setError(null)

		try {
			const { data } = await authAPI.login(studentData.studentPhone, studentData.password)
			dispatch(
				login({
					user: data.student,
					accessToken: data.accessToken,
					refreshToken: data.refreshToken,
				})
			)
			navigate('/')
		} catch (err) {
			setError('Invalid phone number or password')
		} finally {
			setLoading(false)
		}
	}

	return (
		<>
			{splash && <SplashScreen fading={!splashVisible} />}

			<div className='min-h-screen flex bg-[#f5f7ff]'>
				{/* Left panel */}
				<div className='hidden lg:flex w-1/2 bg-gradient-to-br from-[#3F8CFF] to-[#3F8CFF] flex-col items-center justify-center gap-8 p-16'>
					<img src={Logo} alt='ZuhrStar' className='w-[200px]' style={{ filter: 'brightness(0) invert(1)' }} />
					<div className='text-center'>
						<h2 className='text-white text-4xl font-bold leading-tight'>
							Welcome to<br />ZuhrStar LMS
						</h2>
						<p className='text-blue-100 mt-4 text-base opacity-80'>
							Your personal learning management system
						</p>
					</div>

					{/* Decorative blobs */}
					<div className='absolute bottom-10 left-10 w-40 h-40 bg-white opacity-5 rounded-full blur-3xl' />
					<div className='absolute top-20 left-20 w-24 h-24 bg-white opacity-5 rounded-full blur-2xl' />
				</div>

				{/* Right panel */}
				<div className='flex-1 flex items-center justify-center p-6'>
					<div className='w-full max-w-[420px]'>
						{/* Logo (mobile only) */}
						<div className='flex justify-center mb-8 lg:hidden'>
							<img src={Logo} alt='ZuhrStar' className='w-[140px]' />
						</div>

						<div className='bg-white rounded-2xl shadow-xl p-8 md:p-10'>
							<div className='mb-8'>
								<h1 className='text-2xl font-bold text-gray-900'>Sign in</h1>
								<p className='text-gray-500 text-sm mt-1'>Enter your credentials to continue</p>
							</div>

							<form onSubmit={handleSubmit} className='flex flex-col gap-5'>
								{/* Phone */}
								<div className='flex flex-col gap-1.5'>
									<label className='text-sm font-medium text-gray-700'>
										Phone number
									</label>
									<input
										type='text'
										placeholder='+998 -- --- -- --'
										required
										value={studentData.studentPhone}
										onChange={e =>
											setStudentData({ ...studentData, studentPhone: e.target.value })
										}
										className='px-4 py-3 rounded-xl border border-gray-200 outline-none text-sm
											bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-2
											focus:ring-blue-100 transition-all placeholder:text-gray-400'
									/>
								</div>

								{/* Password */}
								<div className='flex flex-col gap-1.5'>
									<label className='text-sm font-medium text-gray-700'>
										Password
									</label>
									<div
										className='flex items-center px-4 py-3 rounded-xl border border-gray-200
											bg-gray-50 focus-within:bg-white focus-within:border-blue-500
											focus-within:ring-2 focus-within:ring-blue-100 transition-all'
									>
										<input
											type={showPassword ? 'text' : 'password'}
											placeholder='••••••••'
											required
											value={studentData.password}
											onChange={e =>
												setStudentData({ ...studentData, password: e.target.value })
											}
											className='w-full bg-transparent outline-none text-sm placeholder:text-gray-400'
										/>
										<button
											type='button'
											onClick={() => setShowPassword(p => !p)}
											className='text-gray-400 hover:text-gray-600 transition-colors ml-2'
										>
											{showPassword ? <EyeClosed size={18} /> : <EyeIcon size={18} />}
										</button>
									</div>
								</div>

								{/* Error */}
								{error && (
									<div className='bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl'>
										{error}
									</div>
								)}

								{/* Submit */}
								<button
									type='submit'
									disabled={loading}
									className='mt-1 w-full bg-[#1a56db] hover:bg-[#1648c0] disabled:bg-gray-300
										text-white font-semibold py-3 rounded-xl text-sm transition-all
										active:scale-[0.98] shadow-sm shadow-blue-200'
								>
									{loading ? (
										<span className='flex items-center justify-center gap-2'>
											<span className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
											Signing in...
										</span>
									) : (
										'Sign In'
									)}
								</button>

								{/* Demo Account for Interviewers / Recruiters */}
								<div className='mt-2 p-3 bg-blue-50/90 border border-blue-200 rounded-xl text-center flex flex-col gap-2'>
									<span className='text-xs font-semibold text-blue-800'>💼 Intervyu / Portfolio uchun Demo Talaba:</span>
									<p className='text-[11px] text-gray-600 font-mono'>Tel: <b>+998909998877</b> | Parol: <b>Student123!</b></p>
									<button
										type='button'
										onClick={() => {
											setStudentData({
												studentPhone: '+998909998877',
												password: 'Student123!',
											})
										}}
										className='text-xs py-2 px-3 bg-[#1a56db] hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition'
									>
										⚡ Demo ma'lumotlarni to'ldirish (1-Click)
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			</div>
		</>
	)
}

export default LoginLayout
