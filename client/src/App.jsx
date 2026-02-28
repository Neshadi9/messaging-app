import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

export default function App(){
  const { user } = useContext(AuthContext)

  return(
    <Router>
      <Routes>
        <Route path='/' element={!user ? <Auth /> : <Navigate to='/chat' />} />
        <Route path='/chat' element={user ? <Chat /> : <Navigate to='/' />} />
      </Routes>
    </Router>
  )
}