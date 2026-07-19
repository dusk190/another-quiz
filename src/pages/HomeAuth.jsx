import { useState } from 'react'
import './HomeAuth.css'
import { useNavigate } from 'react-router-dom';

function HomeAuth({ userLogin, handleLogout }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const [pin, setPin] = useState('');
  const [playerName, setPlayerName] = useState('');

  const handleJoinQuiz = () => {
    if (!pin || !playerName) {
      alert('Заполните оба поля!');
      return;
    }
    if (pin.length !== 6) {
      alert('PIN-код должен состоять из 6 цифр');
      return;
    }

    navigate('/game/player', { state: { pin, name: playerName } });
  };

  return (
    <div className='home-auth'>
      <header className="home-auth__top-bar">
        <div className="home-auth__user-profile">
          <button type="button" className="home-auth__user-profile__name" onClick={toggleDropdown}>
            {userLogin} ▾
          </button>

          {isDropdownOpen && (
            <div className="home-auth__user-dropdown">
              <button type="button" className="prim-button" onClick={() => navigate('/history')}>История викторин</button>
              
              <button type="button" className="prim-button home-auth__user-dropdown__item-logout" onClick={handleLogout}>
                Выйти
              </button>
              </div>
          )}
        </div>
      </header>

      <main className='home-auth__main'>
        <div className="home-auth__main-inner">
          <h2>AnotherQuiz</h2>
          <h3 style={{marginTop: "4rem"}}>Провести квиз</h3>

          <button
              onClick={() => navigate('/choose')}
              className='prim-button home-auth__choose-button'
              type='button'
          >
              Выбор квиза</button>

          <h3 style={{marginTop: "4rem"}}>Или участвовать в квизе</h3>
          <input
            className="prim-input home-auth__code-input"
            placeholder="Код"
            value={pin}
            inputmode="numeric"
            onChange={(e) => setPin(e.target.value)}
          />
          <input
            className="prim-input home-auth__name-input"
            placeholder="Отображаемое имя"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
          />
          <button
            onClick={handleJoinQuiz}
            className="prim-button home-auth__code-button"
            type="button"
          >
            Вход
          </button>
        </div>
      </main>
    </div>
  )
}

export default HomeAuth