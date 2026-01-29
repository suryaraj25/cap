import { Level, User, UserRole } from './types';

// The specific list of Admin IDs provided
export const ADMIN_USERNAMES = [
  "CC123", "BIT123", "CODE", "CLUB", "ABCD", "ADMIN",
  "SURYA", "KOWSHI", "AHILL", "MATHI", "SWETHA", "HIMA",
  "MOHAN", "POOJA", "PREETHIKA", "HARIESH", "LATHIKA",
  "PRAKASH", "PRIYA", "MITHUN", "RAAGHAV", "SURIYA",
  "DHARSHAN", "MADESH", "PRAMILA", "JD", "PRITHIKA", "HARSHA"
];

// Initial Admin User Object (Template)
export const INITIAL_ADMIN_TEMPLATE: User = {
  id: 'ADMIN',
  rollNo: 'ADMIN',
  email: 'admin@bitsathy.ac.in',
  name: 'System Admin',
  role: UserRole.ADMIN,
  currentLevel: 999,
  badges: [],
  isBlocked: false,
};

const STUDENT_NAMES = [
  "Surya", "Kowshi", "Ahill", "Mathi", "Swetha", "Hima",
  "Mohan", "Pooja", "Preethika", "Hariesh", "Lathika",
  "Prakash", "Priya", "Mithun", "Raaghav", "Suriya",
  "Dharshan", "Madesh", "Naresh", "Hari", "Ani", "Harsha"
];

const DEPARTMENTS = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "AIDS", "CSBS"];

export const INITIAL_STUDENTS: User[] = STUDENT_NAMES.map((name, index) => {
  const rollSuffix = (100 + index).toString();
  return {
    id: `7376221${rollSuffix}`, // Generating 7376... IDs
    rollNo: `7376221${rollSuffix}`,
    name: name,
    email: `${name.toLowerCase()}@bitsathy.ac.in`,
    password: 'password123', // Default for initial mock users
    department: DEPARTMENTS[index % DEPARTMENTS.length],
    year: ((index % 4) + 1).toString(),
    phoneNumber: `98765${Math.floor(10000 + Math.random() * 90000)}`,
    role: UserRole.STUDENT,
    currentLevel: Math.floor(Math.random() * 3) + 1,
    badges: Math.random() > 0.5 ? ['GOLD'] : [],
    isBlocked: false,
  };
});

export const INITIAL_LEVELS: Level[] = [
  {
    id: 1,
    title: 'Level 1: Fundamentals',
    description: 'Basic programming concepts, variables, and logic.',
    durationMinutes: 10,
    passingScore: 70,
    category: 'Programming',
    questions: [
      {
        id: 'q1-1',
        text: 'Which of the following is a valid variable name in JavaScript?',
        options: ['2names', 'first_name', 'first-name', '@name'],
        correctAnswer: 1,
      },
      {
        id: 'q1-2',
        text: 'What does HTML stand for?',
        options: [
          'Hyper Text Markup Language',
          'High Tech Multi Language',
          'Hyper Transfer Markup Language',
          'Home Tool Markup Language'
        ],
        correctAnswer: 0,
      },
      {
        id: 'q1-3',
        text: 'What is the output of 2 + "2" in JavaScript?',
        options: ['4', '"22"', 'NaN', 'Error'],
        correctAnswer: 1,
      },
      {
        id: 'q1-4',
        text: 'Which tag is used for the largest heading in HTML?',
        options: ['<h6>', '<head>', '<h1>', '<header>'],
        correctAnswer: 2,
      }
    ],
  },
  {
    id: 2,
    title: 'Level 2: Data Structures',
    description: 'Arrays, Objects, and basic algorithms.',
    durationMinutes: 15,
    passingScore: 60,
    category: 'Technical Skills',
    questions: [
      {
        id: 'q2-1',
        text: 'Which data structure uses LIFO (Last In First Out)?',
        options: ['Queue', 'Array', 'Stack', 'Tree'],
        correctAnswer: 2,
      },
      {
        id: 'q2-2',
        text: 'How do you access the last element of an array named "arr"?',
        options: ['arr[0]', 'arr[arr.length - 1]', 'arr.last()', 'arr[-1]'],
        correctAnswer: 1,
      },
      {
        id: 'q2-3',
        text: 'What is the time complexity of accessing an array element by index?',
        options: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
        correctAnswer: 0,
      }
    ],
  },
  {
    id: 3,
    title: 'Level 3: Advanced Concepts',
    description: 'Async programming, API handling, and React patterns.',
    durationMinutes: 20,
    passingScore: 80,
    category: 'Programming',
    questions: [
      {
        id: 'q3-1',
        text: 'Which hook is used for side effects in React?',
        options: ['useState', 'useContext', 'useEffect', 'useReducer'],
        correctAnswer: 2,
      },
      {
        id: 'q3-2',
        text: 'What does Promise.all() do?',
        options: [
          'Runs promises sequentially',
          'Runs promises in parallel and waits for all to resolve',
          'Returns the first resolved promise',
          'Cancels all promises'
        ],
        correctAnswer: 1,
      }
    ],
  },
];