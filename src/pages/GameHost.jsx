import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { FaArrowLeft } from 'react-icons/fa';
import HostAnswerOption from '../components/HostAnswerOption';
import QuizLeaderboard from './QuizLeaderboard';
import './GameHost.css';

function GameHost() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [hostState, setHostState] = useState('LOBBY');
  const [pin, setPin] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [players, setPlayers] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [timer, setTimer] = useState(0);

  const [leaderboardData, setLeaderboardData] = useState([]);

  const socketRef = useRef(null);
  const timerIntervalRef = useRef(null);

  const SERVER_URL = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    const token = localStorage.getItem('app_jwt_token');
    socketRef.current = io(SERVER_URL);

    socketRef.current.emit('host:create_room', { quizId, token });

    socketRef.current.on('host:room_created', (data) => {
      setPin(data.pin);
      setQuizTitle(data.quizTitle);
    });

    socketRef.current.on('room:error', (data) => {
      setErrorMessage(data.message);
    });

    socketRef.current.on('host:update_players', (playerNames) => {
      setPlayers(playerNames);
    });

    socketRef.current.on('host:question_ended', (data) => {
      setLeaderboardData(data.leaderboard);
      setHostState('LEADERBOARD');
    });

    socketRef.current.on('game:finished', () => {
      setHostState('FINISHED');
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
      clearInterval(timerIntervalRef.current);
    };
  }, [quizId]);

  const handleStartGame = () => {
    if (players.length === 0) {
      alert('Дождитесь хотя бы одного игрока!');
      return;
    }
    socketRef.current.emit('host:next_question', { pin });
  };

  useEffect(() => {
    if (hostState === 'QUESTION' && timer > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerIntervalRef.current);
            socketRef.current.emit('host:time_up', { pin });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerIntervalRef.current);
  }, [hostState, timer, pin]);

  useEffect(() => {
    if (!socketRef.current) return;
    
    socketRef.current.on('host:show_question', (data) => {
      setCurrentQuestion(data.question);
      setTimer(data.question.timeLimit);
      setHostState('QUESTION');
    });
  }, [pin]);

  if (errorMessage) {
    return (
      <div className="host-error-screen">
        <p>{errorMessage}</p>
        <button className="prim-button" onClick={() => navigate('/')}>На главную</button>
      </div>
    );
  }

  return (
    <div className="game-host">
      <header className="game-host__top-bar">
        <button className="choose-quiz__btn-back" onClick={() => navigate('/choose-quiz')}>
          <FaArrowLeft />
        </button>
        <span className="game-host__nav-info">{quizTitle} {pin && `| PIN: ${pin}`}</span>
      </header>

      <main className="game-host__main">
        {hostState === 'LOBBY' && (
        <div className="host-lobby">
            
            <div className="host-lobby__header-row">
            <div className="host-lobby__pin-card">
                <div className="host-lobby__pin-label">
                КОД<br />КОМНАТЫ
                </div>
                <div className="host-lobby__pin-divider">:</div>
                <div className="host-lobby__pin-value">
                {pin ? pin.replace(/(\d{3})(\d{3})/, '$1 $2') : 'Генерация...'}
                </div>
            </div>
            
            <div className="host-lobby__players-count">
                Игроков: {players.length}
            </div>
            </div>
            
            <div className="host-lobby__content-panel">
            <div className="host-lobby__names-zone">
                {players.length === 0 ? (
                <div className="host-lobby__empty-text">Ожидание игроков...</div>
                ) : (
                players.map((name, i) => (
                    <div key={i} className="host-lobby__player-name">{name}</div>
                ))
                )}
            </div>

            <aside className="host-lobby__sidebar">
                <button 
                onClick={handleStartGame} 
                className="prim-button btn-start-game"
                >
                Старт
                </button>
            </aside>
            </div>
        </div>
        )}

        {hostState === 'QUESTION' && currentQuestion && (
          <div className="host-question-screen">
            
            <div className="host-question-screen__top-half">
              
              <div className="host-question-screen__content-zone">
                <h2 className="host-question-text">
                  {currentQuestion.image !== 'empty' ? currentQuestion.text : ""}
                </h2>
                <div className="host-question-image-box">
                  {currentQuestion.image !== 'empty' ? (
                    <img src={currentQuestion.image} alt="Вопрос" />
                  ) : (
                    <div className="host-image-empty-placeholder">{currentQuestion.text}</div>
                  )}
                </div>
              </div>

              <div className="host-question-screen__timer-zone">
                <div className="host-timer-counter">
                  <span>{timer}</span>
                </div>
              </div>

            </div>

            <div className="host-question-screen__bottom-half">
              <div className="host-answers-grid">
                {currentQuestion.options.split(',,').map((text, idx) => (
                  <HostAnswerOption key={idx} index={idx} text={text} />
                ))}
              </div>
            </div>

          </div>
        )}

        {hostState === 'LEADERBOARD' && (
        <QuizLeaderboard
            title="Раунд завершен"
            leaderboard={leaderboardData}
            buttonText="Далее"
            onButtonClick={() => socketRef.current.emit('host:next_question', { pin })}
        />
        )}

        {hostState === 'FINISHED' && (
        <QuizLeaderboard
            title="Квиз завершен"
            leaderboard={leaderboardData}
            buttonText="Выход"
            onButtonClick={() => navigate('/choose-quiz')}
        />
        )}

      </main>
    </div>
  );
}

export default GameHost