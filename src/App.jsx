import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import HomeUnauth from './pages/HomeUnauth.jsx';
import HomeAuth from './pages/HomeAuth.jsx';
import ChooseQuiz from './pages/ChooseQuiz.jsx';
import CreateQuiz from './pages/CreateQuiz.jsx';
import GamePlayer from './pages/GamePlayer.jsx';
import GameHost from './pages/GameHost.jsx';
import QuizHistory from './pages/QuizHistory.jsx';

// import './App.css' // пока не нужен наверное

function App() {

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const SERVER_URL = `http://${window.location.hostname}:5000`;

  // автоматическая проверка токена при старте сайта
  useEffect(() => {
    const token = localStorage.getItem('app_jwt_token');
    
    if (!token) {
      setLoading(false);
      return;
    }

    fetch(`${SERVER_URL}/api/user-data`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setUser(data);
        } else {
          localStorage.removeItem('app_jwt_token');
        }
      })
      .catch(() => alert('Ошибка связи с сервером'))
      .finally(() => setLoading(false));
  }, []);


  const handleLogin = async (e) => {
    //e.preventDefault();
    try {
      const response = await fetch(`${SERVER_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password })
      });
      const data = await response.json();
      
      if (data.success) {
        localStorage.setItem('app_jwt_token', data.token);
        setUser({ login: data.login, id: data.id });
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Сервер недоступен');
    }
  };

  const handleRegister = async (e) => {
    //e.preventDefault();

    try {
      const response = await fetch(`${SERVER_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password })
      });
      
      const data = await response.json();
      alert(data.message);
      } catch (error) {
        alert('Сервер недоступен');
      }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('app_jwt_token');
  };

  const ProtectedRoute = ({ children }) => {
    return user ? children : <Navigate to="/" replace />;
  };

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={
            user ? (
              <HomeAuth userLogin={user.login} handleLogout={handleLogout} />
            ) : (
              <HomeUnauth
                login={login}
                password={password}
                setLogin={setLogin}
                setPassword={setPassword}
                handleLogin={handleLogin}
                handleRegister={handleRegister}
              />
            )
          }
        />

        <Route
          path="/history" 
          element={
            <ProtectedRoute>
              <QuizHistory/>
            </ProtectedRoute>
          } 
        />  

        <Route path="/game/player" element={<GamePlayer user={user} />} />

        <Route
          path="/choose" 
          element={
            <ProtectedRoute>
              <ChooseQuiz/>
            </ProtectedRoute>
          } 
        />    
        
        <Route 
          path="/create/:quizId"
          element={
            <ProtectedRoute>
              <CreateQuiz/>
            </ProtectedRoute>
          }
        />

        <Route
          path="/game/host/:quizId" 
          element={
            <ProtectedRoute>
              <GameHost/>
            </ProtectedRoute>
          } 
        />

        <Route path="*" element={<Navigate to="/" replace />} /> 
        
      </Routes>
    </Router>
  );

}

export default App
