import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { FaArrowLeft } from 'react-icons/fa';
import './GamePlayer.css';

function GamePlayer({user}) {
  const location = useLocation();
  const navigate = useNavigate();
  
  const { pin, name } = location.state || {};

  const [playerState, setPlayerState] = useState('CONNECTING');
  const [quizTitle, setQuizTitle] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [isMultiSelect, setIsMultiSelect] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [hasAnswered, setHasAnswered] = useState(false);

  const [isCorrect, setIsCorrect] = useState(false);
  const [gainedPoints, setGainedPoints] = useState(0);
  const [playerRankInfo, setPlayerRankInfo] = useState('');

  const socketRef = useRef(null);

  const SERVER_URL = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    if (!pin || !name) {
      navigate('/');
      return;
    }

    socketRef.current = io(SERVER_URL);

    socketRef.current.emit('player:join', { 
      pin, 
      name, 
      userId: user?.id || null
    });

    // Слушаем бек

    socketRef.current.on('player:joined_success', (data) => {
      setQuizTitle(data.quizTitle);
      setPlayerState('LOBBY');
    });

    socketRef.current.on('join:error', (data) => {
      setErrorMessage(data.message);
    });

    socketRef.current.on('player:new_question', (data) => {
      setIsMultiSelect(data.isMultiSelect);
      setSelectedAnswers([]);
      setHasAnswered(false);
      setPlayerState('QUESTION');
    });

    socketRef.current.on('player:question_result', (data) => {
      setIsCorrect(data.isCorrect);
      setGainedPoints(data.points);
      setPlayerRankInfo(`Вы на ${data.currentRank} месте из ${data.totalPlayers}`);
      setPlayerState('RESULT');
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [pin, name, navigate]);


  const handleOptionClick = (idx) => {
    if (hasAnswered) return;

    if (!isMultiSelect) {
      setHasAnswered(true);
      socketRef.current.emit('player:submit_answer', { pin, answerIndexes: [idx] });
    } else {
      if (selectedAnswers.includes(idx)) {
        setSelectedAnswers(selectedAnswers.filter(i => i !== idx));
      } else {
        setSelectedAnswers([...selectedAnswers, idx]);
      }
    }
  };

  const handleSubmitMultiAnswer = () => {
    if (selectedAnswers.length === 0) {
      alert('Выберите хотя бы один вариант!');
      return;
    }
    setHasAnswered(true);
    socketRef.current.emit('player:submit_answer', { pin, answerIndexes: selectedAnswers });
  };


  return (
    <div className="game-player">

      <header className="game-player__top-bar">
        <button className="choose-quiz__btn-back" onClick={() => navigate('/')}>
          <FaArrowLeft />
        </button>
        <span className="game-player__nav-info">
          {playerState === 'LOBBY' ? quizTitle : `PIN: ${pin}`}
        </span>
        <div className="game-player__username">{name}</div>
      </header>

      <main className="game-player__main">
        
        {playerState === 'CONNECTING' && (
          <div className="player-status-screen">
            {errorMessage ? (
              <p className="player-error">{errorMessage}</p>
            ) : (
              <p className="player-loading">Подключение к комнате...</p>
            )}
          </div>
        )}

        {playerState === 'LOBBY' && (
          <div className="player-status-screen player-lobby-screen">
            <h2>Вы в игре, {name}!</h2>
            <p>Игра скоро начнется.</p>
          </div>
        )}


        {playerState === 'QUESTION' && (
          <div className="player-game-screen">
            {hasAnswered && <div className="answer-locked-overlay">Ответ принят. Ожидание остальных...</div>}
            

            <div className="player-buttons-grid">
              {[0, 1, 2, 3].map((idx) => {
                const colors = ['#FFA237', '#982FE9', '#3CE8E8', '#65FE37'];
                const shapes = [
                  <svg width="142" height="142" viewBox="0 0 142 142" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect width="142" height="142" fill="white"/>
                  </svg>,
                  <svg width="164" height="156" viewBox="0 0 164 156" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M81.791 0L101.099 59.4245H163.582L113.032 96.1509L132.341 155.575L81.791 118.849L31.2415 155.575L50.5497 96.1509L0.000152588 59.4245H62.4828L81.791 0Z" fill="white"/>
                  </svg>,
                  <svg width="154" height="154" viewBox="0 0 154 154" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="24.8604" width="182.485" height="35.1577" transform="rotate(45 24.8604 0)" fill="white"/>
                  </svg>,
                  <svg width="149" height="130" viewBox="0 0 149 130" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M74.478 0L148.956 129.75H-0.000160217L74.478 0Z" fill="white"/>
                  </svg>
                ]
                const isSelected = selectedAnswers.includes(idx);
                
                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionClick(idx)}
                    disabled={hasAnswered}
                    className={`btn-game-option option-${idx} ${isSelected ? 'option--selected' : ''}`}
                    style={{ backgroundColor: colors[idx] }}
                  >
                    <div className={"btn-game-option__shape"}>{shapes[idx]}</div>
                  </button>
                );
              })}
            </div>

            {isMultiSelect && !hasAnswered && (
              <button 
                onClick={handleSubmitMultiAnswer} 
                className="prim-button btn-submit-multi"
              >
                ОТВЕТИТЬ
              </button>
            )}
          </div>
        )}

        {playerState === 'RESULT' && (
        <div className={`player-result-screen ${isCorrect ? 'result--correct' : 'result--wrong'}`}>
            
            <div className="player-result-screen__top">
            <div className="player-result-screen__status-box">
                {isCorrect ? 'Правильно' : 'Неправильно'}
            </div>

            <p className="player-result-screen__rank">{playerRankInfo}</p>
            </div>

            <div className="player-result-screen__bottom-bar" />
        </div>
        )}

      </main>
    </div>
  );
}

export default GamePlayer