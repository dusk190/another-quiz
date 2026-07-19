import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import os from 'os';
import { createServer } from 'http';
import { Server } from 'socket.io';

import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient(); 

//
const app = express();
const httpServer = createServer(app);
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
}));
app.use(express.json()); 

const JWT_SECRET = 'dreiton_by_c418_is_one_of_the_best_pieces_of_music_ever';
const SALT_ROUNDS = 12;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use('/userImages', express.static(path.join(__dirname, 'userImages')));
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'userImages/'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });


app.use(express.static(path.join(__dirname, 'dist')));

app.get('*any', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/userImages')) {
    return next(); 
  }

  if (path.extname(req.path)) {
    return res.status(404).end();
  }

  return res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});


const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
  }
});

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// ==  ==  ==  Авторизация  ==  ==  ==

app.post('/api/register', async (req, res) => {
  try {
    const { login, password } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { login: login }
    });

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Этот логин уже занят!' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    await prisma.user.create({
      data: {
        login: login,
        password: hashedPassword,
        name: login
      }
    });

    res.json({ success: true, message: 'Регистрация успешна, теперь войдите.' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Ошибка сервера при регистрации' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { login, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { login: login }
    });


    if (!user) {
      return res.status(400).json({ success: false, message: 'Неверный логин или пароль!' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ success: false, message: 'Неверный логин или пароль!' });
    }

    // всё сошлось
    console.log(`login: ${login}\nhash-pass: ${user.password}`)

    const token = jwt.sign({ login: user.login, id: user.id }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ success: true, token, login: user.login, id: user.id });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Ошибка сервера при входе' });
  }
});

app.get('/api/user-data', async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Доступ запрещен' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    return res.json({ login: decoded.login, id: decoded.id });
    
  } catch (err) {
    return res.status(403).json({ error: 'Невалидный или просроченный токен' });
  }
});

// ==  ==  ==  Загрузка списка квизов  ==  ==  ==

app.get('/api/my-quizes', async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Нет токена доступа' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const userQuizes = await prisma.quiz.findMany({
      where: { authorId: decoded.id },
      orderBy: { id: 'desc' }
    });

    return res.json(userQuizes);
  } catch (err) {
    return res.status(403).json({ error: 'Невалидный токен или ошибка базы' });
  }
});

// ==  ==  ==  Загрузка истории  ==  ==  ==

app.get('/api/my-history', async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Нет токена доступа' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    const history = await prisma.gameSession.findMany({
      where: { hostId: decoded.id },
      include: { results: true },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(history);
  } catch (err) {
    console.log(err);
    return res.status(403).json({ error: 'Невалидный токен' });
  }
});

app.get('/api/my-played-history', async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Нет токена' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    const playedGames = await prisma.gameResult.findMany({
      where: { userId: decoded.id },
      include: {
        session: true
      },
      orderBy: { id: 'desc' }
    });

    const formattedPlayedHistory = playedGames.map(result => ({
      id: result.id,
      quizTitle: result.session.quizTitle,
      createdAt: result.session.createdAt,
      score: result.score,
      rank: result.rank
    }));

    return res.json(formattedPlayedHistory);
  } catch (err) {
    console.log(err)
    return res.status(403).json({ error: 'Невалидный токен' });
  }
});

// ==  ==  ==  Создание квизов  ==  ==  ==


// Создание пустого квиза с одним пустым вопросом 
app.post('/api/quizes/create-empty', async (req, res) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Нет токена' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const emptyQuiz = await prisma.quiz.create({
      data: {
        title: 'Безымянный квиз',
        authorId: decoded.id,
        questions: {
          create: {
            text: '',
            options: ',,,,,,',
            correctAnswers: '0',
            image: 'empty',
            timeLimit: 20
          }
        }
      },
      include: { questions: true }
    });

    return res.json({ quizId: emptyQuiz.id });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Ошибка создания нового квиза' });
  }
});

// Получение всех данных открываемого квиза
app.get('/api/quizes/:id', async (req, res) => {
  try {
    const quiz = await prisma.quiz.findUnique({
      where: { id: parseInt(req.params.id) },
      include: { questions: true }
    });
    if (!quiz) return res.status(404).json({ error: 'Квиз не найден' });
    return res.json(quiz);
  } catch (err) {
    return res.status(500).json({ error: 'Ошибка сервера' });
  }
});

//Изменение названия квиза
app.patch('/api/quizes/:id/title', async (req, res) => {
  try {
    const { title } = req.body;
    await prisma.quiz.update({
      where: { id: parseInt(req.params.id) },
      data: { title }
    });
    return res.json({ success: true });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Ошибка обновления названия' });
  }
});

