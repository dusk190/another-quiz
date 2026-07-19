import './QuizLeaderboard.css'

function QuizLeaderboard({ title, leaderboard, buttonText, onButtonClick }) {
  return (
    <div className="quiz-leaderboard">
      <h1 className="quiz-leaderboard__title">{title}</h1>
      
      <div className="quiz-leaderboard__body">
        <div className="quiz-leaderboard__list-zone">
          <div className="quiz-leaderboard__inner-card">
            {leaderboard.map((player, idx) => (
              <div 
                key={idx} 
                className={"leaderboard-row"}
              >
                <div className="leaderboard-row__rank-badge">
                  {player.rank} место
                </div>
                <span className="leaderboard-row__name">{player.name}</span>
                <span className="leaderboard-row__score">{player.score}</span>
              </div>
            ))}
          </div>
        </div>

        <aside className="quiz-leaderboard__sidebar" >
          {buttonText && 
            <button className="prim-button btn-leaderboard-next" onClick={onButtonClick}>
              {buttonText}
            </button>
          }
        </aside>
      </div>
    </div>
  );
}

export default QuizLeaderboard