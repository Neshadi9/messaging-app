import { useContext, useState } from "react"
import { AuthContext } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import API from '../api'

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true)
    const [formData, setFormData] = useState({ username: '', password: ''})
    const [error, setError] = useState('')

    const { login } = useContext(AuthContext)
    const navigate = useNavigate()

    const handleSubmit = async(e) => {
        e.preventDefault()
        setError('')

        const endpoint = isLogin ? '/auth/login' : '/auth/register'

        try{
            const { data } = await API.post(endpoint, formData)
            login(data.token, data.user)
            navigate('/chat')
        } catch(err){
            setError(err.response?.data?.message || 'Something went wrong')
        }
    }

    return(
        <div className="auth-container">
            <form onSubmit={handleSubmit} className="auth-form">
                <h2>
                    {isLogin ? 'Login' : 'Create Account'}
                </h2>
                {error && <p className="error-msg">{error}</p>}
                <input 
                    type="text" 
                    placeholder="Username" 
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    required 
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required 
                />
                <button type="submit">{isLogin ? 'Sign In' : 'Register'}</button>
                <p onClick={() => setIsLogin(!isLogin)} className="toggle-text">
                    {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
                </p>
            </form>
        </div>
    )
}

export default Auth