// Добавление нового вопроса, пустого
app.post('/api/quizes/:id/questions', async (req, res) => {
  try {
    const newQuestion = await prisma.question.create({
      data: {
        text: '',
        options: ',,,,,,',
        correctAnswers: '0',
        image: 'empty',
        timeLimit: 20,
        quizId: parseInt(req.params.id)
      }
    });
    return res.json(newQuestion);
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Ошибка добавления вопроса' });
  }
});

// Сохранение данных для редактируемого вопроса
app.put('/api/questions/:id', upload.single('questionImage'), async (req, res) => {

  try {
    const body = JSON.parse(JSON.stringify(req.body));
    const { text, options, correctAnswers, timeLimit } = body;
    const questionId = parseInt(req.params.id);

    let imagePath = undefined;
    if (req.file) {
      imagePath = `/userImages/${req.file.filename}`;
    }

    const updateData = {
      text,
      options, // строка вида "А,,Б,,В,,Г"
      correctAnswers, // строка вида "2,3" 
      timeLimit: parseInt(timeLimit),
    };

    if (imagePath) {
      updateData.image = imagePath;
    }

    await prisma.question.update({
      where: { id: questionId },
      data: updateData
    });

    return res.json({ success: true, imagePath: imagePath });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Ошибка сохранения вопроса' });
  }
});

// Удаление вопроса
app.delete('/api/questions/:id', async (req, res) => {
  try {
    await prisma.question.delete({
      where: { id: parseInt(req.params.id) }
    });
    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Ошибка удаления' });
  }
});


// ==  ==  ==  WebSocket сессия квиза  ==  ==  ==

const activeGames = new Map();

function generatePin() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function findGameBySocketId(socketId) {
  for (const [pin, game] of activeGames.entries()) {
    if (game.hostSocketId === socketId) return { game, role: 'HOST', pin };
    const playerIdx = game.players.findIndex(p => p.socketId === socketId);
    if (playerIdx !== -1) return { game, role: 'PLAYER', pin, playerIdx };
  }
  return null;
}

