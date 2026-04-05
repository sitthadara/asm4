import { slide as Menu } from 'react-burger-menu'
import { NavLink, useNavigate } from 'react-router-dom'
import { useCookies } from 'react-cookie'

import HomeIcon from '@mui/icons-material/Home'
import GroupsIcon from '@mui/icons-material/Groups';
import LogoutIcon from '@mui/icons-material/Logout'

import '../Sidebar.css'

export default function Sidebar() {
  const navigate = useNavigate()
  const [, , removeCookie] = useCookies(['token'])

  const logout = () => {
    removeCookie('token')
    navigate('/')
  }

  return (
    <Menu>
      <div className="menu-wrapper">
        <div className="menu-top">
          <NavLink to="/main" className="menu-item">
            <HomeIcon className="icon" />
            <span>หน้าหลัก</span>
          </NavLink>

          <NavLink to="/credit" className="menu-item">
            <GroupsIcon className="icon" />
            <span>รายชื่อสมาชิกกลุ่ม</span>
          </NavLink>
        </div>

        <div className="menu-bottom">
          <div className="menu-item logout" onClick={logout}>
            <LogoutIcon className="icon" />
            <span>ออกจากระบบ</span>
          </div>
        </div>
      </div>
    </Menu>
  )
}