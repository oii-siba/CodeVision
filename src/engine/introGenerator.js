/**
 * Trace-Driven Pre-Learning Teacher Introduction Generator.
 * Analyzes the parsed AST and execution trace to produce a structured
 * lesson introduction (What We Learn, Problem, Plan, Main Goal, Concepts,
 * and Natural Teacher Narration) in English, Bengali, and Hindi.
 */

function classifyTopic(code, trace) {
  const lower = (code || '').toLowerCase();
  const steps = trace?.steps || [];
  const hasHeap = Boolean(trace?.hasHeap);
  const maxDepth = trace?.maxDepth || 1;
  const swaps = steps[steps.length - 1]?.swapsCount || 0;
  const cmps = steps[steps.length - 1]?.comparisonsCount || 0;
  const hasArray = steps.some((s) => s.operation === 'array_alloc');
  const hasPointer = steps.some((s) => ['pointer_link', 'deref_write'].includes(s.operation));

  if (hasHeap && (/\bprev\b/.test(lower) || /->next\s*=\s*prev/.test(lower))) return 'linked_list_reversal';
  if (hasHeap) return 'linked_list_traversal';
  if (/\bdp\s*\[/.test(lower) || /\bsubset\b/.test(lower) || steps.some((s) => s.operation === 'matrix_alloc')) return 'dynamic_programming';
  if (maxDepth > 1) return 'recursion';
  if (hasArray && /\blow\b/.test(lower) && /\bmid\b/.test(lower) && /\bhigh\b/.test(lower)) return 'binary_search';
  if (hasArray && swaps > 0 && cmps > 0) return 'sorting';
  if (hasArray && /\btop\b/.test(lower) && /\bstack\b/.test(lower)) return 'stack';
  if (hasPointer) return 'pointers';
  if (hasArray) return 'arrays';
  return 'basics';
}

export function buildLearningIntroduction(code, trace, lang = 'en') {
  if (!trace || !trace.ok || !trace.steps?.length) return null;

  const topic = classifyTopic(code, trace);
  const out = trace.finalOutput && trace.finalOutput !== '—' ? trace.finalOutput : 'the computed result';
  const nodeCount = Object.keys(trace.steps[trace.steps.length - 1]?.heap || {}).length;

  const catalog = {
    dynamic_programming: {
      en: {
        topicTitle: 'Dynamic Programming (Tabulation)',
        whatWeLearn: 'Today we will learn how Dynamic Programming solves complex problems by breaking them into smaller subproblems and storing answers in a DP table.',
        problemStatement: `Instead of recalculating the same subproblems repeatedly, we build a 2D table step by step from the given input to find whether our target (${out}) can be reached.`,
        planSteps: [
          'Include required headers and define the input array and target sum.',
          'Create a 2D DP table where each cell stores true or false for a subproblem.',
          'Initialize base cases (sum = 0 is always true; 0 items with positive sum is false).',
          'Fill the table row by row using previous row results until the final answer.',
        ],
        mainGoal: `Fill the DP table accurately and produce the final output: ${out}.`,
        concepts: [
          { term: 'DP Table', def: 'A 2D array storing answers to smaller subproblems.' },
          { term: 'Base Case', def: 'Known starting values before the main loops run.' },
          { term: 'Boolean (bool)', def: 'Stores true or false to indicate whether a sum is possible.' },
        ],
        narrationScript: `Today we will learn Dynamic Programming using a 2D table. First we set up our input data and create a table for base cases. Then, row by row, each cell uses earlier answers to build up to the final result ${out}. Let's walk through the entire code line by line!`,
      },
      bn: {
        topicTitle: 'Dynamic Programming (ডাইনামিক প্রোগ্রামিং ও DP টেবিল)',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে Dynamic Programming ব্যবহার করে একটি বড় সমস্যাকে ছোট ছোট অংশে ভাগ করে একটি 2D টেবিলের মাধ্যমে সমাধান করা হয়।',
        problemStatement: `একই হিসাব বারবার না করে আমরা প্রদত্ত input ব্যবহার করে ধাপে ধাপে একটি DP টেবিল পূরণ করব এবং দেখব কাঙ্ক্ষিত ফলাফল (${out}) পাওয়া যায় কি না।`,
        planSteps: [
          'প্রথমে প্রয়োজনীয় হেডার ও ইনপুট অ্যারে এবং লক্ষ্যমাত্রা নির্ধারণ করব।',
          'সাব-প্রবলেমের উত্তর (true/false) রাখার জন্য একটি 2D DP টেবিল তৈরি করব।',
          'বেস কেস সেট করব (যোগফল ০ হলে সবসময় true, আর কোনো সংখ্যা না থাকলে false)।',
          'লুপ চালিয়ে আগের সারির মান ব্যবহার করে পুরো টেবিল পূরণ করব ও উত্তর প্রিন্ট করব।',
        ],
        mainGoal: `সঠিকভাবে পুরো DP টেবিল পূরণ করে চূড়ান্ত output (${out}) নির্ণয় করা।`,
        concepts: [
          { term: 'DP Table', def: 'ছোট ছোট উপ-সমস্যার উত্তর জমা রাখার 2D অ্যারে।' },
          { term: 'Base Case', def: 'মূল লুপ শুরু হওয়ার আগের প্রাথমিক জানা মান।' },
          { term: 'Boolean (bool)', def: 'true বা false মান ধরে রাখে।' },
        ],
        narrationScript: `আজ আমরা Dynamic Programming শিখব। প্রথমে ইনপুট আর লক্ষ্যমাত্রা ঠিক করে একটি 2D DP টেবিল বানাব। এরপর বেস কেস বসিয়ে ধাপে ধাপে প্রতিটি ঘর পূরণ করব এবং শেষে আমাদের চূড়ান্ত ফলাফল ${out} পাব। চলো শুরু থেকে শেষ পর্যন্ত পুরো কোডটা ধাপে ধাপে বুঝে নিই।`,
      },
      hi: {
        topicTitle: 'Dynamic Programming (डायनामिक प्रोग्रामिंग)',
        whatWeLearn: 'आज हम सीखेंगे कि Dynamic Programming में बड़ी समस्या को छोटे हिस्सों में बांटकर 2D टेबल की मदद से कैसे हल किया जाता है।',
        problemStatement: `हम दिए गए इनपुट से चरणबद्ध तरीके से एक DP टेबल भरेंगे और अंतिम परिणाम (${out}) प्राप्त करेंगे।`,
        planSteps: [
          'हेडर और इनपुट ऐरे व लक्ष्य योग सेट करें।',
          'सब-प्रॉब्लम के उत्तर रखने के लिए 2D DP टेबल बनाएं।',
          'बेस केस इनिशियलाइज़ करें।',
          'नेस्टेड लूप से पिछली पंक्ति के मानों का उपयोग करके टेबल भरें।',
        ],
        mainGoal: `पूरी DP टेबल भरकर सही परिणाम (${out}) प्राप्त करना।`,
        concepts: [
          { term: 'DP Table', def: 'छोटे उप-प्रश्नों के उत्तर सहेजने वाली 2D ऐरे।' },
          { term: 'Base Case', def: 'मुख्य लूप से पहले के प्रारंभिक मान।' },
        ],
        narrationScript: `आज हम Dynamic Programming सीखेंगे। हम इनपुट सेट करके एक 2D DP टेबल बनाएंगे, बेस केस भरेंगे और फिर स्टेप बाय स्टेप पूरी टेबल भरकर अंतिम परिणाम ${out} निकालेंगे।`,
      },
    },
    linked_list_traversal: {
      en: {
        topicTitle: 'Linked List Traversal',
        whatWeLearn: 'Today we will learn how to visit every Node in a Linked List one by one. This process is called Traversal.',
        problemStatement: `We have ${nodeCount || 'multiple'} Nodes connected in memory. Each Node stores a data value and a reference to the next Node. Our task is to start from the first Node and print every Node's data until the end.`,
        planSteps: [
          'Create a pointer (like current) pointing to the first Node.',
          "Read and print the current Node's data field.",
          "Follow the current Node's next field to move to the next Node.",
          'Repeat until the pointer becomes NULL.',
        ],
        mainGoal: `Visit every Node once and print ${out}.`,
        concepts: [
          { term: 'Node', def: 'A memory block containing data and a link to the next Node.' },
          { term: 'data field', def: 'Stores the actual value inside the Node.' },
          { term: 'next pointer', def: 'Stores the memory reference of the next Node.' },
          { term: 'NULL', def: 'Special marker showing the end of the Linked List.' },
          { term: 'Traversal', def: 'Visiting each Node sequentially from start to end.' },
        ],
        narrationScript: `Today we will learn Linked List Traversal. First let's understand what we need to do. We have nodes linked together where each node stores data and the address of the next node. We will use a pointer to visit each node, print its data, and follow the next link until NULL. In the end, our output will be ${out}. Let's walk through the code step by step!`,
      },
      bn: {
        topicTitle: 'Linked List Traversal (লিঙ্কড লিস্ট ট্রাভার্সাল)',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে একটি Linked List-এর প্রতিটি Node একের পর এক visit করতে হয়। এই প্রক্রিয়াকে Traversal বলা হয়।',
        problemStatement: `আমাদের কাছে ${nodeCount || 'কয়েকটি'} Node আছে। প্রতিটি Node-এ একটি data এবং পরবর্তী Node-এর reference রয়েছে। আমাদের কাজ হলো প্রথম Node থেকে শুরু করে শেষ Node পর্যন্ত পৌঁছানো এবং প্রতিটি Node-এর data print করা।`,
        planSteps: [
          'প্রথম Node-কে নির্দেশ করার জন্য একটি pointer তৈরি করব।',
          'pointer দিয়ে বর্তমান Node-এর data পড়ব ও print করব।',
          'বর্তমান Node-এর next field ব্যবহার করে পরবর্তী Node-এ যাব।',
          'যতক্ষণ pointer NULL না হচ্ছে, ততক্ষণ একই কাজ করব।',
        ],
        mainGoal: `Linked List-এর প্রতিটি Node একবার করে visit করা এবং output হিসেবে ${out} print করা।`,
        concepts: [
          { term: 'Node', def: 'ডেটা এবং পরবর্তী নোডের ঠিকানা ধরে রাখার ব্লক।' },
          { term: 'data field', def: 'Node-এর আসল মান সংরক্ষণ করে।' },
          { term: 'next pointer', def: 'পরবর্তী Node-এর মেমোরি ঠিকানা ধরে রাখে।' },
          { term: 'NULL', def: 'Linked List শেষ হওয়ার সংকেত।' },
          { term: 'Traversal', def: 'শুরু থেকে শেষ পর্যন্ত প্রতিটি Node ঘুরে দেখা।' },
        ],
        narrationScript: `আজ আমরা Linked List Traversal শিখব। প্রথমে বুঝে নিই, আমাদের কী করতে হবে। আমাদের কাছে কয়েকটি Node রয়েছে, যেখানে প্রতিটি Node-এ data এবং পরের Node-এর address আছে। আমরা একটি pointer দিয়ে প্রথম Node থেকে শুরু করব, data print করব, আর next pointer ধরে পরের Node-এ যাব যতক্ষণ না NULL আসে। শেষ পর্যন্ত আমাদের output হবে ${out}। চলো এবার code-টা ধাপে ধাপে বুঝে নিই।`,
      },
      hi: {
        topicTitle: 'Linked List Traversal (लिंक्ड लिस्ट ट्रैवर्सल)',
        whatWeLearn: 'आज हम सीखेंगे कि Linked List के हर Node को एक-एक करके कैसे visit किया जाता है। इसे Traversal कहते हैं।',
        problemStatement: `हमारे पास ${nodeCount || 'कई'} Nodes हैं जिनमें data और अगले Node का reference है। हमारा काम पहले Node से शुरू करके सभी Nodes का data print करना है।`,
        planSteps: [
          'पहले Node की ओर संकेत करने के लिए एक pointer बनाएंगे।',
          'pointer से वर्तमान Node का data पढ़कर print करेंगे।',
          'next field की मदद से अगले Node पर जाएंगे।',
          'जब तक pointer NULL नहीं होता, यही प्रक्रिया दोहराएंगे।',
        ],
        mainGoal: `हर Node को एक बार visit करना और output में ${out} प्राप्त करना।`,
        concepts: [
          { term: 'Node', def: 'एक ब्लॉक जिसमें data और अगले Node का पता होता है।' },
          { term: 'data field', def: 'Node का मुख्य मान स्टोर करता है।' },
          { term: 'next pointer', def: 'अगले Node का reference रखता है।' },
          { term: 'NULL', def: 'लिस्ट के अंत को दर्शाता है।' },
        ],
        narrationScript: `आज हम Linked List Traversal सीखेंगे। हमारे पास कुछ Nodes हैं जिनमें data और अगले Node का address है। हम एक pointer की मदद से पहले Node से शुरू करेंगे, data print करेंगे, और next pointer से अगले Node पर जाएंगे जब तक NULL न आ जाए। हमारा अंतिम output होगा ${out}। चलिए अब कोड को स्टेप बाय स्टेप समझते हैं।`,
      },
    },
    linked_list_reversal: {
      en: {
        topicTitle: 'Linked List Reversal',
        whatWeLearn: 'Today we will learn how to reverse the direction of pointers in a Linked List.',
        problemStatement: 'Each Node currently points forward. We need to redirect the next pointers backward using prev, curr, and next pointers without losing any Node.',
        planSteps: [
          'Save the next Node before breaking the link.',
          'Point curr->next backward to prev.',
          'Advance prev and curr one step forward.',
          'Update head to the new first Node.',
        ],
        mainGoal: `Reverse the node links cleanly and output ${out}.`,
        concepts: [
          { term: 'prev pointer', def: 'Tracks the already-reversed portion of the list.' },
          { term: 'curr pointer', def: 'Points to the Node currently being reversed.' },
          { term: 'next pointer', def: 'Temporarily saves the rest of the list.' },
        ],
        narrationScript: `Today we will learn Linked List Reversal. To flip the links safely without losing nodes, we use three pointers: prev, curr, and next. At each step, we save next, point curr backward to prev, and move forward. Let's watch how the arrows reverse step by step!`,
      },
      bn: {
        topicTitle: 'Linked List Reversal (লিঙ্কড লিস্ট উল্টানো)',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে একটি Linked List-এর pointer-গুলোর দিক উল্টে দেওয়া যায়।',
        problemStatement: 'প্রতিটি Node এখন সামনের দিকে নির্দেশ করছে। কোনো Node না হারিয়ে prev, curr এবং next pointer ব্যবহার করে লিঙ্কগুলো উল্টে দিতে হবে।',
        planSteps: [
          'লিঙ্ক ভাঙার আগে পরের Node-টি next-এ সংরক্ষণ করব।',
          'curr->next-কে পেছনের prev Node-এর দিকে ঘোরাব।',
          'prev এবং curr-কে এক ধাপ সামনে এগোব।',
          'শেষে head-কে নতুন প্রথম Node-এ সেট করব।',
        ],
        mainGoal: `Node-গুলোর সংযোগ উল্টে দেওয়া এবং output হিসেবে ${out} পাওয়া।`,
        concepts: [
          { term: 'prev pointer', def: 'ইতিমধ্যে উল্টানো অংশকে নির্দেশ করে।' },
          { term: 'curr pointer', def: 'বর্তমান যে Node-এর লিঙ্ক বদলানো হচ্ছে।' },
          { term: 'next pointer', def: 'পরের Node-টি হারিয়ে না যাওয়ার জন্য ধরে রাখে।' },
        ],
        narrationScript: `আজ আমরা শিখব কীভাবে Linked List-এর লিঙ্ক উল্টাতে হয়। এর জন্য আমরা prev, curr আর next নামের তিনটি pointer ব্যবহার করব। প্রতি ধাপে পরের Node-টা সেভ করে curr-এর next লিঙ্ক পেছনে ঘুরিয়ে দেব। চলো কোডের ভেতর এটা দেখি!`,
      },
      hi: {
        topicTitle: 'Linked List Reversal',
        whatWeLearn: 'आज हम सीखेंगे कि Linked List के pointers की दिशा कैसे पलटते हैं।',
        problemStatement: 'हमें बिना कोई Node खोए prev, curr और next pointers की मदद से लिंक की दिशा उलटनी है।',
        planSteps: [
          'लिंक बदलने से पहले अगले Node को next में सुरक्षित करेंगे।',
          'curr->next को पीछे prev की ओर मोड़ेंगे।',
          'prev और curr को एक कदम आगे बढ़ाएंगे।',
        ],
        mainGoal: `लिस्ट को उलटना और output ${out} प्राप्त करना।`,
        concepts: [
          { term: 'prev / curr / next', def: 'लिंक को सुरक्षित रूप से पलटने के तीन pointers।' },
        ],
        narrationScript: `आज हम Linked List को reverse करना सीखेंगे। इसके लिए हम prev, curr और next तीन pointers का उपयोग करेंगे ताकि कोई Node खोए बिना सभी लिंक पलट जाएं।`,
      },
    },
    recursion: {
      en: {
        topicTitle: 'Recursion & Call Stack',
        whatWeLearn: 'Today we will learn how a function calls itself and uses the Call Stack to solve a problem.',
        problemStatement: 'A problem is broken into smaller subproblems until it reaches a Base Case, then returns values back up the stack.',
        planSteps: [
          'Check if the Base Case condition is reached.',
          'Push a new stack frame for each recursive call.',
          'Return the base value and combine results as frames pop.',
        ],
        mainGoal: `Compute the recursive result and print ${out}.`,
        concepts: [
          { term: 'Base Case', def: 'Condition that stops recursion from running forever.' },
          { term: 'Recursive Call', def: 'A function calling itself with a smaller input.' },
          { term: 'Call Stack', def: 'Memory stack storing active function frames.' },
        ],
        narrationScript: `Today we will learn Recursion. When a function calls itself, each call creates a new frame on the Call Stack until it hits the Base Case. Then each frame returns its answer back up. In the end, our output will be ${out}. Let's watch the stack grow and unwind!`,
      },
      bn: {
        topicTitle: 'Recursion ও Call Stack',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে একটি function নিজেকে নিজে কল করে এবং Call Stack ব্যবহার করে সমস্যার সমাধান করে।',
        problemStatement: 'বড় সমস্যাকে ছোট অংশে ভাগ করে Base Case পর্যন্ত যাওয়া এবং সেখান থেকে ফলাফল ফিরিয়ে আনা।',
        planSteps: [
          'প্রথমে Base Case শর্ত পরীক্ষা করা হয়।',
          'প্রতিটি recursive call-এর জন্য Call Stack-এ নতুন ফ্রেম যোগ হয়।',
          'Base Case থেকে মান return হয়ে আগের ফ্রেমে ফিরে আসে।',
        ],
        mainGoal: `সঠিক ফলাফল গণনা করে ${out} প্রিন্ট করা।`,
        concepts: [
          { term: 'Base Case', def: 'যে শর্তে recursion থেমে যায়।' },
          { term: 'Call Stack', def: 'ফাংশন কলগুলো জমা রাখার মেমোরি স্তর।' },
        ],
        narrationScript: `আজ আমরা Recursion শিখব। যখন একটি function নিজেকে কল করে, তখন Call Stack-এ নতুন ফ্রেম তৈরি হয়। Base Case-এ পৌঁছালে মানগুলো একে একে ফিরে এসে চূড়ান্ত ফল ${out} তৈরি করে। চলো ধাপে ধাপে দেখি!`,
      },
      hi: {
        topicTitle: 'Recursion और Call Stack',
        whatWeLearn: 'आज हम सीखेंगे कि कोई function खुद को call करके Call Stack के ज़रिए समस्या कैसे हल करता है।',
        problemStatement: 'समस्या को छोटे भागों में बांटकर Base Case तक जाना और फिर परिणाम वापस लौटाना।',
        planSteps: [
          'Base Case की जांच करेंगे।',
          'हर recursive call के लिए नया stack frame बनाएंगे।',
          'परिणाम वापस जोड़कर अंतिम उत्तर निकालेंगे।',
        ],
        mainGoal: `सही परिणाम ${out} प्राप्त करना।`,
        concepts: [
          { term: 'Base Case', def: 'वह शर्त जहां recursion रुकता है।' },
          { term: 'Call Stack', def: 'सक्रिय function frames को रखने वाला स्टैक।' },
        ],
        narrationScript: `आज हम Recursion सीखेंगे। जब कोई function खुद को call करता है, तो Call Stack पर नया फ्रेम बनता है और Base Case से उत्तर वापस लौटता है। अंतिम output होगा ${out}।`,
      },
    },
    sorting: {
      en: {
        topicTitle: 'Array Sorting (Comparisons & Swaps)',
        whatWeLearn: 'Today we will learn how sorting arranges array elements in order by comparing and swapping values.',
        problemStatement: 'The array starts unsorted. We compare adjacent elements and swap them whenever they are out of order.',
        planSteps: [
          'Use an outer loop for passes and an inner loop for comparisons.',
          'Compare adjacent array elements.',
          'Swap elements if the left one is larger than the right.',
        ],
        mainGoal: `Arrange the array in sorted order and output ${out}.`,
        concepts: [
          { term: 'Comparison', def: 'Checking which of two elements is larger.' },
          { term: 'Swap', def: 'Exchanging two elements using a temporary variable.' },
        ],
        narrationScript: `Today we will learn Array Sorting. We compare elements step by step and swap them whenever they are out of order until the array is sorted. Let's watch the bars move!`,
      },
      bn: {
        topicTitle: 'Array Sorting (তুলনা ও অদলবদল)',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে array-এর উপাদানগুলোকে তুলনা ও swap করে ছোট থেকে বড় সাজানো হয়।',
        problemStatement: 'অগোছালো array-কে ধাপে ধাপে তুলনা করে সঠিক ক্রমে সাজাতে হবে।',
        planSteps: [
          'লুপের মাধ্যমে পাশাপাশি দুটি উপাদান তুলনা করব।',
          'প্রথমটি বড় হলে temp ভেরিয়েবল দিয়ে swap করব।',
          'পুরো array সাজানো না হওয়া পর্যন্ত চালিয়ে যাব।',
        ],
        mainGoal: `Array-কে সাজিয়ে ${out} প্রিন্ট করা।`,
        concepts: [
          { term: 'Comparison', def: 'দুটি সংখ্যার মধ্যে কোনটি বড় তা যাচাই করা।' },
          { term: 'Swap', def: 'দুটি ঘরের মান পরস্পর অদলবদল করা।' },
        ],
        narrationScript: `আজ আমরা Array Sorting শিখব। আমরা পাশাপাশি দুটি মান তুলনা করব এবং প্রয়োজন হলে swap করে পুরো array সাজিয়ে ফেলব। চলো শুরু করি!`,
      },
      hi: {
        topicTitle: 'Array Sorting',
        whatWeLearn: 'आज हम सीखेंगे कि तुलना और swap करके array को क्रम में कैसे सजाया जाता है।',
        problemStatement: 'अव्यवस्थित array को चरणबद्ध तुलना और swap से क्रमबद्ध करना।',
        planSteps: [
          'पास-पास के तत्वों की तुलना करेंगे।',
          'क्रम गलत होने पर उन्हें swap करेंगे।',
        ],
        mainGoal: `Array को क्रमबद्ध करके ${out} प्राप्त करना।`,
        concepts: [
          { term: 'Comparison & Swap', def: 'तुलना करना और मान बदलना।' },
        ],
        narrationScript: `आज हम Array Sorting सीखेंगे। हम तत्वों की तुलना करके ज़रूरत पड़ने पर उन्हें swap करेंगे।`,
      },
    },
    binary_search: {
      en: {
        topicTitle: 'Binary Search',
        whatWeLearn: 'Today we will learn how Binary Search finds a target in a sorted array by halving the search range.',
        problemStatement: 'Instead of checking every element, we check the middle element and discard half the array each step.',
        planSteps: [
          'Set low to 0 and high to the last index.',
          'Compute mid = (low + high) / 2.',
          'Compare arr[mid] with target and narrow the range.',
        ],
        mainGoal: `Locate the target quickly and print ${out}.`,
        concepts: [
          { term: 'Search Range', def: 'The active window between low and high.' },
          { term: 'mid', def: 'Middle index checked in each step.' },
        ],
        narrationScript: `Today we will learn Binary Search. Because the array is sorted, we check the middle element and cut our search space in half each time until we find the target!`,
      },
      bn: {
        topicTitle: 'Binary Search (বাইনারি সার্চ)',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে সাজানো array-তে মাঝখানের মান দেখে দ্রুত target খুঁজে বের করা যায়।',
        problemStatement: 'প্রতিটি ঘর না দেখে প্রতি ধাপে খোঁজার পরিসর অর্ধেক করে target-এর অবস্থান বের করা।',
        planSteps: [
          'low এবং high দিয়ে খোঁজার সীমা ঠিক করব।',
          'মাঝের ইনডেক্স mid বের করব।',
          'arr[mid]-এর সাথে target মিলিয়ে সীমা ছোট করব।',
        ],
        mainGoal: `সঠিক ইনডেক্স খুঁজে ${out} প্রিন্ট করা।`,
        concepts: [
          { term: 'Sorted Array', def: 'ক্রম অনুযায়ী সাজানো array।' },
          { term: 'mid', def: 'প্রতি ধাপে যাচাই করা মাঝখানের অবস্থান।' },
        ],
        narrationScript: `আজ আমরা Binary Search শিখব। প্রতি ধাপে আমরা মাঝখানের উপাদান দেখে খোঁজার জায়গা অর্ধেক করে ফেলব, ফলে খুব দ্রুত target খুঁজে পাওয়া যাবে।`,
      },
      hi: {
        topicTitle: 'Binary Search',
        whatWeLearn: 'आज हम सीखेंगे कि sorted array में बीच का तत्व देखकर तेज़ी से target कैसे खोजते हैं।',
        problemStatement: 'हर बार खोज सीमा को आधा करके target का स्थान निकालना।',
        planSteps: [
          'low और high से सीमा तय करेंगे।',
          'mid निकालकर arr[mid] की तुलना करेंगे।',
        ],
        mainGoal: `सही इंडेक्स खोजकर ${out} प्रिंट करना।`,
        concepts: [
          { term: 'low / mid / high', def: 'खोज सीमा को नियंत्रित करने वाले इंडेक्स।' },
        ],
        narrationScript: `आज हम Binary Search सीखेंगे। हर स्टेप में हम बीच का तत्व जांचकर खोज क्षेत्र को आधा कर देंगे।`,
      },
    },
    stack: {
      en: {
        topicTitle: 'Stack Operations (LIFO)',
        whatWeLearn: 'Today we will learn how a Stack stores and removes items using Last-In, First-Out (LIFO) order.',
        problemStatement: 'We use a top index to push values onto the stack and pop the most recently added value.',
        planSteps: ['Increment top and write to stack[top].', 'Read stack[top] and decrement top to pop.'],
        mainGoal: `Demonstrate push/pop and output ${out}.`,
        concepts: [
          { term: 'LIFO', def: 'Last-In, First-Out ordering.' },
          { term: 'top', def: 'Index pointing to the top element.' },
        ],
        narrationScript: `Today we will learn Stack operations. Elements are pushed onto the top and popped in Last-In, First-Out order. Let's watch how top moves!`,
      },
      bn: {
        topicTitle: 'Stack Operations (LIFO)',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে Stack-এ Last-In, First-Out (LIFO) নিয়মে ডেটা রাখা ও তোলা হয়।',
        problemStatement: 'top ইনডেক্স ব্যবহার করে Stack-এ মান push এবং pop করা।',
        planSteps: ['top বাড়িয়ে নতুন মান push করব।', 'top থেকে মান পড়ে top কমিয়ে pop করব।'],
        mainGoal: `push ও pop দেখিয়ে ${out} প্রিন্ট করা।`,
        concepts: [
          { term: 'LIFO', def: 'শেষে আসা মান সবার আগে বের হয়।' },
          { term: 'top', def: 'Stack-এর সবার ওপরের অবস্থান।' },
        ],
        narrationScript: `আজ আমরা Stack শিখব। এখানে সবার শেষে যে মান রাখা হয়, সবার আগে সেটাই বের হয়। চলো দেখি top কীভাবে পরিবর্তিত হয়!`,
      },
      hi: {
        topicTitle: 'Stack Operations (LIFO)',
        whatWeLearn: 'आज हम सीखेंगे कि Stack में LIFO नियम से डेटा कैसे push और pop होता है।',
        problemStatement: 'top इंडेक्स की मदद से Stack में मान जोड़ना और निकालना।',
        planSteps: ['top बढ़ाकर push करेंगे।', 'top से मान पढ़कर pop करेंगे।'],
        mainGoal: `${out} आउटपुट प्राप्त करना।`,
        concepts: [{ term: 'LIFO & top', def: 'अंतिम-आगत, प्रथम-निर्गत नियम।' }],
        narrationScript: `आज हम Stack के push और pop ऑपरेशन सीखेंगे।`,
      },
    },
    pointers: {
      en: {
        topicTitle: 'Pointers & Memory References',
        whatWeLearn: 'Today we will learn how a pointer stores a memory address and modifies data indirectly.',
        problemStatement: 'A pointer variable holds the address of another variable so dereferencing it updates the original value.',
        planSteps: ['Allocate a variable in memory.', 'Store its address in a pointer.', 'Modify the value through *pointer.'],
        mainGoal: `Update the target via pointer and print ${out}.`,
        concepts: [
          { term: 'Address (&)', def: 'Location of a variable in memory.' },
          { term: 'Dereference (*)', def: 'Accessing the value at the pointed address.' },
        ],
        narrationScript: `Today we will learn Pointers. A pointer holds the address of another variable, letting us read and update it indirectly. Let's watch the connection in memory!`,
      },
      bn: {
        topicTitle: 'Pointers ও Memory Reference',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে একটি pointer অন্য ভেরিয়েবলের মেমোরি ঠিকানা ধরে রাখে এবং মান পরিবর্তন করে।',
        problemStatement: 'pointer-এর মাধ্যমে মূল ভেরিয়েবলের ঠিকানা ধরে পরোক্ষভাবে তার মান পরিবর্তন করা।',
        planSteps: ['একটি ভেরিয়েবল তৈরি করব।', 'তার address একটি pointer-এ রাখব।', '*pointer দিয়ে মান পরিবর্তন করব।'],
        mainGoal: `pointer দিয়ে মান আপডেট করে ${out} প্রিন্ট করা।`,
        concepts: [
          { term: 'Address (&)', def: 'মেমোরিতে ভেরিয়েবলের অবস্থান।' },
          { term: 'Dereference (*)', def: 'pointer-এর নির্দেশিত ঘরের মান পড়া বা বদলানো।' },
        ],
        narrationScript: `আজ আমরা Pointer শিখব। একটি pointer অন্য ভেরিয়েবলের মেমোরি ঠিকানা ধরে রাখে, আর * চিহ্ন দিয়ে সেই ঘরের মান সরাসরি বদলানো যায়।`,
      },
      hi: {
        topicTitle: 'Pointers और Memory Reference',
        whatWeLearn: 'आज हम सीखेंगे कि pointer किसी वेरिएबल का पता कैसे रखता है और उसका मान कैसे बदलता है।',
        problemStatement: 'pointer की मदद से किसी वेरिएबल का मान परोक्ष रूप से बदलना।',
        planSteps: ['वेरिएबल बनाएंगे।', 'उसका पता pointer में रखेंगे।', '*pointer से मान बदलेंगे।'],
        mainGoal: `${out} आउटपुट प्राप्त करना।`,
        concepts: [{ term: 'Address (&) & Dereference (*)', def: 'पता और मान तक पहुंच।' }],
        narrationScript: `आज हम Pointer सीखेंगे कि यह मेमोरी के पते से कैसे जुड़ता है।`,
      },
    },
    arrays: {
      en: {
        topicTitle: 'Arrays & Loop Traversal',
        whatWeLearn: 'Today we will learn how to store multiple values in an array and process them using a loop.',
        problemStatement: 'We have an array of values and need to visit each index sequentially to compute the final result.',
        planSteps: [
          'Allocate contiguous memory cells for the array.',
          'Use a loop counter i starting at 0.',
          'Read arr[i] at each iteration and update the result.',
        ],
        mainGoal: `Process every array element and print ${out}.`,
        concepts: [
          { term: 'Array', def: 'Contiguous indexed collection of values.' },
          { term: 'Index [i]', def: 'Position of an element starting from 0.' },
        ],
        narrationScript: `Today we will learn how Arrays and Loops work together. We'll visit each array index starting from 0, read its value, and compute our final output ${out}. Let's begin!`,
      },
      bn: {
        topicTitle: 'Arrays ও Loop Traversal',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে একটি array-তে একাধিক মান রাখা হয় এবং loop দিয়ে প্রতিটি ঘরের মান নিয়ে কাজ করা হয়।',
        problemStatement: 'array-র প্রতিটি ইনডেক্স ০ থেকে শুরু করে একের পর এক পড়া এবং ফলাফল হিসাব করা।',
        planSteps: [
          'array-র জন্য পাশাপাশি মেমোরি ঘর তৈরি করব।',
          'loop-এ i = 0 থেকে শুরু করব।',
          'প্রতি ধাপে arr[i] পড়ে ফলাফল আপডেট করব।',
        ],
        mainGoal: `সব উপাদান হিসাব করে output হিসেবে ${out} প্রিন্ট করা।`,
        concepts: [
          { term: 'Array', def: 'পাশাপাশি সাজানো একই ধরনের ডেটার সমষ্টি।' },
          { term: 'Index', def: 'array-র প্রতিটি ঘরের নম্বর (০ থেকে শুরু)।' },
        ],
        narrationScript: `আজ আমরা Array আর Loop-এর কাজ শিখব। আমরা ০ নম্বর ইনডেক্স থেকে শুরু করে প্রতিটি ঘরের মান পড়ব এবং চূড়ান্ত ফলাফল ${out} বের করব। চলো ধাপে ধাপে দেখি!`,
      },
      hi: {
        topicTitle: 'Arrays और Loop Traversal',
        whatWeLearn: 'आज हम सीखेंगे कि array में मान कैसे स्टोर होते हैं और loop से उन्हें कैसे पढ़ा जाता है।',
        problemStatement: 'इंडेक्स 0 से शुरू करके array के सभी तत्वों को पढ़ना और परिणाम निकालना।',
        planSteps: ['array बनाएंगे।', 'loop से हर इंडेक्स पढ़कर परिणाम अपडेट करेंगे।'],
        mainGoal: `अंतिम आउटपुट ${out} प्राप्त करना।`,
        concepts: [{ term: 'Array & Index', def: 'लगातार मेमोरी ब्लॉक और उनका क्रमांक।' }],
        narrationScript: `आज हम Array और Loop का उपयोग सीखेंगे, जिससे हमारा अंतिम आउटपुट ${out} आएगा।`,
      },
    },
    basics: {
      en: {
        topicTitle: 'Variables, Memory & Sequential Execution',
        whatWeLearn: 'Today we will learn how variables are stored in memory and how statements execute line by line.',
        problemStatement: 'We initialize variables in memory, perform the required operations, and display the final output.',
        planSteps: [
          'Allocate variables in stack memory.',
          'Evaluate expressions and store updated values.',
          'Print the final result to the console.',
        ],
        mainGoal: `Execute each line in order and output ${out}.`,
        concepts: [
          { term: 'Variable', def: 'A named box in memory that holds a value.' },
          { term: 'Assignment (=)', def: 'Stores a value into a variable.' },
        ],
        narrationScript: `Today we will learn how variables and memory work step by step. We'll allocate variables, compute the result, and get ${out}. Let's watch it in action!`,
      },
      bn: {
        topicTitle: 'Variables, Memory ও ক্রমিক Execution',
        whatWeLearn: 'আজ আমরা শিখব কীভাবে মেমোরিতে variable তৈরি হয় এবং কোড লাইন বাই লাইন চলে।',
        problemStatement: 'মেমোরিতে মান সংরক্ষণ করে হিসাব সম্পন্ন করা এবং ফলাফল প্রদর্শন করা।',
        planSteps: [
          'মেমোরিতে variable তৈরি করে প্রাথমিক মান রাখব।',
          'প্রয়োজনীয় গাণিতিক হিসাব সম্পন্ন করব।',
          'শেষে ফলাফল স্ক্রিনে প্রিন্ট করব।',
        ],
        mainGoal: `সঠিকভাবে হিসাব করে ${out} আউটপুট পাওয়া।`,
        concepts: [
          { term: 'Variable', def: 'মেমোরিতে ডেটা রাখার নামযুক্ত ঘর।' },
          { term: 'Assignment (=)', def: 'ভেরিয়েবলে মান জমা রাখা।' },
        ],
        narrationScript: `আজ আমরা শিখব কীভাবে মেমোরিতে variable কাজ করে। আমরা ধাপে ধাপে মান জমা রাখব, হিসাব করব, আর শেষে আমাদের ফলাফল হবে ${out}। চলো শুরু করি!`,
      },
      hi: {
        topicTitle: 'Variables और क्रमिक निष्पादन',
        whatWeLearn: 'आज हम सीखेंगे कि मेमोरी में variable कैसे बनते हैं और कोड लाइन-दर-लाइन कैसे चलता है।',
        problemStatement: 'मेमोरी में मान स्टोर करना, गणना करना और आउटपुट दिखाना।',
        planSteps: ['variable बनाएंगे।', 'गणना करके परिणाम प्रिंट करेंगे।'],
        mainGoal: `सही आउटपुट ${out} प्राप्त करना।`,
        concepts: [{ term: 'Variable', def: 'मेमोरी में मान रखने का नामित स्थान।' }],
        narrationScript: `आज हम सीखेंगे कि variable मेमोरी में कैसे काम करते हैं और हमारा अंतिम परिणाम ${out} कैसे आता है।`,
      },
    },
  };

  const entry = (catalog[topic] && catalog[topic][lang]) || catalog[topic]?.en || catalog.basics.en;
  return {
    topic,
    expectedOutput: out,
    ...entry,
  };
}
