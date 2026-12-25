/**
 * 13-Point Comprehensive Educational Explanation Generator.
 * Produces structured, beginner-friendly teacher explanations derived
 * strictly from the parsed AST and deterministic execution trace.
 */

export function generateFullTutorialReport(trace, lang = 'en') {
  if (!trace || !trace.ok || !trace.steps?.length) {
    return null;
  }

  const { ast, steps, finalOutput, timeComplexity, spaceComplexity, memoryBytes, maxDepth, hasHeap } = trace;
  const fnNames = Object.keys(ast?.functions || {});
  const varNames = Object.keys(trace.finalVariables || {});
  const hasLoops = steps.some((s) => s.operation === 'loop');
  const hasConds = steps.some((s) => s.operation === 'condition');
  const hasPtrs = steps.some((s) => ['pointer_link', 'deref_write', 'heap_alloc'].includes(s.operation));

  if (lang === 'bn') {
    return [
      {
        num: 1,
        title: 'কোডটি কী করে',
        body: `এই ${trace.languageId.toUpperCase()} প্রোগ্রামটি মোট ${steps.length}টি ধাপে নির্বাহ হয় এবং ${varNames.join(', ') || 'ভেরিয়েবল'} ব্যবহার করে ফলাফল "${finalOutput}" তৈরি করে।`,
      },
      {
        num: 2,
        title: 'কোন সমস্যাটি সমাধান করে',
        body: hasHeap
          ? 'এটি ডাইনামিক হিপ মেমোরি ও পয়েন্টার লিঙ্ক ব্যবহার করে ডেটা সংরক্ষণ ও ট্রাভার্সাল দেখায়।'
          : maxDepth > 1
            ? 'এটি রিকার্সিভ ফাংশন কলের মাধ্যমে একটি বড় সমস্যাকে ছোট ধাপে ভেঙে সমাধান করে।'
            : hasLoops
              ? 'এটি লুপ ব্যবহার করে পুনরাবৃত্তিমূলক গণনা স্বয়ংক্রিয়ভাবে সম্পন্ন করে।'
              : 'এটি মেমোরিতে ডেটা সংরক্ষণ, হিসাব এবং আউটপুট প্রদর্শনের মূল প্রক্রিয়া শেখায়।',
      },
      {
        num: 3,
        title: 'প্রতিটি ফাংশনের কাজ',
        body: fnNames.length
          ? `প্রোগ্রামে ${fnNames.join(', ')} ফাংশন রয়েছে। প্রতিটি ফাংশন কল হলে কল-স্ট্যাকে একটি নতুন ফ্রেম তৈরি হয়।`
          : 'কোডটি সরাসরি গ্লোবাল স্কোপে ওপর থেকে নিচে নির্বাহ হয়।',
      },
      {
        num: 4,
        title: 'গুরুত্বপূর্ণ লাইনগুলোর অর্থ',
        body: steps.slice(0, 5).map((s) => `লাইন ${s.lineNumber}: "${s.codeLine}"`).join(' | '),
      },
      {
        num: 5,
        title: 'কিভাবে এক্সিকিউশন শুরু হয়',
        body: fnNames.includes('main')
          ? 'প্রোগ্রামটি main() ফাংশন থেকে শুরু হয় এবং স্ট্যাক ফ্রেম তৈরি করে।'
          : 'প্রোগ্রামটি প্রথম কার্যকর লাইন থেকে ধাপে ধাপে শুরু হয়।',
      },
      {
        num: 6,
        title: 'ভেরিয়েবল কিভাবে ইনিশিয়ালাইজ হয়',
        body: `স্ট্যাক মেমোরিতে ${varNames.join(', ') || 'ভেরিয়েবলগুলো'} তৈরি হয়ে প্রাথমিক মান গ্রহণ করে।`,
      },
      {
        num: 7,
        title: 'মেমোরি অ্যালোকেশন',
        body: `মোট আনুমানিক ${memoryBytes} বাইট মেমোরি ব্যবহৃত হয়েছে${hasHeap ? ' (স্ট্যাক এবং হিপ উভয় অংশেই)' : ' (স্ট্যাক ফ্রেমে)'}।`,
      },
      {
        num: 8,
        title: 'লুপ ও শর্তের কাজ',
        body: hasLoops || hasConds
          ? 'লুপ ও শর্ত যাচাইয়ের মাধ্যমে প্রোগ্রামটি নির্ধারণ করে কোন ব্লক কতবার চলবে।'
          : 'এই কোডে কোনো লুপ বা শর্ত নেই; প্রতিটি লাইন ক্রমানুসারে চলে।',
      },
      {
        num: 9,
        title: 'মান কিভাবে পরিবর্তিত হয়',
        body: `প্রতিটি অ্যাসাইনমেন্ট বা অপারেশনের সাথে মেমোরি ব্লকের মান রিয়েল-টাইমে আপডেট হয়।`,
      },
      {
        num: 10,
        title: 'ফাংশন কল ও রিটার্ন',
        body: maxDepth > 1
          ? `সর্বোচ্চ রিকার্সন গভীরতা ${maxDepth}। প্রতিটি রিটার্নের পর স্ট্যাক ফ্রেম মুক্ত হয়।`
          : 'রিটার্ন স্টেটমেন্ট প্রোগ্রামের ফলাফল ফিরিয়ে দিয়ে ফ্রেম শেষ করে।',
      },
      {
        num: 11,
        title: 'চূড়ান্ত আউটপুট যেভাবে আসে',
        body: `সব ধাপ শেষে আউটপুট হিসেবে "${finalOutput}" পাওয়া যায়।`,
      },
      {
        num: 12,
        title: 'টাইম ও স্পেস কমপ্লেক্সিটি',
        body: `Time Complexity: ${timeComplexity}, Space Complexity: ${spaceComplexity}।`,
      },
      {
        num: 13,
        title: 'সম্ভাব্য বাগ ও এজ কেস',
        body: hasPtrs
          ? 'পয়েন্টার NULL হলে ডিরেফারেন্স করলে বা free() না করলে মেমোরি লিক হতে পারে।'
          : maxDepth > 1
            ? 'রিকার্সনে বেস-কেস না থাকলে Stack Overflow হতে পারে।'
            : 'অপ্রত্যাশিত ইনপুট টাইপ বা সীমাহীন লুপ এড়াতে ভেরিয়েবল সীমা পরীক্ষা করা উচিত।',
      },
    ];
  }

  if (lang === 'hi') {
    return [
      {
        num: 1,
        title: 'यह कोड क्या करता है',
        body: `यह ${trace.languageId.toUpperCase()} प्रोग्राम ${steps.length} चरणों में चलता है और ${varNames.join(', ') || 'वेरिएबल्स'} का उपयोग करके "${finalOutput}" आउटपुट देता है।`,
      },
      {
        num: 2,
        title: 'यह कौन-सी समस्या हल करता है',
        body: hasHeap
          ? 'यह डायनामिक हीप मेमोरी और पॉइंटर लिंक के माध्यम से डेटा संरचनाओं को समझाता है।'
          : maxDepth > 1
            ? 'यह रिकर्शन के द्वारा एक बड़ी समस्या को छोटे उप-प्रश्नों में विभाजित करता है।'
            : 'यह मेमोरी आवंटन, गणना और आउटपुट की मूल प्रक्रिया को दर्शाता है।',
      },
      {
        num: 3,
        title: 'प्रत्येक फ़ंक्शन का कार्य',
        body: fnNames.length
          ? `प्रोग्राम में ${fnNames.join(', ')} फ़ंक्शन हैं। कॉल होने पर हर फ़ंक्शन के लिए कॉल-स्टैक में नया फ्रेम बनता है।`
          : 'कोड ग्लोबल स्कोप में ऊपर से नीचे की ओर चलता है।',
      },
      {
        num: 4,
        title: 'महत्वपूर्ण लाइनों का अर्थ',
        body: steps.slice(0, 5).map((s) => `लाइन ${s.lineNumber}: "${s.codeLine}"`).join(' | '),
      },
      {
        num: 5,
        title: 'निष्पादन कैसे शुरू होता है',
        body: fnNames.includes('main')
          ? 'निष्पादन main() फ़ंक्शन से शुरू होता है और पहला स्टैक फ्रेम बनता है।'
          : 'निष्पादन पहली सक्रिय लाइन से क्रमिक रूप से शुरू होता है।',
      },
      {
        num: 6,
        title: 'वेरिएबल कैसे इनिशियलाइज़ होते हैं',
        body: `स्टैक मेमोरी में ${varNames.join(', ') || 'वेरिएबल्स'} बनाए जाते हैं और प्रारंभिक मान स्टोर किए जाते हैं।`,
      },
      {
        num: 7,
        title: 'मेमोरी आवंटन',
        body: `कुल लगभग ${memoryBytes} बाइट्स मेमोरी उपयोग हुई है${hasHeap ? ' (स्टैक और हीप दोनों में)' : ' (स्टैक फ्रेम में)'}।`,
      },
      {
        num: 8,
        title: 'लूप और कंडीशन का निष्पादन',
        body: hasLoops || hasConds
          ? 'लूप और शर्तें यह तय करती हैं कि कोड का कौन-सा हिस्सा कितनी बार चलेगा।'
          : 'इसमें कोई लूप या शर्त नहीं है; सभी कथन एक के बाद एक चलते हैं।',
      },
      {
        num: 9,
        title: 'मान कैसे बदलते हैं',
        body: 'हर असाइनमेंट और ऑपरेशन के साथ मेमोरी ब्लॉक के मान अपडेट होते हैं।',
      },
      {
        num: 10,
        title: 'फ़ंक्शन कॉल और रिटर्न',
        body: maxDepth > 1
          ? `अधिकतम रिकर्शन गहराई ${maxDepth} है। रिटर्न होने पर स्टैक फ्रेम हट जाता है।`
          : 'रिटर्न स्टेटमेंट परिणाम वापस करके निष्पादन समाप्त करता है।',
      },
      {
        num: 11,
        title: 'अंतिम आउटपुट कैसे मिलता है',
        body: `सभी चरण पूरे होने पर अंतिम आउटपुट "${finalOutput}" प्राप्त होता है।`,
      },
      {
        num: 12,
        title: 'टाइम और स्पेस कॉम्प्लेक्सिटी',
        body: `Time Complexity: ${timeComplexity}, Space Complexity: ${spaceComplexity}।`,
      },
      {
        num: 13,
        title: 'संभावित बग्स और एज केस',
        body: hasPtrs
          ? 'NULL पॉइंटर को डीरेफरेंस करने या मेमोरी free न करने से बचना चाहिए।'
          : 'अनंत लूप या बेस-केस की कमी से बचने के लिए सीमाओं की जांच आवश्यक है।',
      },
    ];
  }

  // English
  return [
    {
      num: 1,
      title: 'What the Code Does',
      body: `This ${trace.languageId.toUpperCase()} program executes in ${steps.length} traced steps using ${varNames.join(', ') || 'variables'} and produces "${finalOutput}".`,
    },
    {
      num: 2,
      title: 'Problem It Solves',
      body: hasHeap
        ? 'Demonstrates dynamic heap allocation, pointer linking, and structured node traversal.'
        : maxDepth > 1
          ? 'Solves a problem by breaking it into smaller recursive subproblems on the call stack.'
          : hasLoops
            ? 'Automates repetitive computation across iterations using a loop.'
            : 'Demonstrates how values are stored in memory, processed, and output.',
    },
    {
      num: 3,
      title: 'What Each Function Does',
      body: fnNames.length
        ? `Defined functions: ${fnNames.join(', ')}. Each invocation pushes a dedicated stack frame onto the Call Stack.`
        : 'Runs sequentially in the global execution frame from top to bottom.',
    },
    {
      num: 4,
      title: 'Line-by-Line Meaning',
      body: steps.slice(0, 5).map((s) => `Line ${s.lineNumber}: "${s.codeLine}"`).join(' | '),
    },
    {
      num: 5,
      title: 'How Execution Begins',
      body: fnNames.includes('main')
        ? 'Execution enters at main(), allocating the primary stack frame.'
        : 'Execution starts at the first executable statement.',
    },
    {
      num: 6,
      title: 'How Variables Are Initialized',
      body: `Variables (${varNames.join(', ') || 'none'}) are bound to stack addresses starting at 0x1000.`,
    },
    {
      num: 7,
      title: 'Memory Allocation',
      body: `Total tracked memory: ~${memoryBytes} bytes${hasHeap ? ' across Stack frames and Heap nodes (0x2000+)' : ' inside Stack frames'}.`,
    },
    {
      num: 8,
      title: 'Loops & Conditional Execution',
      body: hasLoops || hasConds
        ? 'Control-flow statements evaluate conditions at runtime and route execution accordingly.'
        : 'No branches or loops are present; execution flows linearly.',
    },
    {
      num: 9,
      title: 'How Values Change',
      body: 'Each assignment, arithmetic operation, or pointer write updates the corresponding memory cell in real time.',
    },
    {
      num: 10,
      title: 'Function Calls & Returns',
      body: maxDepth > 1
        ? `Reached recursion depth ${maxDepth}. Each return pops its frame and passes the computed value back to the caller.`
        : 'The return statement completes the frame and hands control back.',
    },
    {
      num: 11,
      title: 'Why It Reaches Final Output',
      body: `After all traced operations complete, the output stream records "${finalOutput}".`,
    },
    {
      num: 12,
      title: 'Time & Space Complexity',
      body: `Time Complexity: ${timeComplexity} | Space Complexity: ${spaceComplexity}.`,
    },
    {
      num: 13,
      title: 'Possible Bugs & Edge Cases',
      body: hasPtrs
        ? 'Watch out for dereferencing NULL pointers or forgetting to free heap-allocated nodes.'
        : maxDepth > 1
          ? 'Missing or unreachable base cases in recursion can cause a Stack Overflow.'
          : 'Check for integer overflow or out-of-bounds array indexing on larger inputs.',
    },
  ];
}
