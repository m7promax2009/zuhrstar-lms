import {
	BookCheck,
	BookOpenCheck,
	DoorOpen,
	Home,
	Medal,
	NotebookPen,
	ShoppingBag,
} from 'lucide-react'
import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Logo from '../assets/logo.png'
import { logout } from '../redux/authSlice'
import { useDispatch } from 'react-redux'

const Aside = () => {
	const dispatch = useDispatch()

	const pages = [
		{ title: 'Home',         path: '/',             icon: Home        },
		{ title: 'Lessons',      path: '/lessons',      icon: BookCheck   },
		{ title: 'Marks',        path: '/marks',        icon: BookOpenCheck },
		{ title: 'Ranking',      path: '/ranking',      icon: Medal       },
		{ title: 'ExtraLessons', path: '/extra-lessons', icon: NotebookPen },
		{ title: 'Shop',         path: '/Shop',         icon: ShoppingBag },
	]

	const location = useLocation()

	return (
		<div className='w-[250px] px-[16px] h-screen py-[36px] flex flex-col gap-[32px] bg-white border-r border-[#eaf3ff] shadow-[4px_0_24px_rgba(52,140,255,0.06)]'>
			{/* Logo */}
			<div className='px-[4px]'>
				<img className='w-[140px]' src={Logo} alt='logo' />
			</div>

			{/* Nav + Logout */}
			<div className='flex flex-col justify-between h-full'>
				{/* Nav links */}
				<div className='flex flex-col gap-[6px]'>
					{pages.map(v => {
						const isActive = location.pathname === v.path
						const Icon = v.icon
						return (
							<NavLink
								key={v.title}
								to={v.path}
								className={`flex items-center gap-[12px] px-[14px] py-[11px] w-full rounded-[12px] transition-all duration-200 ${
									isActive
										? 'bg-[#348cff] shadow-[0_4px_16px_rgba(52,140,255,0.35)]'
										: 'bg-transparent hover:bg-[#eaf3ff]'
								}`}
							>
								<Icon
									size={20}
									color={isActive ? '#ffffff' : '#7c8594'}
									strokeWidth={isActive ? 2.5 : 2}
								/>
								<p
									className={`font-[Nunito_Sans] font-[600] text-[15px] transition-colors duration-200 ${
										isActive ? 'text-white' : 'text-[#7c8594]'
									}`}
								>
									{v.title}
								</p>
							</NavLink>
						)
					})}
				</div>

				{/* Logout */}
				<button
					onClick={() => dispatch(logout())}
					className='flex items-center gap-[12px] px-[14px] py-[11px] rounded-[12px] bg-[#fff0f3] hover:bg-[#ffd6de] w-full text-[#FF4D6A] font-[Nunito_Sans] font-[600] text-[15px] transition-all duration-200'
				>
					<DoorOpen size={20} color='#FF4D6A' />
					LogOut
				</button>
			</div>
		</div>
	)
}

export default Aside