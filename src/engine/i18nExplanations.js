/**
 * Multilingual Teacher Explanation Engine for CodeVision.
 * Produces warm, conversational, detailed teacher explanations in
 * English (en), Bengali (bn), and Hindi (hi), explaining:
 * - What is happening
 * - Why it is happening
 * - Which variable(s) changed (before -> after)
 */

export const LANGUAGES = [
  { id: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧', speechLang: 'en-US' },
  { id: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', flag: '🇧🇩', speechLang: 'bn-IN' },
  { id: 'hi', label: 'Hindi', nativeLabel: 'हिंदी', flag: '🇮🇳', speechLang: 'hi-IN' },
];

export const UI_TEXT = {
  en: {
    codeEditor: 'Code Editor',
    clear: 'Clear',
    load: 'Load',
    languageDetected: 'Language Detected',
    explanationLanguage: 'Explanation Language:',
    generateBtn: 'Generate Visualization',
    viewAuto: 'Video Stage',
    view3d: '3D View',
    view2d: 'Memory Map',
    codeFlow: 'Code Flow',
    explanation: 'Teacher Explanation',
    fullGuide: '13-Point Guide',
    exportVideo: 'Export Video',
    exporting: 'Recording...',
    variables: 'Variables',
    output: 'Output',
    timeComplexity: 'Time Complexity',
    spaceComplexity: 'Space Complexity',
    memoryUsage: 'Memory Usage',
    tipText: 'Tip: Try Sorting, Pointers, Linked Lists, or Recursion!',
    readyToRun: 'Click Play or Generate Visualization to watch the tutorial.',
    bytes: 'bytes',
    noOutputYet: 'Pending output...',
    voiceTeacher: 'Female Teacher Voice',
    previewVoice: 'Preview',
  },
  bn: {
    codeEditor: 'কোড এডিটর',
    clear: 'মুছুন',
    load: 'লোড',
    languageDetected: 'শনাক্তকৃত ভাষা',
    explanationLanguage: 'ব্যাখ্যার ভাষা:',
    generateBtn: 'ভিজ্যুয়ালাইজেশন তৈরি করুন',
    viewAuto: 'ভিডিও স্টেজ',
    view3d: '৩ডি ভিউ',
    view2d: 'মেমোরি ম্যাপ',
    codeFlow: 'কোড ফ্লো',
    explanation: 'শিক্ষকের ব্যাখ্যা',
    fullGuide: 'সম্পূর্ণ গাইড',
    exportVideo: 'ভিডিও এক্সপোর্ট',
    exporting: 'রেকর্ডিং...',
    variables: 'ভেরিয়েবল',
    output: 'আউটপুট',
    timeComplexity: 'টাইম কমপ্লেক্সিটি',
    spaceComplexity: 'স্পেস কমপ্লেক্সিটি',
    memoryUsage: 'মেমোরি ব্যবহার',
    tipText: 'টিপ: সর্টিং, পয়েন্টার, লিঙ্কড লিস্ট বা রিকার্সন চেষ্টা করে দেখো!',
    readyToRun: 'টিউটোরিয়াল দেখতে Play বা Generate Visualization চাপুন।',
    bytes: 'বাইট',
    noOutputYet: 'আউটপুট অপেক্ষমাণ...',
    voiceTeacher: 'শিক্ষিকার কণ্ঠস্বর',
    previewVoice: 'শুনুন',
  },
  hi: {
    codeEditor: 'कोड एडिटर',
    clear: 'साफ़ करें',
    load: 'लोड करें',
    languageDetected: 'पहचानी गई भाषा',
    explanationLanguage: 'व्याख्या की भाषा:',
    generateBtn: 'विज़ुअलाइज़ेशन बनाएं',
    viewAuto: 'वीडियो स्टेज',
    view3d: '3D व्यू',
    view2d: 'मेमोरी मैप',
    codeFlow: 'कोड फ़्लो',
    explanation: 'शिक्षक की व्याख्या',
    fullGuide: 'पूर्ण गाइड',
    exportVideo: 'वीडियो एक्सपोर्ट',
    exporting: 'रिकॉर्डिंग...',
    variables: 'वेरिएबल्स',
    output: 'आउटपुट',
    timeComplexity: 'टाइम कॉम्प्लेक्सिटी',
    spaceComplexity: 'स्पेस कॉम्प्लेक्सिटी',
    memoryUsage: 'मेमोरी उपयोग',
    tipText: 'सुझाव: सॉर्टिंग, पॉइंटर्स, लिंक्ड लिस्ट या रिकर्शन आज़माएं!',
    readyToRun: 'ट्यूटोरियल देखने के लिए Play या Generate Visualization दबाएं।',
    bytes: 'बाइट्स',
    noOutputYet: 'आउटपुट की प्रतीक्षा...',
    voiceTeacher: 'शिक्षिका की आवाज़',
    previewVoice: 'सुनें',
  },
};

function opPhrase(op, lang) {
  const map = {
    '+': { en: 'added together', bn: 'একসাথে যোগ করা হচ্ছে', hi: 'आपस में जोड़ा जा रहा है' },
    '-': { en: 'subtracted', bn: 'বিয়োগ করা হচ্ছে', hi: 'घटाया जा रहा है' },
    '*': { en: 'multiplied', bn: 'গুণ করা হচ্ছে', hi: 'गुणा किया जा रहा है' },
    '/': { en: 'divided', bn: 'ভাগ করা হচ্ছে', hi: 'भाग दिया जा रहा है' },
    '%': { en: 'modulo divided', bn: 'ভাগশেষ বের করা হচ্ছে', hi: 'शेषफल निकाला जा रहा है' },
  };
  return (map[op] && map[op][lang]) || (lang === 'bn' ? 'হিসাব করা হচ্ছে' : lang === 'hi' ? 'गणना की जा रही है' : 'computed');
}

export function getLocalizedStepText(step, lang = 'en') {
  if (!step) {
    return {
      title: UI_TEXT[lang]?.readyToRun || UI_TEXT.en.readyToRun,
      detail: '',
      subtitle: '',
      narration: '',
      visualEvent: '',
    };
  }

  const { operation, targetVar, resultValue, operands, operator, stepIndex, variablesBefore = {} } = step;
  const isFirst = stepIndex === 0;
  const prevVal = targetVar ? variablesBefore[targetVar] : undefined;
  const hasPrev = prevVal !== undefined;

  if (operation === 'assign') {
    if (lang === 'bn') {
      const intro = isFirst ? 'চলো শুরু করি!' : 'এবার পরের লাইনে যাই।';
      return {
        title: `${targetVar} ভেরিয়েবলে ${resultValue} রাখা হলো`,
        detail: hasPrev
          ? `এখানে ${targetVar} এর আগের মান ${prevVal} ছিল, এখন তা বদলে ${resultValue} করা হলো যাতে পরের ধাপে ব্যবহার করা যায়।`
          : `কম্পিউটারের মেমোরিতে ${targetVar} নামে একটি নতুন জায়গা তৈরি হলো এবং তার ভেতরে ${resultValue} মানটি রাখা হলো।`,
        subtitle: `${targetVar} মেমোরি ব্লকে ${resultValue} সংরক্ষণ করা হলো`,
        narration: `${intro} এই লাইনে আমরা ${targetVar} নামের একটি variable নিচ্ছি এবং মেমোরিতে তার ভেতরে ${resultValue} রাখছি।`,
        visualEvent: `মেমোরি ব্লক "${targetVar}" তৈরি`,
      };
    }
    if (lang === 'hi') {
      const intro = isFirst ? 'चलिए शुरू करते हैं!' : 'अब अगली लाइन देखते हैं।';
      return {
        title: `वेरिएबल ${targetVar} में ${resultValue} रखा गया`,
        detail: hasPrev
          ? `पहले ${targetVar} का मान ${prevVal} था, अब इसे बदलकर ${resultValue} कर दिया गया है ताकि आगे के स्टेप्स में उपयोग हो सके।`
          : `मेमोरी में ${targetVar} नाम का एक नया ब्लॉक बनाया गया और उसमें ${resultValue} मान स्टोर किया गया।`,
        subtitle: `${targetVar} मेमोरी ब्लॉक में ${resultValue} स्टोर हुआ`,
        narration: `${intro} इस लाइन में हम ${targetVar} नाम का एक variable बना रहे हैं और मेमोरी में उसके अंदर ${resultValue} रख रहे हैं।`,
        visualEvent: `मेमोरी ब्लॉक "${targetVar}" बना`,
      };
    }
    const intro = isFirst ? "Let's start!" : 'Moving to the next line.';
    return {
      title: `Store ${resultValue} in ${targetVar}`,
      detail: hasPrev
        ? `Variable ${targetVar} held ${prevVal} before this line, and now updates to ${resultValue} for upcoming calculations.`
        : `A new memory block named ${targetVar} is allocated on the stack and initialized with ${resultValue}.`,
      subtitle: `Allocated ${targetVar} = ${resultValue} in memory`,
      narration: `${intro} Here we create the variable ${targetVar} in memory and store the value ${resultValue} inside it.`,
      visualEvent: `Allocate "${targetVar}"`,
    };
  }

  if (operation === 'binary_op') {
    const leftName = operands[0]?.name ?? 'left';
    const rightName = operands[1]?.name ?? 'right';
    const leftVal = operands[0]?.value ?? '';
    const rightVal = operands[1]?.value ?? '';

    if (lang === 'bn') {
      return {
        title: `${leftName} ও ${rightName} থেকে ${targetVar} = ${resultValue}`,
        detail: `${leftName} (${leftVal}) এবং ${rightName} (${rightVal}) এর মান ${opPhrase(operator, 'bn')}। ফলে ${targetVar} এর মান ${hasPrev ? `${prevVal} থেকে ` : ''}${resultValue} হয়ে গেল।`,
        subtitle: `${leftVal} ${operator} ${rightVal} = ${resultValue} → ${targetVar}`,
        narration: `এবার দেখো, ${leftName} এর মান ${leftVal} আর ${rightName} এর মান ${rightVal} ${opPhrase(operator, 'bn')}। তাই নতুন ফলাফল ${resultValue} সরাসরি ${targetVar} এর মধ্যে চলে এলো।`,
        visualEvent: `${leftName} ${operator} ${rightName} → ${targetVar}`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `${leftName} और ${rightName} से ${targetVar} = ${resultValue}`,
        detail: `${leftName} (${leftVal}) और ${rightName} (${rightVal}) को ${opPhrase(operator, 'hi')}। इससे ${targetVar} का मान ${hasPrev ? `${prevVal} से बदलकर ` : ''}${resultValue} हो गया।`,
        subtitle: `${leftVal} ${operator} ${rightVal} = ${resultValue} → ${targetVar}`,
        narration: `अब देखिए, ${leftName} का मान ${leftVal} और ${rightName} का मान ${rightVal} ${opPhrase(operator, 'hi')}। इसलिए नया परिणाम ${resultValue} अब ${targetVar} में स्टोर हो गया है।`,
        visualEvent: `${leftName} ${operator} ${rightName} → ${targetVar}`,
      };
    }
    return {
      title: `Compute ${targetVar} = ${leftVal} ${operator} ${rightVal}`,
      detail: `The values of ${leftName} (${leftVal}) and ${rightName} (${rightVal}) are ${opPhrase(operator, 'en')}. As a result, ${targetVar} ${hasPrev ? `changes from ${prevVal} to` : 'becomes'} ${resultValue}.`,
      subtitle: `${leftVal} ${operator} ${rightVal} = ${resultValue} → ${targetVar}`,
      narration: `Now look closely: ${leftName} has ${leftVal} and ${rightName} has ${rightVal}. When they are ${opPhrase(operator, 'en')}, we get ${resultValue}, which is saved into ${targetVar}.`,
      visualEvent: `${leftName} ${operator} ${rightName} → ${targetVar}`,
    };
  }

  if (operation === 'array_alloc' || operation === 'array_update') {
    if (lang === 'bn') {
      return {
        title: `অ্যারে ${targetVar} আপডেট: ${resultValue}`,
        detail: `মেমোরিতে পাশাপাশি ঘরে অ্যারে ${targetVar} এর মান ${resultValue} রাখা হয়েছে যাতে ইনডেক্স দিয়ে সহজেই পড়া যায়।`,
        subtitle: `অ্যারে ${targetVar} = ${resultValue}`,
        narration: `এখানে আমরা ${targetVar} নামের array তে পাশাপাশি ঘর তৈরি করে ${resultValue} মানগুলো রাখছি।`,
        visualEvent: `অ্যারে (${targetVar})`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `ऐरे ${targetVar} अपडेट: ${resultValue}`,
        detail: `मेमोरी में लगातार खानों में ऐरे ${targetVar} का मान ${resultValue} रखा गया है ताकि इंडेक्स से तुरंत पढ़ा जा सके।`,
        subtitle: `ऐरे ${targetVar} = ${resultValue}`,
        narration: `यहां हम ${targetVar} नाम के array में लगातार ब्लॉक बनाकर ${resultValue} मान रख रहे हैं।`,
        visualEvent: `ऐरे (${targetVar})`,
      };
    }
    return {
      title: `Array ${targetVar} → ${resultValue}`,
      detail: `Contiguous indexed memory cells are updated for ${targetVar} with ${resultValue}.`,
      subtitle: `Array ${targetVar} = ${resultValue}`,
      narration: `Here we store ${resultValue} in contiguous indexed cells for the array ${targetVar}.`,
      visualEvent: `Array (${targetVar})`,
    };
  }

  if (operation === 'include') {
    if (lang === 'bn') {
      return {
        title: `হেডার ফাইল যুক্ত করা (${targetVar})`,
        detail: `${targetVar} লাইনটি প্রোগ্রামে প্রয়োজনীয় বিল্ট-ইন ফাংশন এবং ডাটা টাইপ (যেমন printf বা bool) ব্যবহারের সুবিধা দেয়।`,
        subtitle: `হেডার লোড: ${targetVar}`,
        narration: `প্রথমেই ${targetVar} যুক্ত করা হয়েছে, যাতে আমরা প্রোগ্রামে প্রয়োজনীয় বিল্ট-ইন সুবিধাগুলো ব্যবহার করতে পারি।`,
        visualEvent: `হেডার সেটআপ`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `हेडर फ़ाइल जोड़ना (${targetVar})`,
        detail: `${targetVar} लाइन प्रोग्राम में ज़रूरी बिल्ट-इन फ़ंक्शन और डेटा टाइप उपयोग करने की सुविधा देती है।`,
        subtitle: `हेडर लोड: ${targetVar}`,
        narration: `सबसे पहले ${targetVar} जोड़ा गया है ताकि हम प्रोग्राम में ज़रूरी बिल्ट-इन सुविधाएं इस्तेमाल कर सकें।`,
        visualEvent: `हेडर सेटअप`,
      };
    }
    return {
      title: `Include Header (${targetVar})`,
      detail: `${targetVar} imports standard library declarations needed by the program.`,
      subtitle: `Header loaded: ${targetVar}`,
      narration: `First, ${targetVar} is included so the program can use standard library features.`,
      visualEvent: `Header Setup`,
    };
  }

  if (operation === 'matrix_alloc' || operation === 'matrix_set') {
    if (lang === 'bn') {
      return {
        title: operation === 'matrix_alloc' ? `DP টেবিল ${targetVar} তৈরি (${resultValue})` : `টেবিল আপডেট: ${targetVar} = ${resultValue}`,
        detail:
          operation === 'matrix_alloc'
            ? `সাব-প্রবলেমের উত্তর সংরক্ষণের জন্য মেমোরিতে ${targetVar} নামের একটি ${resultValue} 2D টেবিল তৈরি করা হয়েছে।`
            : `গণনার পর ${targetVar}-এর ঘরে ${resultValue} সংরক্ষণ করা হয়েছে, যা পরের ধাপের সিদ্ধান্ত নিতে সাহায্য করবে।`,
        subtitle: `${targetVar} = ${resultValue}`,
        narration:
          operation === 'matrix_alloc'
            ? `এখানে ${targetVar} নামের একটি ${resultValue} টেবিল তৈরি করা হয়েছে, যেখানে প্রতিটি ধাপের উত্তর জমা থাকবে।`
            : `এবার ${targetVar}-এর ঘরে ${resultValue} রাখা হলো।`,
        visualEvent: `DP টেবিল (${targetVar})`,
      };
    }
    if (lang === 'hi') {
      return {
        title: operation === 'matrix_alloc' ? `DP टेबल ${targetVar} बनाना (${resultValue})` : `टेबल अपडेट: ${targetVar} = ${resultValue}`,
        detail:
          operation === 'matrix_alloc'
            ? `सब-प्रॉब्लम के परिणाम सहेजने के लिए मेमोरी में ${targetVar} नाम की ${resultValue} 2D टेबल बनाई गई है।`
            : `गणना के बाद ${targetVar} में ${resultValue} स्टोर किया गया है।`,
        subtitle: `${targetVar} = ${resultValue}`,
        narration:
          operation === 'matrix_alloc'
            ? `यहां ${targetVar} नाम की ${resultValue} टेबल बनाई गई है जिसमें हर स्टेप का उत्तर सेव रहेगा।`
            : `अब ${targetVar} में ${resultValue} रखा गया है।`,
        visualEvent: `DP टेबल (${targetVar})`,
      };
    }
    return {
      title: operation === 'matrix_alloc' ? `Allocate Table ${targetVar} (${resultValue})` : `Update ${targetVar} = ${resultValue}`,
      detail:
        operation === 'matrix_alloc'
          ? `Allocates a 2D table ${targetVar} (${resultValue}) in memory to store subproblem results.`
          : `Stores ${resultValue} into ${targetVar} based on previously computed table values.`,
      subtitle: `${targetVar} = ${resultValue}`,
      narration:
        operation === 'matrix_alloc'
          ? `Here we allocate a ${resultValue} table named ${targetVar} to store intermediate results.`
          : `Now we store ${resultValue} in ${targetVar}.`,
      visualEvent: `Table (${targetVar})`,
    };
  }

  if (operation === 'heap_alloc' || operation === 'heap_write' || operation === 'heap_free') {
    if (lang === 'bn') {
      return {
        title: `হিপ মেমোরিতে নোড ${targetVar}`,
        detail: `ডাইনামিক হিপ মেমোরিতে ${targetVar} নোডটি তৈরি বা আপডেট করা হয়েছে এবং এর মান এখন ${resultValue}।`,
        subtitle: `হিপ নোড: ${targetVar} → ${resultValue}`,
        narration: `এবার heap memory-তে ${targetVar} নামের একটি নতুন node তৈরি হচ্ছে এবং এর ভেতরে ${resultValue} রাখা হচ্ছে।`,
        visualEvent: `হিপ নোড (${targetVar})`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `हीप मेमोरी में नोड ${targetVar}`,
        detail: `डायनामिक हीप मेमोरी में ${targetVar} नोड बनाया या अपडेट किया गया है और इसका मान ${resultValue} है।`,
        subtitle: `हीप नोड: ${targetVar} → ${resultValue}`,
        narration: `अब heap memory में ${targetVar} नाम का एक नया node बन रहा है और इसमें ${resultValue} रखा जा रहा है।`,
        visualEvent: `हीप नोड (${targetVar})`,
      };
    }
    return {
      title: `Heap Node ${targetVar} (${resultValue})`,
      detail: `Dynamic heap memory allocates or updates node ${targetVar} with ${resultValue}.`,
      subtitle: `Heap Node: ${targetVar} → ${resultValue}`,
      narration: `In heap memory, we allocate or update node ${targetVar} with ${resultValue}.`,
      visualEvent: `Heap (${targetVar})`,
    };
  }

  if (operation === 'pointer_link' || operation === 'deref_write') {
    if (lang === 'bn') {
      return {
        title: `পয়েন্টার ${targetVar} → ${resultValue}`,
        detail: `পয়েন্টার ${targetVar} এখন সরাসরি মেমোরির ${resultValue} ঠিকানার সাথে সংযুক্ত হয়েছে।`,
        subtitle: `পয়েন্টার সংযোগ: ${targetVar} → ${resultValue}`,
        narration: `দেখো, এখন pointer ${targetVar} মেমোরির ${resultValue} ঠিকানার দিকে নির্দেশ করছে।`,
        visualEvent: `পয়েন্টার লিঙ্ক`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `पॉइंटर ${targetVar} → ${resultValue}`,
        detail: `पॉइंटर ${targetVar} अब सीधे मेमोरी के ${resultValue} पते से जुड़ गया है।`,
        subtitle: `पॉइंटर लिंक: ${targetVar} → ${resultValue}`,
        narration: `देखिए, अब pointer ${targetVar} मेमोरी के ${resultValue} पते की ओर इशारा कर रहा है।`,
        visualEvent: `पॉइंटर लिंक`,
      };
    }
    return {
      title: `Pointer ${targetVar} → ${resultValue}`,
      detail: `Pointer ${targetVar} now references memory address ${resultValue}.`,
      subtitle: `Pointer link: ${targetVar} → ${resultValue}`,
      narration: `Now pointer ${targetVar} points directly to memory address ${resultValue}.`,
      visualEvent: `Pointer link`,
    };
  }

  if (operation === 'call_push') {
    if (lang === 'bn') {
      return {
        title: `কল-স্ট্যাকে নতুন ফ্রেম ${targetVar}`,
        detail: `ফাংশন কল হওয়ার কারণে কল-স্ট্যাকের ওপরে ${targetVar} এর জন্য আলাদা মেমোরি ফ্রেম তৈরি হলো।`,
        subtitle: `স্ট্যাক পুশ: ${targetVar} (${resultValue})`,
        narration: `নতুন ফাংশন কল হয়েছে, তাই call stack-এ ${targetVar} এর জন্য একটি নতুন frame যোগ হলো।`,
        visualEvent: `স্ট্যাক পুশ (${resultValue})`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `कॉल-स्टैक में नया फ्रेम ${targetVar}`,
        detail: `फ़ंक्शन कॉल होने पर कॉल-स्टैक के ऊपर ${targetVar} के लिए एक नया मेमोरी फ्रेम बन गया है।`,
        subtitle: `स्टैक पुश: ${targetVar} (${resultValue})`,
        narration: `नया फ़ंक्शन कॉल हुआ है, इसलिए call stack पर ${targetVar} का नया frame जुड़ गया है।`,
        visualEvent: `स्टैक पुश (${resultValue})`,
      };
    }
    return {
      title: `Push Stack Frame ${targetVar}`,
      detail: `Calling ${targetVar} pushes a new isolated frame onto the Call Stack (${resultValue}).`,
      subtitle: `Stack Push: ${targetVar} (${resultValue})`,
      narration: `Because a function is called, a new stack frame for ${targetVar} is pushed onto the call stack.`,
      visualEvent: `Stack Push (${resultValue})`,
    };
  }

  if (operation === 'loop_init') {
    if (lang === 'bn') {
      return {
        title: `লুপ শুরু: ${targetVar} = ${resultValue}`,
        detail: `লুপ শুরু করার জন্য প্রথমে ${targetVar} ভেরিয়েবলের মান ${resultValue} নির্ধারণ করা হলো। এরপর লুপের শর্ত পরীক্ষা করা হবে।`,
        subtitle: `লুপ ইনিশিয়ালাইজ: ${targetVar} = ${resultValue}`,
        narration: `এবার লুপটা শুরু হচ্ছে, তাই প্রথমেই ${targetVar}-এর মান ${resultValue} রাখা হলো।`,
        visualEvent: `লুপ ইনিশিয়ালাইজ`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `लूप प्रारंभ: ${targetVar} = ${resultValue}`,
        detail: `लूप शुरू करने के लिए पहले ${targetVar} का मान ${resultValue} सेट किया गया है। अब शर्त की जांच होगी।`,
        subtitle: `लूप इनिशियलाइज़: ${targetVar} = ${resultValue}`,
        narration: `अब लूप शुरू हो रहा है, इसलिए सबसे पहले ${targetVar} का मान ${resultValue} रखा गया है।`,
        visualEvent: `लूप इनिशियलाइज़`,
      };
    }
    return {
      title: `Initialize Loop: ${targetVar} = ${resultValue}`,
      detail: `Before the loop starts, the counter ${targetVar} is initialized to ${resultValue}. Next, the loop condition will be checked.`,
      subtitle: `Loop Init: ${targetVar} = ${resultValue}`,
      narration: `Let's start the loop by initializing ${targetVar} to ${resultValue}.`,
      visualEvent: `Loop Init`,
    };
  }

  if (operation === 'loop') {
    const condPassed = step.conditionResult !== false;
    if (!condPassed) {
      if (lang === 'bn') {
        return {
          title: `শর্ত মিথ্যা (${operator}) → লুপ সমাপ্ত`,
          detail: `এখন ${targetVar || 'লুপ'} = ${resultValue}, তাই শর্ত ${operator} আর সত্য নয়। ফলে লুপ এখানেই বন্ধ হয়ে পরের লাইনে চলে যাবে।`,
          subtitle: `লুপ সমাপ্ত (${operator} → False)`,
          narration: `দেখো, এখন শর্ত ${operator} আর সত্যি নেই। তাই লুপটা এখানেই শেষ হয়ে গেল।`,
          visualEvent: `লুপ সমাপ্ত`,
        };
      }
      if (lang === 'hi') {
        return {
          title: `शर्त असत्य (${operator}) → लूप समाप्त`,
          detail: `अब ${targetVar || 'लूप'} = ${resultValue} है, इसलिए शर्त ${operator} असत्य हो गई। लूप यहीं समाप्त होता है।`,
          subtitle: `लूप समाप्त (${operator} → False)`,
          narration: `देखिए, अब शर्त ${operator} असत्य हो गई है, इसलिए लूप यहीं बंद हो जाता है।`,
          visualEvent: `लूप समाप्त`,
        };
      }
      return {
        title: `Condition False (${operator}) → Loop Ends`,
        detail: `With ${targetVar || 'counter'} = ${resultValue}, the condition ${operator} evaluates to false, so the loop terminates.`,
        subtitle: `Loop Terminated (${operator} → False)`,
        narration: `Now the condition ${operator} is false, so the loop finishes and execution moves past the loop.`,
        visualEvent: `Loop Ends`,
      };
    }
    if (lang === 'bn') {
      return {
        title: `লুপ চলছে: ${targetVar ? `${targetVar} = ${resultValue}` : 'সত্য শর্ত'}`,
        detail: `লুপের শর্ত সত্য হওয়ায় লুপের ভেতরের কোড আবার চলছে। এখন ${targetVar || 'লুপ'} এর মান ${resultValue}।`,
        subtitle: `লুপ ধাপ: ${targetVar ? `${targetVar} = ${resultValue}` : operator}`,
        narration: `এখন লুপের শর্ত সত্য, তাই লুপের ভেতরের অংশ চলছে এবং ${targetVar ? `${targetVar} এর মান এখন ${resultValue}` : 'পরবর্তী ধাপে যাচ্ছে'}।`,
        visualEvent: `লুপ পুনরাবৃত্তি`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `लूप जारी है: ${targetVar ? `${targetVar} = ${resultValue}` : 'सत्य शर्त'}`,
        detail: `लूप की शर्त सत्य होने के कारण लूप का ब्लॉक फिर से चल रहा है। अभी ${targetVar || 'लूप'} का मान ${resultValue} है।`,
        subtitle: `लूप चरण: ${targetVar ? `${targetVar} = ${resultValue}` : operator}`,
        narration: `अभी लूप की शर्त सही है, इसलिए लूप के अंदर का कोड चल रहा है और ${targetVar ? `${targetVar} का मान ${resultValue} है` : 'आगे बढ़ रहा है'}।`,
        visualEvent: `लूप चरण`,
      };
    }
    return {
      title: `Loop Iteration: ${targetVar ? `${targetVar} = ${resultValue}` : 'Active'}`,
      detail: `The loop condition evaluates to true, so the loop body executes with ${targetVar ? `${targetVar} = ${resultValue}` : operator}.`,
      subtitle: `Loop iteration: ${targetVar ? `${targetVar} = ${resultValue}` : operator}`,
      narration: `The loop condition is true, so we enter the loop body${targetVar ? ` with ${targetVar} equal to ${resultValue}` : ''}.`,
      visualEvent: `Loop tick`,
    };
  }

  if (operation === 'condition') {
    if (lang === 'bn') {
      return {
        title: `শর্ত যাচাই (${operator}): ${resultValue ? 'সত্য' : 'মিথ্যা'}`,
        detail: `প্রোগ্রামটি পরীক্ষা করছে ${operator} সত্য কি না। ফলাফল ${resultValue ? 'সত্য হওয়ায় এই ব্লকটি চলবে' : 'মিথ্যা হওয়ায় else অংশে যাবে'}।`,
        subtitle: `শর্ত (${operator}) → ${resultValue ? 'True (সত্য)' : 'False (মিথ্যা)'}`,
        narration: `এখানে আমরা যাচাই করছি ${operator} সত্য কি না। এর ফলাফল এসেছে ${resultValue ? 'সত্য, তাই ভেতরের কোড চলবে' : 'মিথ্যা'}।`,
        visualEvent: `শর্ত যাচাই`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `शर्त की जांच (${operator}): ${resultValue ? 'सत्य' : 'असत्य'}`,
        detail: `प्रोग्राम जांच रहा है कि ${operator} सही है या नहीं। परिणाम ${resultValue ? 'सत्य है, इसलिए यह ब्लॉक चलेगा' : 'असत्य है'}।`,
        subtitle: `शर्त (${operator}) → ${resultValue ? 'True (सत्य)' : 'False (असत्य)'}`,
        narration: `यहां हम जांच रहे हैं कि ${operator} सही है या नहीं। इसका परिणाम ${resultValue ? 'सत्य आया है, इसलिए अंदर का कोड चलेगा' : 'असत्य आया है'}।`,
        visualEvent: `कंडीशन चेक`,
      };
    }
    return {
      title: `Condition (${operator}) is ${resultValue ? 'True' : 'False'}`,
      detail: `Evaluating ${operator} gives ${resultValue ? 'true, so the if-branch executes' : 'false, so execution skips to else'}.`,
      subtitle: `Branch check: ${operator} → ${resultValue ? 'True' : 'False'}`,
      narration: `We check the condition ${operator}. It evaluates to ${resultValue}, so we follow the ${resultValue ? 'true' : 'false'} branch.`,
      visualEvent: `Branch check`,
    };
  }

  if (operation === 'output') {
    if (lang === 'bn') {
      return {
        title: `আউটপুট প্রিন্ট: "${resultValue}"`,
        detail: `সব হিসাব শেষে প্রোগ্রামটি স্ক্রিনে "${resultValue}" ফলাফলটি দেখিয়ে দিচ্ছে।`,
        subtitle: `কনসোল আউটপুট: ${resultValue}`,
        narration: `দারুণ! এখন এই লাইনটি আমাদের চূড়ান্ত ফলাফল "${resultValue}" স্ক্রিনে প্রিন্ট করে দেখাচ্ছে।`,
        visualEvent: `কনসোল আউটপুট`,
      };
    }
    if (lang === 'hi') {
      return {
        title: `आउटपुट प्रिंट: "${resultValue}"`,
        detail: `सारी गणना के बाद प्रोग्राम स्क्रीन पर "${resultValue}" परिणाम दिखा रहा है।`,
        subtitle: `कंसोल आउटपुट: ${resultValue}`,
        narration: `बहुत बढ़िया! अब यह लाइन हमारा अंतिम परिणाम "${resultValue}" स्क्रीन पर प्रिंट कर रही है।`,
        visualEvent: `कंसोल आउटपुट`,
      };
    }
    return {
      title: `Print Output: "${resultValue}"`,
      detail: `The program writes "${resultValue}" to the output console.`,
      subtitle: `Console Output: ${resultValue}`,
      narration: `Awesome! This statement prints our result, ${resultValue}, right onto the output screen.`,
      visualEvent: `Console output`,
    };
  }

  // return
  if (lang === 'bn') {
    return {
      title: `রিটার্ন: ${resultValue ?? 'সম্পন্ন'}`,
      detail: `ফাংশনটি ${resultValue ?? ''} মান ফিরিয়ে দিয়ে তার কাজ শেষ করছে।`,
      subtitle: `রিটার্ন মান: ${resultValue ?? 'void'}`,
      narration: `সবশেষে ফাংশনটি ${resultValue ?? ''} মান return করে সুন্দরভাবে শেষ হচ্ছে।`,
      visualEvent: `স্ট্যাক রিটার্ন`,
    };
  }
  if (lang === 'hi') {
    return {
      title: `रिटर्न: ${resultValue ?? 'पूर्ण'}`,
      detail: `फ़ंक्शन ${resultValue ?? ''} मान वापस करके अपना कार्य पूरा कर रहा है।`,
      subtitle: `रिटर्न मान: ${resultValue ?? 'void'}`,
      narration: `अंत में फ़ंक्शन ${resultValue ?? ''} मान return करके सफलतापूर्वक समाप्त होता है।`,
      visualEvent: `स्टैक रिटर्न`,
    };
  }
  return {
    title: `Return ${resultValue ?? ''}`,
    detail: `The function returns ${resultValue ?? 'control'} and pops its stack frame.`,
    subtitle: `Stack Return: ${resultValue ?? 'void'}`,
    narration: `Finally, the function returns ${resultValue ?? ''} and finishes cleanly.`,
    visualEvent: `Return`,
  };
}
