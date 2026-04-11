import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '../../../contexts/ProgressContext';
import { buildUniqueSession } from '../../../utils/gameLimits';

interface WordPredictorProps {
  grade: number;
}

interface Sentence {
  text: string;
  missingWord: string;
  options: string[];
  context?: string; // Additional context for higher grades
  explanation: string;
  difficulty: number; // 1-5 scale
}

const shuffle = <T,>(items: T[]): T[] => {
  return items
    .map((item) => [Math.random(), item] as [number, T])
    .sort((left, right) => left[0] - right[0])
    .map(([, item]) => item);
};

const shuffleSentenceOptions = (options: string[], missingWord: string): string[] => {
  const uniqueOptions = Array.from(new Set([missingWord, ...options]));
  return shuffle(uniqueOptions);
};

const shuffleParagraphRounds = (rounds: ParagraphRound[]): ParagraphRound[] => {
  return rounds.map((round) => ({
    ...round,
    options: shuffle(round.options),
  }));
};

const getFallbackSentenceExplanation = (sentence: Sentence): string => {
  const topicPart = sentence.context ? `${sentence.context}. ` : '';
  return `${topicPart}the sentence meaning requires "${sentence.missingWord}" in the blank.`;
};

const getSentenceExplanation = (sentence: Sentence): string => {
  const authoredExplanation = sentence.explanation?.trim();
  if (authoredExplanation) {
    return authoredExplanation;
  }

  return getFallbackSentenceExplanation(sentence);
};

const getSentenceWrongFeedback = (sentence: Sentence, chosenWord: string | null): string => {
  const selected = chosenWord || '[blank]';
  return `You chose "${selected}", but "${sentence.missingWord}" is correct because ${getSentenceExplanation(sentence)}`;
};

const getParagraphFeedback = (round: ParagraphRound, chosenWord: string): string => {
  return `You chose "${chosenWord || '[blank]'}", but the correct word is "${round.missingWord}" because ${round.explanation}`;
};