io.on('connection', (socket) => {
  console.log(`Пользователь подключился: ${socket.id}`);

  socket.on('host:create_room', async ({ quizId, token }) => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      
      const quiz = await prisma.quiz.findUnique({
        where: { id: parseInt(quizId) },
        include: { questions: true }
      });

      if (!quiz) {
        return socket.emit('room:error', { message: 'Квиз не найден' });
      }

      if (quiz.authorId !== decoded.id) {
        return socket.emit('room:error', { message: 'У вас нет прав на запуск этой викторины' });
      }

      if (quiz.questions.length === 0) {
        return socket.emit('room:error', { message: 'В квизе нет вопросов' });
      }

      const pin = generatePin();
      
      activeGames.set(pin, {
        pin: pin,
        quizTitle: quiz.title,
        questions: quiz.questions,
        hostSocketId: socket.id,
        status: 'LOBBY',
        currentQuestionIdx: 0,
        players: []
      });

      socket.join(pin);
      socket.emit('host:room_created', { pin, quizTitle: quiz.title });

    } catch (err) {
      return socket.emit('room:error', { message: 'Ошибка авторизации сессии' });
    }
  });

  socket.on('player:join', ({ pin, name, userId }) => {
    const game = activeGames.get(pin);

    if (!game) {
      return socket.emit('join:error', { message: 'Комната с таким PIN не найдена.' });
    }

    if (game.status !== 'LOBBY') {
      return socket.emit('join:error', { message: 'Игра уже началась, вход закрыт.' });
    }

    const nameExists = game.players.some(p => p.name.toLowerCase() === name.toLowerCase());
    if (nameExists) {
      return socket.emit('join:error', { message: 'Это имя уже занято другим игроком.' });
    }

    const newPlayer = {
      socketId: socket.id,
      name: name,
      score: 0,
      lastAnswerValid: false,
      userId: userId
    };

    game.players.push(newPlayer);
    
    socket.join(pin);

    socket.emit('player:joined_success', { pin, name, quizTitle: game.quizTitle });

    io.to(game.hostSocketId).emit('host:update_players', game.players.map(p => p.name));
  });

  socket.on('host:next_question', async ({ pin }) => {
    const game = activeGames.get(pin);
    if (!game) return;

    const currentIdx = game.currentQuestionIdx;
    
    if (currentIdx >= game.questions.length) {
    game.status = 'FINISHED';
    
    io.to(pin).emit('game:finished');
    
    await saveGameHistoryToDB(game);
    
    activeGames.delete(pin);
    return;
  }

    const question = game.questions[currentIdx];
    game.status = 'QUESTION';
    game.questionStartTime = Date.now();
    game.answersReceived = 0;

    game.players.forEach(p => p.lastAnswerValid = false);

    const isMultiSelect = question.correctAnswers.includes(',');

    socket.emit('host:show_question', { question });
    io.to(pin).emit('player:new_question', { isMultiSelect });
  });

  socket.on('player:submit_answer', ({ pin, answerIndexes }) => {
    const game = activeGames.get(pin);
    if (!game || game.status !== 'QUESTION') return;

    const player = game.players.find(p => p.socketId === socket.id);
    if (!player) return;

    const question = game.questions[game.currentQuestionIdx];
    
    const clientAnswerStr = [...answerIndexes].sort((a, b) => a - b).join(',');
    const correctAnswerStr = question.correctAnswers.split(',').sort((a, b) => a - b).join(',');

    const isCorrect = clientAnswerStr === correctAnswerStr;

    if (isCorrect) {
      const timeRespond = (Date.now() - game.questionStartTime) / 1000;
      const maxTime = question.timeLimit;
      
      let points = Math.round(1000 * (1 - (timeRespond / maxTime) / 2));
      if (points < 500) points = 500;
      if (points > 1000) points = 1000;

      player.score += points;
      player.lastAnswerValid = true;
      player.lastPointsGained = points;
    } else {
      player.lastAnswerValid = false;
      player.lastPointsGained = 0;
    }

    game.answersReceived++;

    if (game.answersReceived >= game.players.length) {
      endQuestionRound(pin, game);
    }
  });

  socket.on('host:time_up', ({ pin }) => {
    const game = activeGames.get(pin);
    if (!game || game.status !== 'QUESTION') return;
    endQuestionRound(pin, game);
  });

  socket.on('disconnect', () => {
    const searchResult = findGameBySocketId(socket.id);
    if (!searchResult) return;

    const { game, role, pin, playerIdx } = searchResult;

    if (role === 'HOST') {
      console.log(`Хост закрыл комнату: ${pin}`);
      io.to(pin).emit('room:closed', { message: 'Организатор покинул игру' });
      activeGames.delete(pin);
    } 
    
    if (role === 'PLAYER') {
      const disconnectedPlayer = game.players[playerIdx];
      console.log(`Игрок ${disconnectedPlayer.name} покинул комнату: ${pin}`);

      game.players.splice(playerIdx, 1);

      if (game.status === 'LOBBY') {
        io.to(game.hostSocketId).emit('host:update_players', game.players.map(p => p.name));
      }

      if (game.status === 'QUESTION' && game.answersReceived >= game.players.length) {
        endQuestionRound(pin, game);
      }
    }
  });
});

function endQuestionRound(pin, game) {
  game.status = 'RESULT';
  game.currentQuestionIdx++;

  const leaderboard = game.players
    .slice()
    .sort((a, b) => b.score - a.score)
    .map((p, idx) => ({
      name: p.name,
      score: p.score,
      rank: idx + 1
    }));

  const totalPlayers = game.players.length;

  game.players.forEach(p => {
    const playerRankData = leaderboard.find(l => l.name === p.name);

    io.to(p.socketId).emit('player:question_result', {
      isCorrect: p.lastAnswerValid,
      points: p.lastPointsGained,
      currentRank: playerRankData ? playerRankData.rank : totalPlayers,
      totalPlayers: totalPlayers
    });
  });

  io.to(game.hostSocketId).emit('host:question_ended', {
    leaderboard: leaderboard
  });
}

async function saveGameHistoryToDB(game) {
  try {
    const firstQuestion = game.questions[0];
    const quiz = await prisma.quiz.findUnique({ where: { id: firstQuestion.quizId } });
    if (!quiz) return;

    const finalLeaderboard = game.players
      .slice()
      .sort((a, b) => b.score - a.score)
      .map((p, idx) => ({
        playerName: p.name,
        score: p.score,
        rank: idx + 1,
        userId: p.userId
      }));

    await prisma.gameSession.create({
      data: {
        quizTitle: game.quizTitle,
        hostId: quiz.authorId,
        results: {
          create: finalLeaderboard
        }
      }
    });
    console.log(`История игры ${game.quizTitle}" сохранена`);
  } catch (err) {
    console.error("Ошибка сохранения истории в бд:", err);
  }
}

// Собственно запуск бекенда

const LOCAL_IP = getLocalIp();
const PORT = 5000;

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`\nСервер запущен внутри компьютера по адресу: http://localhost:${PORT}`);
  console.log(`\nдля других устройств в этой сети по адресу: http://${LOCAL_IP}:${PORT}`);
  console.log(`\n--- --- --- --- ---\n`); 
});