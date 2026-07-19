import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import QuizLeaderboard from './QuizLeaderboard';
import './QuizHistory.css';

export default function QuizHistory() {
  const navigate = useNavigate();
  
  const [hostedHistoryData, setHostedHistoryData] = useState([]);
  const [playedHistoryData, setPlayedHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedSession, setSelectedSession] = useState(null);

  const SERVER_URL = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    const token = localStorage.getItem('app_jwt_token');
    console.log(SERVER_URL);
    Promise.all([
      fetch(`${SERVER_URL}/api/my-history`, { headers: { 'Authorization': `Bearer ${token}` } }).then(res => res.json()),
      fetch(`${SERVER_URL}/api/my-played-history`, { headers: { 'Authorization': `Bearer ${token}` } }).then(res => res.json())
    ])
      .then(([hostedData, playedData]) => {
        if (!hostedData.error) setHostedHistoryData(hostedData);
        if (!playedData.error) setPlayedHistoryData(playedData);
      })
      .catch(() => alert('Ошибка загрузки истории'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Загрузка истории...</div>;

  if (selectedSession) {
    const formattedDate = new Date(selectedSession.createdAt).toLocaleDateString('ru-RU');
    
    const renamedLeaderboard = selectedSession.results.map(player => ({
      ...player,
      name: player.playerName
    }));

    return (
      <div className="history-detail-view">
        <header className="quiz-history__top-bar">
          <button className="choose-quiz__btn-back" onClick={() => setSelectedSession(null)}>
            <FaArrowLeft />
          </button>
        </header>
        <QuizLeaderboard 
          title={`${selectedSession.quizTitle} | ${formattedDate}`}
          leaderboard={renamedLeaderboard}
        />
      </div>
    );
  }

  return (
    <div className="quiz-history">
      <header className="quiz-history__top-bar">
        <button className="choose-quiz__btn-back" onClick={() => navigate('/')}>
          <FaArrowLeft />
        </button>
      </header>

      <main className="quiz-history__main">
        <div className="quiz-history__panel">
          <h2 className="quiz-history__panel-title">Проведенные квизы</h2>
          <div className="quiz-history__list quiz-history-scrollable">
            {hostedHistoryData.length === 0 ? (
              <div className="history-empty-text">Список пуст</div>
            ) : (
              hostedHistoryData.map((session) => {
                const dateStr = new Date(session.createdAt).toLocaleDateString('ru-RU');
                return (
                  <div key={session.id} className="history-row">
                    <span className="history-row__info">{session.quizTitle} | {dateStr}</span>
                    <button 
                      onClick={() => setSelectedSession(session)} 
                      className="prim-button btn-history-result"
                    >
                      Результат
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="quiz-history__panel">
          <h2 className="quiz-history__panel-title">Пройденные квизы</h2>
          <div className="quiz-history__list quiz-history-scrollable">
            {playedHistoryData.length === 0 ? (
              <div className="history-empty-text">Список пуст</div>
            ) : (
              playedHistoryData.map((item) => {
                const dateStr = new Date(item.createdAt).toLocaleDateString('ru-RU');
                return (
                  <div key={item.id} className="history-row">

                    <span className="history-row__info">
                      {item.quizTitle} | {dateStr} 
                      <span className="history-row__badge"> ({item.rank} место, {item.score} очк.)</span>
                    </span>
                    
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