// Generate sentences with missing words based on grade level
const generateSentences = (grade: number): Sentence[] => {
  // Basic sentences for grades 1-2
  const basicSentences: Sentence[] = [
    {
      text: "The sky is _____.",
      missingWord: "blue",
      options: shuffleSentenceOptions(["blue", "green", "yellow", "purple"], "blue"),
      explanation: 'Blue is the color of the sky on a clear day.',
      difficulty: 1
    },
    {
      text: "I like to eat _____ for breakfast.",
      missingWord: "cereal",
      options: shuffleSentenceOptions(["cereal", "pizza", "cake", "candy"], "cereal"),
      explanation: 'Cereal is a common breakfast food.',
      difficulty: 1
    },
    {
      text: "The dog likes to _____ in the park.",
      missingWord: "play",
      options: shuffleSentenceOptions(["play", "sleep", "read", "cook"], "play"),
      explanation: 'Dogs play in parks, and the sentence needs a verb that shows active movement.',
      difficulty: 1
    },
    {
      text: "She wears a _____ on her head when it's cold.",
      missingWord: "hat",
      options: shuffleSentenceOptions(["hat", "shoe", "glove", "sock"], "hat"),
      explanation: 'A hat is worn on the head to stay warm.',
      difficulty: 2
    },
    {
      text: "The cat is _____ on the sofa.",
      missingWord: "sleeping",
      options: shuffleSentenceOptions(["sleeping", "cooking", "driving", "swimming"], "sleeping"),
      explanation: 'Sleeping fits because a cat on a sofa is usually resting.',
      difficulty: 2
    }
  ];

  // Intermediate sentences for grades 3-4
  const intermediateSentences: Sentence[] = [
    {
      text: "The class did an _____ to see which paper airplane flies farthest.",
      missingWord: "experiment",
      options: shuffleSentenceOptions(["experiment", "adventure", "exercise", "exhibition"], "experiment"),
      context: "Topic: Science class",
      explanation: 'An experiment is a test done to find out what happens.',
      difficulty: 3
    },
    {
      text: "People in old times built large _____ for worship.",
      missingWord: "temples",
      options: shuffleSentenceOptions(["temples", "hospitals", "schools", "libraries"], "temples"),
      context: "Topic: Social studies",
      explanation: 'Temples are large buildings that people use for worship.',
      difficulty: 3
    },
    {
      text: "The writer used _____ like 'my heart is a drum' to show feelings.",
      missingWord: "metaphors",
      options: shuffleSentenceOptions(["metaphors", "calculators", "telescopes", "thermometers"], "metaphors"),
      context: "Topic: English",
      explanation: 'Metaphors compare two things to help show feelings or ideas.',
      difficulty: 3
    },
    {
      text: "When too many fish were removed, the pond's _____ changed.",
      missingWord: "balance",
      options: shuffleSentenceOptions(["balance", "temperature", "color", "name"], "balance"),
      context: "Topic: Environment",
      explanation: 'Balance is the right word because removing fish can disturb the pond ecosystem.',
      difficulty: 4
    },
    {
      text: "The team captain gave a speech to _____ everyone to keep trying.",
      missingWord: "persuade",
      options: shuffleSentenceOptions(["persuade", "confuse", "bore", "frighten"], "persuade"),
      context: "Topic: Communication",
      explanation: 'Persuade means to convince people to do something or believe something.',
      difficulty: 4
    }
  ];

  // Advanced sentences for grade 5
  const advancedSentences: Sentence[] = [
    {
      text: "After many dry weeks, the farmer hoped for enough _____ to help the crops.",
      missingWord: "rainfall",
      options: shuffleSentenceOptions(["rainfall", "sandfall", "bookfall", "soundfall"], "rainfall"),
      context: "Topic: Weather and farming",
      explanation: 'Rainfall is needed for crops because it brings water to the fields.',
      difficulty: 4
    },
    {
      text: "The caterpillar's _____ into a butterfly amazed the class.",
      missingWord: "transformation",
      options: shuffleSentenceOptions(["transformation", "transportation", "transaction", "translation"], "transformation"),
      context: "Topic: Life science",
      explanation: 'Transformation means a major change from one form to another.',
      difficulty: 4
    },
    {
      text: "Looking at the same picture closely changed my _____ of what I first saw.",
      missingWord: "perception",
      options: shuffleSentenceOptions(["perception", "celebration", "decoration", "plantation"], "perception"),
      context: "Topic: Observation skills",
      explanation: 'Perception is how you understand or notice something after looking carefully.',
      difficulty: 5
    },
    {
      text: "The class had a respectful _____ about how to reduce plastic waste.",
      missingWord: "discourse",
      options: shuffleSentenceOptions(["discourse", "discord", "discount", "discovery"], "discourse"),
      context: "Topic: Classroom discussion",
      explanation: 'Discourse means a thoughtful discussion or conversation.',
      difficulty: 5
    },
    {
      text: "The robot's _____ helps it get better after each practice round.",
      missingWord: "learning",
      options: ["learning", "lighting", "limiting", "listing"],
      context: "Topic: Intro to AI",
      explanation: 'Learning is what lets the robot improve from practice.',
      difficulty: 5
    }
  ];

  // Select sentences based on grade level
  let availableSentences: Sentence[] = [];

  if (grade <= 2) {
    // For grades 1-2, use only basic sentences
    availableSentences = basicSentences;
  } else if (grade <= 4) {
    // For grades 3-4, use basic and intermediate sentences
    availableSentences = [...basicSentences, ...intermediateSentences];
  } else {
    // For grade 5, use all sentences
    availableSentences = [...basicSentences, ...intermediateSentences, ...advancedSentences];
  }

  // Further adjust difficulty based on exact grade
  return availableSentences.filter(sentence => {
    if (grade === 1) return sentence.difficulty <= 2;
    if (grade === 2) return sentence.difficulty <= 3;
    if (grade === 3) return sentence.difficulty <= 3;
    if (grade === 4) return sentence.difficulty <= 4;
    if (grade === 5) return sentence.difficulty <= 5;
    return true;
  });
};

interface ParagraphRound {
  sentence: string;
  missingWord: string;
  options: string[];
  explanation: string;
}

