import { useState } from 'react'
import { useNavigate } from 'react-router-dom';
import './HomeUnauth.css'
import { FiEye, FiEyeOff } from 'react-icons/fi';

function HomeUnauth({ login, password, setLogin, setPassword, handleLogin, handleRegister }) {
  const navigate = useNavigate();
  const [type, setType] = useState('password');
  const [IconComponent, setIconComponent] = useState(() => FiEyeOff);

  const handleToggle = () => {
    if (type === 'password') {
      setIconComponent(() => FiEye);
      setType('text');
    } else {
      setIconComponent(() => FiEyeOff);
      setType('password');
    }
  };

  const [pin, setPin] = useState('');
  const [playerName, setPlayerName] = useState('');

  const handleJoinQuiz = () => {
    if (!pin || !playerName) {
      alert('Заполните оба поля.');
      return;
    }
    if (pin.length !== 6) {
      alert('PIN-код должен состоять из 6 цифр');
      return;
    }

    navigate('/game/player', { state: { pin, name: playerName } });
  };

  return (
    <div className='home-unauth'>
      <main className='home-unauth__main'>
        <h2>Войдите или зарегистрируйтесь</h2>
        <input 
          className='prim-input home-unauth__login-input' 
          // minLength={5} // без обертки в <form> не работает этот нехороший человек
          name="auth-submit"
          id="auth-login"
          placeholder="Логин"
          value={login}
          onChange={(e) => setLogin(e.target.value)} 
          required 
        />
        <div className='home-unauth__pass-wrap'>
          <input
            className='prim-input home-unauth__pass-input' 
            // minLength={8}
            // maxLength={72} // тут если верить интернету более 72 символов не сможет захешировать bcrypt
            type={type}
            name="auth-submit"
            id="auth-pass"
            placeholder="Пароль"
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required
          />
          <button 
            type="button" 
            className="home-unauth__pass-toggle" 
            onClick={handleToggle}
            aria-label="Показать/скрыть пароль"
          >
            <IconComponent size={20} />
          </button>
        </div>
        
        <div className='auth-double'>
          <button 
            className='prim-button home-unauth__submit' 
            id='auth-submit'
            type="button" onClick={handleLogin}
          >
            Вход
          </button>

          <button 
            className='prim-button home-unauth__submit'
            id='auth-register'
            type="button" onClick={handleRegister}
          >
            Регистрация
          </button>
        </div>

        
        <h2>Или введите код комнаты и придумайте псевдоним</h2>
        <input
            className="prim-input home-unauth__code-input"
            placeholder="Код"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            inputmode="numeric"
          />
          <input
            className="prim-input home-unauth__name-input"
            placeholder="Отображаемое имя"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
          />
          <button
            onClick={handleJoinQuiz}
            className="prim-button home-unauth__code-button"
            id='unauth-join'
            type="button"
          >
            Присоединиться
          </button>

      </main>
    </div>
  )
}

export default HomeUnauth