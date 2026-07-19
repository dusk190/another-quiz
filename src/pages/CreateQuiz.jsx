import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCheck } from "react-icons/fa";
import { LuImagePlus } from "react-icons/lu";
import CustomCheckbox from '../components/CustomCheckbox';
import './CreateQuiz.css'; 

function CreateQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quizTitle, setQuizTitle] = useState('');
  const [questions, setQuestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const fileInputRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [qText, setQText] = useState('');
  const [qOptions, setQOptions] = useState(['', '', '', '']);
  const [qCorrects, setQCorrects] = useState([]);
  const [qTime, setQTime] = useState(20);
  const [qImage, setQImage] = useState('empty');

  const SERVER_URL = `http://${window.location.hostname}:5000`;

  useEffect(() => {
    fetch(`${SERVER_URL}/api/quizes/${quizId}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          setQuizTitle(data.title);
          setQuestions(data.questions);
          loadQuestionToInputs(data.questions[0]);
        }
      });
  }, [quizId]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };


  const loadQuestionToInputs = (q) => {
    if (!q) return;
    setQText(q.text);
    
    const parsedOptions = q.options.split(',,');
    setQOptions(parsedOptions.length === 4 ? parsedOptions : ['', '', '', '']);
    
    setQCorrects(q.correctAnswers ? q.correctAnswers.split(',').map(Number) : []);
    setQTime(q.timeLimit);
    setQImage(q.image);
    setImageFile(null);
    if (q.image && q.image !== 'empty') {
      setImagePreview(`${q.image}`);
    } else {
      setImagePreview('');
    }
  };

  const handleSelectQuestion = (idx) => {
    setActiveIdx(idx);
    loadQuestionToInputs(questions[idx]);
  };

  const handleSaveTitle = async () => {
  try {
    const res = await fetch(`${SERVER_URL}/api/quizes/${quizId}/title`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: quizTitle })
    });

    if (res.ok) {
      alert('Название квиза успешно сохранено.');
    } else {
      const errData = await res.json();
      alert(`Ошибка сервера: ${errData.error || 'Не удалось сохранить'}`);
    }
  } catch (error) {
    console.log(error);
    alert('Сервер бэкенда недоступен. Проверьте порты в консоли браузера (F12 -> Network)');
  }
};

  const toggleCorrect = (index) => {
    if (qCorrects.includes(index)) {
      setQCorrects(qCorrects.filter(i => i !== index));
    } else {
      setQCorrects([...qCorrects, index]);
    }
  };

  const handleSaveQuestion = async () => {
    if (qCorrects.length < 1) {
      alert('Выберите минимум 1 правильный ответ.');
      return;
    }

    const currentQ = questions[activeIdx];

    const formData = new FormData();
    formData.append('text', qText);
    formData.append('options', qOptions.join(',,'));
    formData.append('correctAnswers', qCorrects.join(','));
    formData.append('timeLimit', qTime);
    
    if (imageFile) {
      formData.append('questionImage', imageFile);
    }

    const res = await fetch(`${SERVER_URL}/api/questions/${currentQ.id}`, {
      method: 'PUT',
      body: formData
    });
    
    if (res.ok) {
      const data = await res.json();
      
      const updated = [...questions];
      updated[activeIdx] = { 
        ...currentQ,
        text: qText,
        options: qOptions.join(',,'),
        correctAnswers: qCorrects.join(','),
        timeLimit: qTime,
        image: data.imagePath || currentQ.image
      };
      setQuestions(updated);
    }
  };

  const handleAddQuestion = async () => {
    const res = await fetch(`${SERVER_URL}/api/quizes/${quizId}/questions`, {
      method: 'POST'
    });
    const newQ = await res.json();
    if (newQ.id) {
      const updatedList = [...questions, newQ];
      setQuestions(updatedList);
      setActiveIdx(updatedList.length - 1);
      loadQuestionToInputs(newQ);
    }
  };

  const handleDeleteQuestion = async () => {
    if (questions.length <= 1) {
      alert('В квизе должен оставаться как минимум один вопрос!');
      return;
    }

    const qToDelete = questions[activeIdx];
    const res = await fetch(`${SERVER_URL}/api/questions/${qToDelete.id}`, {
      method: 'DELETE'
    });

    if (res.ok) {
      const updatedList = questions.filter(q => q.id !== qToDelete.id);
      setQuestions(updatedList);
      const nextIdx = activeIdx > 0 ? activeIdx - 1 : 0;
      setActiveIdx(nextIdx);
      loadQuestionToInputs(updatedList[nextIdx]);
    }
  };

  return (
    <div className="create-quiz">
      <header className="create-quiz__top-bar">
        <button className="create-quiz__btn-back" onClick={() => navigate('/choose')}><FaArrowLeft scale="2rem"/></button>
        <input 
          type="text" 
          value={quizTitle} 
          onChange={(e) => setQuizTitle(e.target.value)} 
          className="prim-input create-quiz__title-input"
        />
        <button onClick={handleSaveTitle} className="prim-button btn-save-title"><FaCheck/></button>
      </header>

      <main className="create-quiz__main">

        <aside className="create-quiz__sidebar">
          <div className="create-quiz__questions-scroll">
            {questions.map((q, idx) => (
              <button 
                key={q.id} 
                onClick={() => handleSelectQuestion(idx)}
                className={`prim-button btn-q-item ${idx === activeIdx ? 'btn-q-item-active' : ''}`}
              >
                {idx + 1}. {q.text || 'Новый вопрос'}
              </button>
            ))}
          </div>
          <button onClick={handleAddQuestion} className="prim-button btn-add-q">Добавить</button>
        </aside>

        <section className="create-quiz__editor">
          <div className='create-quiz__editor-top'>
            <div className="editor-row-top">
              <textarea 
              value={qText} 
              onChange={(e) => setQText(e.target.value)}
              placeholder="Введите текст вопроса..."
              className="prim-input editor-textarea"
              />

              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                style={{ display: 'none' }} 
                accept="image/*"
              />

              <div 
                className="editor-image-placeholder" 
                onClick={() => fileInputRef.current.click()}
              >
                {imagePreview ? (
                  <img src={imagePreview} alt={imagePreview} className="editor-image-preview" />
                ) : (
                  <span><LuImagePlus size="8rem"/></span>
                )}
              </div>
            </div>

            <div className="editor-options-grid">
              {qOptions.map((opt, index) => (
              <div key={index} className="option-field">
                  <CustomCheckbox
                    checked={qCorrects.includes(index)} 
                    onChange={() => toggleCorrect(index)} 
                  />
                  <input 
                    type="text" 
                    value={opt} 
                    onChange={(e) => {
                        const newOpts = [...qOptions];
                        newOpts[index] = e.target.value;
                        setQOptions(newOpts);
                    }}
                    placeholder={`Ответ ${index + 1}`}
                    className="prim-input option-input"
                  />
              </div>
              ))}
            </div>
            <select 
              value={qTime} 
              onChange={(e) => setQTime(Number(e.target.value))}
              className="time-select">
              {[10, 15, 20, 30, 45, 60].map(s => (
              <option key={s} value={s}>{s} секунд</option>
              ))}
            </select>
          </div>
          <div className="editor-row-bottom">
            <button 
                style={{borderColor: "#E94949"}}
                onClick={handleDeleteQuestion} 
                className="prim-button btn-delete-q">
                Удалить
            </button>
            <button onClick={handleSaveQuestion} className="prim-button btn-save-q">Сохранить</button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default CreateQuiz