// Generate 10 single-sentence paragraph rounds
const generateParagraph = (grade: number): ParagraphRound[] => {
  if (grade <= 4) {
    return shuffleParagraphRounds([
      {
        sentence: 'Our class planted bean seeds in rich _____.',
        missingWord: 'soil',
        options: ['soil', 'soup', 'song', 'story'],
        explanation: 'Soil is the material seeds grow in.'
      },
      {
        sentence: 'First, we made an _____ about which seed would grow faster.',
        missingWord: 'observation',
        options: ['observation', 'vacation', 'celebration', 'direction'],
        explanation: 'Observation means carefully watching and noticing what happens.'
      },
      {
        sentence: 'We placed one cup in a _____ window to get more light.',
        missingWord: 'sunny',
        options: ['sunny', 'stormy', 'sleepy', 'tiny'],
        explanation: 'Sunny fits because the sentence compares a bright window with the shade.'
      },
      {
        sentence: 'After a few days, tiny _____ began to appear.',
        missingWord: 'sprouts',
        options: ['sprouts', 'stones', 'spoons', 'stairs'],
        explanation: 'Sprouts are the first tiny plant shoots that come out of seeds.'
      },
      {
        sentence: 'We measured the _____ of each plant with a ruler.',
        missingWord: 'height',
        options: ['height', 'hobby', 'helmet', 'handle'],
        explanation: 'Height describes how tall a plant grows.'
      },
      {
        sentence: 'Then we wrote the _____ in a science chart.',
        missingWord: 'results',
        options: ['results', 'robots', 'raindrops', 'riddles'],
        explanation: 'Results are the outcome of an experiment.'
      },
      {
        sentence: 'The cup with more sunlight grew _____ than the other cup.',
        missingWord: 'faster',
        options: ['faster', 'later', 'smaller', 'louder'],
        explanation: 'Faster shows that one plant grew at a greater speed than the other.'
      },
      {
        sentence: 'We shared our _____ with the class.',
        missingWord: 'conclusions',
        options: ['conclusions', 'cookies', 'crayons', 'corners'],
        explanation: 'Conclusions are what we decide after looking at all the evidence.'
      },
      {
        sentence: 'Our teacher said careful _____ helps scientists learn.',
        missingWord: 'experiments',
        options: ['experiments', 'expressions', 'envelopes', 'engineers'],
        explanation: 'Experiments help scientists test ideas carefully.'
      },
      {
        sentence: 'Good science helps us understand how plants and animals _____.',
        missingWord: 'change',
        options: ['change', 'chase', 'chew', 'choose'],
        explanation: 'Change fits because science helps us learn how living things grow and develop.'
      }
    ]);
  }

  return shuffleParagraphRounds([
    {
      sentence: 'Our school built a small AI club project.',
      missingWord: 'project',
      options: ['project', 'picture', 'planet', 'pencil'],
      explanation: 'Project fits because the class is building something together.'
    },
    {
      sentence: 'The model learned the _____ of animal photos.',
      missingWord: 'patterns',
      options: ['patterns', 'paddles', 'paper', 'planets'],
      explanation: 'Patterns are repeated features the model can learn from photos.'
    },
    {
      sentence: 'With more examples, its _____ became better each day.',
      missingWord: 'performance',
      options: ['performance', 'permanence', 'preference', 'persistence'],
      explanation: 'Performance describes how well the model works over time.'
    },
    {
      sentence: 'The language tool could _____ simple student questions.',
      missingWord: 'understand',
      options: ['understand', 'underline', 'undertake', 'undress'],
      explanation: 'Understand fits because the language tool can make sense of student questions.'
    },
    {
      sentence: 'A camera program could _____ objects in the classroom.',
      missingWord: 'detect',
      options: ['detect', 'deflect', 'deject', 'deselect'],
      explanation: 'Detect means to find or identify objects in the classroom.'
    },
    {
      sentence: 'The team checked the _____ to see which idea worked best.',
      missingWord: 'results',
      options: ['results', 'robots', 'raindrops', 'riddles'],
      explanation: 'Results are the outcomes of testing and comparing ideas.'
    },
    {
      sentence: 'They improved the project after each round of _____ feedback.',
      missingWord: 'teacher',
      options: ['teacher', 'thunder', 'tunnel', 'texture'],
      explanation: 'Teacher feedback helps students improve their project.'
    },
    {
      sentence: 'Careful _____ helped the students notice small changes.',
      missingWord: 'observations',
      options: ['observations', 'opinions', 'offices', 'ovens'],
      explanation: 'Observations are careful notices about what changed.'
    },
    {
      sentence: 'In the end, the class shared their _____ with everyone.',
      missingWord: 'conclusions',
      options: ['conclusions', 'characters', 'cameras', 'colors'],
      explanation: 'Conclusions are final ideas based on evidence.'
    },
    {
      sentence: 'Projects like these help _____ what students can create with technology.',
      missingWord: 'expand',
      options: ['expand', 'explain', 'explode', 'expect'],
      explanation: 'Expand means to grow or increase what students can create.'
    }
  ]);
};

