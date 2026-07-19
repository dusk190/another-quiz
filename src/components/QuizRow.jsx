import { useNavigate } from 'react-router-dom';

function QuizRow({ quiz }) {
  const navigate = useNavigate();
  return (
    <div className="quiz-row">
    
      <button className='prim-button' onClick={() => navigate(`/game/host/${quiz.id}`)}>Выбрать</button>
      
      <span className="quiz-row__title">{quiz.title}</span>
      
      <button className='prim-button quiz-row__btn-create' onClick={() => navigate(`/create/${quiz.id}`)}>Редактировать</button>
    </div>
  );
}

export default QuizRow