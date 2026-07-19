import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from "react-icons/fa";
import QuizRow from '../components/QuizRow'

import './ChooseQuiz.css'

function ChooseQuiz() {
  const [quizes, setQuizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const SERVER_URL = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    console.log(SERVER_URL)

    const token = localStorage.getItem('app_jwt_token');
    
    fetch(`${SERVER_URL}/api/my-quizes`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (!data.error) setQuizes(data);
      })
      .catch(() => alert('Ошибка загрузки квизов'))
      .finally(() => setLoading(false));
  }, []);


  const handleCreateClick = async () => {
    const token = localStorage.getItem('app_jwt_token');
    const res = await fetch(`${SERVER_URL}/api/quizes/create-empty`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.quizId) {
      navigate(`/create/${data.quizId}`);
    }
  };


  if (loading) return <div className="loading">Загрузка ваших квизов...</div>;
  
  return (
    <div className='choose-quiz'>
      <header className="choose-quiz__top-bar">
        <button className="choose-quiz__btn-back" onClick={() => navigate('/')}><FaArrowLeft /></button>
        <h1 className="choose-quiz__title">Ваши квизы</h1>
      </header>

      <main className="choose-quiz__main">
        <div className="choose-quiz__main-inner">
          {quizes.length === 0 ? (
            <h3 className="choose-quiz__quiz-empty">У вас пока нет созданных квизов</h3>
          ) : (
            <div className="choose-quiz__list-scrollable">
              {quizes.map(quiz => (
                <QuizRow key={quiz.id} quiz={quiz} />
              ))}
            </div>
          )}
        </div>

        <aside className="choose-quiz__sidebar">
          
          <button
            onClick={handleCreateClick}
            className='choose-quiz__btn-create prim-button'
            type='button'
          >
            Создать</button>
        </aside>
      </main>
    </div>
  )
}
 
export default ChooseQuiz