const WordPredictor: React.FC<WordPredictorProps> = ({ grade }) => {
  const [sentences, setSentences] = useState<Sentence[]>([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(30); // 30 seconds per sentence
  const [gameMode, setGameMode] = useState<'sentence' | 'paragraph'>('sentence');
  const [paragraph, setParagraph] = useState<ParagraphRound[] | null>(null);
  const [paragraphAnswers, setParagraphAnswers] = useState<string[]>([]);
  const [currentParagraphIndex, setCurrentParagraphIndex] = useState(0);
  const [showParagraphFeedback, setShowParagraphFeedback] = useState(false);
  const handleSubmitRef = useRef<() => void>(() => {});
  const handleParagraphSubmitRef = useRef<() => void>(() => {});
  const { recordActivity } = useProgress();

  // Initialize game based on grade
  useEffect(() => {
    // For higher elementary grades, offer paragraph mode
    if (grade >= 3) {
      setGameMode(Math.random() > 0.5 ? 'sentence' : 'paragraph');
    } else {
      setGameMode('sentence');
    }

    // Generate sentences
    const generatedSentences = generateSentences(grade);
    setSentences(buildUniqueSession(generatedSentences));

    // Generate paragraph if in paragraph mode
    if (grade >= 3) {
      const generatedParagraph = generateParagraph(grade);
      setParagraph(generatedParagraph);
      setParagraphAnswers(new Array(generatedParagraph.length).fill(''));
    }
  }, [grade]);

  // Timer effect
  useEffect(() => {
    if (gameCompleted ||
      (gameMode === 'sentence' && (sentences.length === 0 || showFeedback)) ||
      (gameMode === 'paragraph' && (paragraph === null || showParagraphFeedback))) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          if (gameMode === 'sentence') {
            handleSubmitRef.current();
          } else {
            handleParagraphSubmitRef.current();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameCompleted, sentences.length, showFeedback, gameMode, paragraph, showParagraphFeedback]);

  const currentSentence = sentences[currentSentenceIndex];

  const handleOptionSelect = (option: string) => {
    setSelectedOption(option);
  };

  const handleParagraphOptionSelect = (option: string, index: number) => {
    const newAnswers = [...paragraphAnswers];
    newAnswers[index] = option;
    setParagraphAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (!currentSentence || !selectedOption) return;

    const isCorrect = selectedOption === currentSentence.missingWord;
    const sentenceScore = isCorrect ? 10 + (currentSentence.difficulty * 2) : 0;
    const timeBonus = Math.floor(timeRemaining / 5);

    setScore(score + sentenceScore + timeBonus);
    setShowFeedback(true);
    setTimeRemaining(0);
  };

  handleSubmitRef.current = handleSubmit;

  const handleParagraphSubmit = () => {
    if (!paragraph) return;

    let correctCount = 0;
    paragraph.forEach((round, index) => {
      if (paragraphAnswers[index] === round.missingWord) {
        correctCount++;
      }
    });

    const paragraphScore = correctCount * (10 + Math.floor(grade / 2));
    const timeBonus = Math.floor(timeRemaining / 3);

    setScore(score + paragraphScore + timeBonus);
    setShowParagraphFeedback(true);
    setTimeRemaining(0);
  };

  handleParagraphSubmitRef.current = handleParagraphSubmit;

  const handleNextSentence = () => {
    if (currentSentenceIndex < sentences.length - 1) {
      setCurrentSentenceIndex(currentSentenceIndex + 1);
      setSelectedOption(null);
      setShowFeedback(false);
      setTimeRemaining(30); // Reset timer
    } else {
      setGameCompleted(true);
      // Record activity in progress context
      const xpEarned = calculateXpEarned();
      recordActivity({
        gamePlayed: true,
        gameCompleted: true,
        xpEarned
      });
    }
  };

  const handleFinishParagraph = () => {
    setGameCompleted(true);
    // Record activity in progress context
    const xpEarned = calculateXpEarned();
    recordActivity({
      gamePlayed: true,
      gameCompleted: true,
      xpEarned
    });
  };

  // Calculate XP earned based on score and grade level
  const calculateXpEarned = () => {
    const baseXp = 15; // Base XP for completing the game
    const scoreXp = score / 2; // XP from score
    const gradeMultiplier = grade / 5; // Higher grades earn more XP

    return Math.round(baseXp + (scoreXp * gradeMultiplier));
  };

  // Render sentence with blank
  const renderSentenceWithBlank = (sentence: string) => {
    return sentence.replace('_____', '______');
  };

  // Render the current paragraph round
  const renderParagraphWithBlanks = () => {
    if (!paragraph) return null;
    const currentRound = paragraph[currentParagraphIndex];

    if (!currentRound) return null;

    const sentenceParts = currentRound.sentence.split('_____');

    return (
      <div className="space-y-2">
        <p className="text-sm text-gray-400 mb-1">Round {currentParagraphIndex + 1} of {paragraph.length}</p>
        <p className="text-white flex items-center flex-wrap">
          {sentenceParts[0]}
          <span className="inline-block mx-1 px-2 py-1 bg-white/10 rounded min-w-[80px] text-center">
            {showParagraphFeedback ? (
              <span className={paragraphAnswers[currentParagraphIndex] === currentRound.missingWord ? 'text-green-400' : 'text-red-400'}>
                {paragraphAnswers[currentParagraphIndex] || '______'}
              </span>
            ) : (
              paragraphAnswers[currentParagraphIndex] || '______'
            )}
          </span>
          {sentenceParts[1]}
        </p>
      </div>
    );
  };

  if ((gameMode === 'sentence' && sentences.length === 0) ||
    (gameMode === 'paragraph' && paragraph === null)) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (gameCompleted) {
    const xpEarned = calculateXpEarned();

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-white mb-6 text-center">🔤 Word Predictor Completed!</h2>
        <div className="text-center">
          <p className="text-xl text-gray-300 mb-4">Your Score:</p>
          <p className="text-4xl font-bold text-purple-400 mb-6">{score}</p>
          <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((score / (gameMode === 'sentence' ? sentences.length * 20 : 100)) * 100, 100)}%` }}
            ></div>
          </div>
          <p className="text-gray-400 mb-4">
            {score >= (gameMode === 'sentence' ? sentences.length * 15 : 80) ? 'Word Prediction Expert! 🏆' :
              score >= (gameMode === 'sentence' ? sentences.length * 10 : 60) ? 'Great predictor! 🌟' :
                score >= (gameMode === 'sentence' ? sentences.length * 5 : 40) ? 'Good effort! 👍' : 'Keep practicing! 💪'}
          </p>
          <p className="text-green-400 font-semibold">+ {xpEarned} XP earned!</p>
          <p className="text-gray-300 mt-4 text-sm">
            You've learned how AI uses natural language processing to predict words based on context!
          </p>
        </div>
      </motion.div>
    );
  }

  if (gameMode === 'sentence') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-4xl mx-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Word Predictor</h2>
          <div className="text-right">
            <p className="text-sm text-gray-400">Sentence {currentSentenceIndex + 1} of {sentences.length}</p>
            <p className="text-lg font-semibold text-purple-400">Score: {score}</p>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <p className="text-white text-lg">Predict the missing word</p>
            <div className="bg-gray-700 text-white px-3 py-1 rounded-full text-sm">
              Time: {timeRemaining}s
            </div>
          </div>

          {currentSentence.context && grade >= 3 && (
            <div className="bg-white/5 p-3 rounded-lg mb-4">
              <p className="text-gray-300 text-sm">{currentSentence.context}</p>
            </div>
          )}

          <div className="bg-white/10 p-6 rounded-xl mb-6 text-center">
            <p className="text-white text-xl">{renderSentenceWithBlank(currentSentence.text)}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {currentSentence.options.map(option => (
              <motion.button
                key={option}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`p-4 rounded-lg text-center ${selectedOption === option ? 'bg-purple-600' : 'bg-white/10 hover:bg-white/20'}`}
                onClick={() => handleOptionSelect(option)}
                disabled={showFeedback}
              >
                <span className="text-white">{option}</span>
              </motion.button>
            ))}
          </div>

          {showFeedback ? (
            <div className="text-center mb-4">
              <div className={`p-4 rounded-lg mb-4 ${selectedOption === currentSentence.missingWord ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                <p className="text-white mb-2">
                  {selectedOption === currentSentence.missingWord ?
                    '✓ Correct prediction!' :
                    `✗ Incorrect. ${getSentenceWrongFeedback(currentSentence, selectedOption)}`}
                </p>
                {grade >= 4 && (
                  <p className="text-sm text-gray-300">
                    {selectedOption === currentSentence.missingWord ?
                      'You correctly identified the most likely word based on the context!' :
                      `Reasoning: ${getSentenceWrongFeedback(currentSentence, selectedOption)}`}
                  </p>
                )}
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors"
                onClick={handleNextSentence}
              >
                {currentSentenceIndex < sentences.length - 1 ? 'Next Sentence' : 'Finish Game'}
              </motion.button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full px-6 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSubmit}
              disabled={!selectedOption}
            >
              Submit Prediction
            </motion.button>
          )}

          {grade >= 9 && !showFeedback && (
            <div className="mt-4 p-3 bg-white/5 rounded-lg">
              <p className="text-white text-sm mb-2">NLP Prediction Tips:</p>
              <ul className="text-gray-300 text-xs list-disc pl-4">
                <li>Consider the overall context of the sentence</li>
                <li>Look for grammatical patterns that might narrow down the options</li>
                <li>Think about which word would make the most logical sense</li>
                <li>Consider the topic or theme of the text</li>
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    );
  } else {
    // Paragraph mode
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-4xl mx-auto"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Paragraph Predictor</h2>
          <div className="text-right">
            <p className="text-sm text-gray-400">Round {currentParagraphIndex + 1} of {paragraph?.length || 10}</p>
            <p className="text-lg font-semibold text-purple-400">Score: {score}</p>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <p className="text-white text-lg">Predict the missing words in the paragraph</p>
            <div className="bg-gray-700 text-white px-3 py-1 rounded-full text-sm">
              Time: {timeRemaining}s
            </div>
          </div>

          <div className="bg-white/10 p-6 rounded-xl mb-6">
            {renderParagraphWithBlanks()}
          </div>

          {!showParagraphFeedback && (
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-3">Sentence {currentParagraphIndex + 1}:</h3>
              <div className="grid grid-cols-2 gap-3">
                {paragraph && paragraph[currentParagraphIndex].options.map(option => (
                  <motion.button
                    key={option}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-lg text-center ${paragraphAnswers[currentParagraphIndex] === option ? 'bg-purple-600' : 'bg-white/10 hover:bg-white/20'}`}
                    onClick={() => handleParagraphOptionSelect(option, currentParagraphIndex)}
                  >
                    <span className="text-white">{option}</span>
                  </motion.button>
                ))}
              </div>
              <div className="flex justify-between mt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-transparent border border-white/20 text-white rounded-full hover:bg-white/10 transition-colors"
                  onClick={() => setCurrentParagraphIndex(Math.max(0, currentParagraphIndex - 1))}
                  disabled={currentParagraphIndex === 0}
                >
                  Previous Sentence
                </motion.button>
                {currentParagraphIndex < (paragraph?.length || 0) - 1 ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors"
                    onClick={() => setCurrentParagraphIndex(currentParagraphIndex + 1)}
                  >
                    Next Sentence
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors"
                    onClick={handleParagraphSubmit}
                  >
                    Submit All Predictions
                  </motion.button>
                )}
              </div>
            </div>
          )}

          {showParagraphFeedback && (
            <div className="text-center mb-4">
              <div className="p-4 rounded-lg mb-4 bg-white/5">
                <p className="text-white mb-2">
                  You correctly predicted {paragraph?.filter((round, index) => round.missingWord === paragraphAnswers[index]).length || 0}
                  out of {paragraph?.length || 0} sentences!
                </p>
                {paragraph && paragraph.map((round, index) => (
                  <p key={index} className="text-sm">
                    <span className="text-gray-400">Sentence {index + 1}: </span>
                    <span className={paragraphAnswers[index] === round.missingWord ? 'text-green-400' : 'text-red-400'}>
                      {paragraphAnswers[index] || '[blank]'}
                    </span>
                    {paragraphAnswers[index] !== round.missingWord && (
                      <span className="text-gray-400"> (correct: <span className="text-green-400">{round.missingWord}</span>)</span>
                    )}
                    <span className="block text-gray-300 text-xs mt-1">
                      {paragraphAnswers[index] === round.missingWord
                        ? round.explanation
                        : getParagraphFeedback(round, paragraphAnswers[index])}
                    </span>
                  </p>
                ))}
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-4 px-6 py-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors"
                onClick={handleFinishParagraph}
              >
                Finish Game
              </motion.button>
            </div>
          )}

          {grade >= 9 && !showParagraphFeedback && (
            <div className="mt-4 p-3 bg-white/5 rounded-lg">
              <p className="text-white text-sm mb-2">Advanced NLP Tips:</p>
              <ul className="text-gray-300 text-xs list-disc pl-4">
                <li>Consider the flow of ideas throughout the paragraph</li>
                <li>Look for thematic consistency across sentences</li>
                <li>Pay attention to technical terminology that fits the subject</li>
                <li>Consider how each sentence connects to the ones before and after it</li>
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    );
  }
};

export default WordPredictor;