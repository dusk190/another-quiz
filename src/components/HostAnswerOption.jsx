function HostAnswerOption({ index, text }) {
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

  return (
    <div className="host-answer-option">
      <div className="host-answer-option__icon-zone" style={{ backgroundColor: colors[index], padding: "1.5rem", width: "10rem"}}>
        {shapes[index]}
      </div>
      <div className="host-answer-option__text-zone">
        {text || 'Вариант ответа пуст'}
      </div>
    </div>
  );
}

export default HostAnswerOption