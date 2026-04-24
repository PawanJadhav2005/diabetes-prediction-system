// ─── Diabetes Chatbot Widget ───
// Smart keyword-based chatbot for diabetes-related questions

(function() {
  // Knowledge base — keyword-matched responses
  const KB = [
    {
      keywords: ['what is diabetes', 'what\'s diabetes', 'define diabetes', 'diabetes meaning'],
      answer: 'Diabetes is a chronic metabolic condition where your body cannot properly process blood glucose (sugar). There are three main types:\n\n• **Type 1**: Autoimmune — the body attacks insulin-producing cells\n• **Type 2**: The body becomes resistant to insulin or doesn\'t produce enough\n• **Gestational**: Develops during pregnancy\n\nType 2 is the most common, accounting for about 90-95% of all cases.'
    },
    {
      keywords: ['symptom', 'signs', 'how do i know', 'detect diabetes', 'warning sign'],
      answer: 'Common symptoms of diabetes include:\n\n• Frequent urination (especially at night)\n• Excessive thirst and hunger\n• Unexplained weight loss\n• Fatigue and weakness\n• Blurred vision\n• Slow-healing cuts and bruises\n• Tingling or numbness in hands/feet\n• Dark patches on skin (acanthosis nigricans)\n\n⚠️ Type 2 diabetes symptoms can develop gradually and may go unnoticed. Regular check-ups are important!'
    },
    {
      keywords: ['glucose', 'blood sugar', 'sugar level', 'normal glucose', 'glucose range'],
      answer: 'Normal blood glucose levels:\n\n• **Fasting**: 70-100 mg/dL (normal), 100-125 (pre-diabetic), 126+ (diabetic)\n• **After meals (2 hours)**: Below 140 mg/dL (normal), 140-199 (pre-diabetic), 200+ (diabetic)\n• **HbA1c**: Below 5.7% (normal), 5.7-6.4% (pre-diabetic), 6.5%+ (diabetic)\n\nMonitor regularly if you\'re at risk!'
    },
    {
      keywords: ['bmi', 'body mass', 'weight', 'overweight', 'obesity', 'obese'],
      answer: 'BMI (Body Mass Index) categories:\n\n• **Below 18.5**: Underweight\n• **18.5-24.9**: Normal weight\n• **25-29.9**: Overweight — 1.5x higher diabetes risk\n• **30+**: Obese — 3-7x higher diabetes risk\n\n💡 Even a 5-10% weight loss can reduce diabetes risk by up to 58%! Focus on a balanced diet and 150 minutes of weekly exercise.'
    },
    {
      keywords: ['diet', 'food', 'eat', 'nutrition', 'meal', 'what to eat', 'what not to eat'],
      answer: 'Diabetes-friendly diet tips:\n\n✅ **Eat more**: Leafy greens, whole grains, lean proteins, nuts, fish, legumes, berries\n\n❌ **Limit**: White bread, sugary drinks, fried foods, processed snacks, fruit juices, white rice\n\n🍽️ **Plate method**: Fill ½ plate with vegetables, ¼ with lean protein, ¼ with whole grains\n\n💧 Drink plenty of water instead of sugary beverages!\n\nConsider the Mediterranean or DASH diet — both are proven to help manage blood sugar.'
    },
    {
      keywords: ['exercise', 'workout', 'physical activity', 'fitness', 'walk', 'gym'],
      answer: 'Exercise recommendations for diabetes prevention:\n\n🏃 **Aerobic**: 150 minutes/week of moderate activity (brisk walking, swimming, cycling)\n\n💪 **Strength training**: 2-3 sessions/week to improve insulin sensitivity\n\n🚶 **Post-meal walks**: 15-minute walk after meals reduces sugar spikes by 30%\n\n⚡ **HIIT**: Short intense workouts show excellent results for blood sugar control\n\n📌 Key tip: Even standing up and stretching every 30 minutes helps! Consistency matters more than intensity.'
    },
    {
      keywords: ['insulin', 'insulin resistance', 'insulin level'],
      answer: 'About insulin:\n\n• Insulin is a hormone produced by the pancreas that helps cells absorb glucose for energy\n• **Insulin resistance**: When cells don\'t respond well to insulin, glucose builds up in blood\n• Normal fasting insulin: 2-25 mIU/L\n• **High insulin** (hyperinsulinemia) often precedes Type 2 diabetes by years\n\n💡 Improve insulin sensitivity through:\n- Regular exercise\n- Reducing refined carbs and sugar\n- Getting enough sleep\n- Managing stress'
    },
    {
      keywords: ['prevent', 'prevention', 'avoid', 'reduce risk', 'how to prevent'],
      answer: 'Top diabetes prevention strategies:\n\n1. 🏃 Exercise 150+ minutes per week\n2. 🥗 Follow a healthy, balanced diet\n3. ⚖️ Maintain a healthy weight (BMI 18.5-24.9)\n4. 😴 Get 7-8 hours of quality sleep\n5. 🧘 Manage stress through meditation/yoga\n6. 🚭 Quit smoking (smokers have 30-40% higher risk)\n7. 💧 Stay hydrated — drink 8+ glasses of water daily\n8. 🏥 Get regular health screenings (especially after age 45)\n\nStudies show lifestyle changes can prevent or delay Type 2 diabetes by up to 58%!'
    },
    {
      keywords: ['type 1', 'type one', 'juvenile diabetes'],
      answer: 'Type 1 Diabetes:\n\n• An **autoimmune condition** where the immune system attacks insulin-producing beta cells in the pancreas\n• Usually diagnosed in children/young adults (but can occur at any age)\n• Requires daily insulin injections or an insulin pump\n• Accounts for 5-10% of all diabetes cases\n• Cannot be prevented with lifestyle changes\n• Managed through insulin therapy, blood sugar monitoring, and carb counting\n\n🔬 Research is ongoing for artificial pancreas and potential cures.'
    },
    {
      keywords: ['type 2', 'type two', 'adult diabetes'],
      answer: 'Type 2 Diabetes:\n\n• The most common form (90-95% of cases)\n• The body becomes resistant to insulin or doesn\'t make enough\n• Often develops gradually in adults (but increasingly seen in youth)\n• **Risk factors**: Obesity, inactivity, family history, age 45+, PCOS, gestational diabetes history\n• **Can often be managed** with diet, exercise, and medication\n• Some people may eventually need insulin\n\n✅ Good news: Type 2 can often be prevented or delayed with lifestyle changes!'
    },
    {
      keywords: ['gestational', 'pregnancy', 'pregnant'],
      answer: 'Gestational Diabetes:\n\n• Develops during pregnancy (usually around 24-28 weeks)\n• Affects about 2-10% of pregnancies\n• Usually resolves after delivery, but increases future Type 2 risk by 50%\n• Managed through diet, exercise, and sometimes medication\n\n⚠️ Risks if unmanaged:\n- Larger baby (macrosomia)\n- Preterm delivery\n- Pre-eclampsia\n- Higher C-section likelihood\n\n💡 Regular screening during pregnancy is essential!'
    },
    {
      keywords: ['medicine', 'medication', 'drug', 'tablet', 'metformin', 'treatment'],
      answer: 'Common diabetes medications:\n\n💊 **Metformin**: First-line treatment for Type 2 — reduces glucose production in liver\n💊 **Sulfonylureas**: Stimulate pancreas to produce more insulin\n💊 **SGLT2 inhibitors**: Help kidneys remove excess glucose\n💊 **GLP-1 agonists**: Slow digestion and lower blood sugar\n💉 **Insulin therapy**: Required for Type 1 and some Type 2 cases\n\n⚠️ Always consult your doctor before starting or changing medications. This is general information only!'
    },
    {
      keywords: ['complication', 'side effect', 'danger', 'risk', 'long term'],
      answer: 'Potential diabetes complications (if unmanaged):\n\n• ❤️ Heart disease and stroke (2x higher risk)\n• 👁️ Diabetic retinopathy (vision problems)\n• 🦶 Neuropathy (nerve damage, especially in feet)\n• 🫘 Nephropathy (kidney damage)\n• 🦷 Gum disease and dental problems\n• 🧠 Increased risk of dementia\n• 🩹 Slow wound healing, risk of infections\n\n✅ Good blood sugar control, regular check-ups, and a healthy lifestyle significantly reduce these risks!'
    },
    {
      keywords: ['test', 'check', 'diagnos', 'hba1c', 'a1c', 'screening'],
      answer: 'Diabetes testing methods:\n\n🩸 **Fasting Blood Sugar (FBS)**: No food for 8+ hours. Normal < 100 mg/dL\n🩸 **HbA1c**: Average blood sugar over 2-3 months. Normal < 5.7%\n🩸 **Oral Glucose Tolerance Test (OGTT)**: Measures sugar after drinking glucose solution\n🩸 **Random Blood Sugar**: Can be taken anytime. ≥200 mg/dL with symptoms = diabetes\n\n📅 **When to get tested**:\n- Age 45+ (every 3 years minimum)\n- BMI 25+ with additional risk factors\n- History of gestational diabetes\n- Family history of diabetes'
    },
    {
      keywords: ['stress', 'mental health', 'anxiety', 'depression'],
      answer: 'Stress and diabetes connection:\n\n• Chronic stress raises cortisol, which increases blood sugar levels\n• Stress can lead to emotional eating and poor food choices\n• Depression is 2-3x more common in people with diabetes\n\n🧘 Stress management tips:\n- Practice deep breathing (4-7-8 technique)\n- Daily meditation (even 10 minutes helps)\n- Regular physical exercise\n- Adequate sleep (7-8 hours)\n- Social support and community\n- Professional counseling if needed\n\nTaking care of your mental health is as important as physical health!'
    },
    {
      keywords: ['sleep', 'insomnia', 'rest'],
      answer: 'Sleep and diabetes:\n\n• Poor sleep disrupts insulin production and glucose metabolism\n• Getting less than 6 hours increases Type 2 diabetes risk by 28%\n• Sleep apnea is common in people with diabetes\n\n😴 Better sleep tips:\n- Stick to a consistent schedule\n- Avoid screens 1 hour before bed\n- Keep bedroom cool and dark\n- No caffeine after 2 PM\n- Limit heavy meals before bedtime\n- Aim for 7-8 hours nightly'
    },
    {
      keywords: ['sugar', 'sweet', 'dessert', 'candy', 'chocolate'],
      answer: 'Sugar and diabetes facts:\n\n• Eating sugar alone doesn\'t cause diabetes, but excess sugar contributes to obesity (a major risk factor)\n• **Hidden sugars** lurk in: sauces, bread, yogurt, sports drinks, cereal\n• The WHO recommends less than 25g (6 tsp) of added sugar per day\n\n🍫 Healthier alternatives:\n- Fresh fruits instead of candy\n- Dark chocolate (70%+ cocoa) in moderation\n- Stevia or monk fruit as sweeteners\n- Cinnamon to naturally sweeten foods\n- Sparkling water instead of soda'
    },
    {
      keywords: ['children', 'kids', 'child', 'teenager', 'teen', 'youth'],
      answer: 'Diabetes in children:\n\n• Type 1 is more common in children but Type 2 is rising due to childhood obesity\n• Warning signs: excessive thirst, frequent urination, bedwetting, fatigue, weight loss\n\n👨‍👩‍👧 Prevention for kids:\n- Limit screen time and sugary snacks\n- Encourage 60+ minutes of physical activity daily\n- Serve balanced meals with vegetables and whole grains\n- Make healthy eating a family habit\n- Lead by example with an active lifestyle'
    },
    {
      keywords: ['pedigree', 'genetic', 'hereditary', 'family history', 'inherited'],
      answer: 'Genetics and diabetes:\n\n• **Diabetes Pedigree Function** measures the genetic influence based on family history\n• Having a parent with Type 2 diabetes increases your risk by 40%\n• Both parents with diabetes = 70% lifetime risk\n• However, genetics is NOT destiny!\n\n💡 Even with strong family history:\n- Healthy lifestyle can reduce risk by 50-60%\n- Regular screening helps catch it early\n- Focus on what you CAN control: diet, exercise, weight, stress'
    },
    {
      keywords: ['hello', 'hi', 'hey', 'greet', 'help'],
      answer: 'Hello! 👋 I\'m your Diabetes Health Assistant. I can help you with:\n\n• Understanding diabetes types & symptoms\n• Blood sugar levels and BMI\n• Diet and nutrition advice\n• Exercise recommendations\n• Prevention strategies\n• Medications and testing\n• Lifestyle guidance\n\nFeel free to ask me anything about diabetes! 😊'
    },
    {
      keywords: ['thank', 'thanks', 'bye', 'goodbye'],
      answer: 'You\'re welcome! 😊 Remember:\n\n✅ Stay active, eat well, and monitor your health regularly.\n\n⚕️ This chatbot provides general health information only. Always consult a healthcare professional for personalized medical advice.\n\nTake care and stay healthy! 💪'
    }
  ];

  const DEFAULT_RESPONSE = "I'm not sure I understand that question. Here are some topics I can help with:\n\n• What is diabetes?\n• Symptoms of diabetes\n• Blood sugar levels\n• Diet and nutrition\n• Exercise tips\n• Prevention methods\n• Diabetes types (Type 1, 2, Gestational)\n• Medications\n• Health testing\n\nTry asking about any of these topics! 😊";

  const QUICK_SUGGESTIONS = [
    "What is diabetes?",
    "Symptoms",
    "Diet tips",
    "Prevention",
    "Normal glucose levels",
    "Exercise advice"
  ];

  // Create chatbot DOM
  function createChatbot() {
    // Toggle button
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'chatbot-toggle';
    toggleBtn.id = 'chatbotToggle';
    toggleBtn.innerHTML = '💬';
    toggleBtn.setAttribute('aria-label', 'Open diabetes chatbot');

    // Container
    const container = document.createElement('div');
    container.className = 'chatbot-container';
    container.id = 'chatbotContainer';

    container.innerHTML = `
      <div class="chatbot-header">
        <div class="chatbot-header-avatar">🤖</div>
        <div class="chatbot-header-info">
          <h3>Diabetes Health Assistant</h3>
          <p>Ask me anything about diabetes</p>
        </div>
      </div>
      <div class="chatbot-messages" id="chatMessages"></div>
      <div class="chatbot-input-area">
        <input type="text" class="chatbot-input" id="chatInput"
               placeholder="Type your question..." autocomplete="off">
        <button class="chatbot-send" id="chatSend" aria-label="Send message">➤</button>
      </div>
    `;

    document.body.appendChild(toggleBtn);
    document.body.appendChild(container);

    // Event listeners
    toggleBtn.addEventListener('click', toggleChat);
    document.getElementById('chatSend').addEventListener('click', sendMessage);
    document.getElementById('chatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendMessage();
    });

    // Show welcome message
    setTimeout(() => {
      addBotMessage("Hello! 👋 I'm your **Diabetes Health Assistant**. Ask me anything about diabetes — symptoms, diet, prevention, and more!");
      addSuggestions();
    }, 500);
  }

  function toggleChat() {
    const container = document.getElementById('chatbotContainer');
    const toggle = document.getElementById('chatbotToggle');
    container.classList.toggle('open');
    toggle.classList.toggle('active');
    toggle.innerHTML = container.classList.contains('open') ? '✕' : '💬';

    if (container.classList.contains('open')) {
      document.getElementById('chatInput').focus();
    }
  }

  function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    addUserMessage(text);
    input.value = '';

    // Show typing indicator
    showTyping();

    // Simulate processing delay
    setTimeout(() => {
      removeTyping();
      const response = findResponse(text);
      addBotMessage(response);
    }, 600 + Math.random() * 600);
  }

  function findResponse(query) {
    const lower = query.toLowerCase();

    for (const item of KB) {
      for (const kw of item.keywords) {
        if (lower.includes(kw)) {
          return item.answer;
        }
      }
    }

    return DEFAULT_RESPONSE;
  }

  function addUserMessage(text) {
    const messages = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = 'chat-message user';
    div.textContent = text;
    messages.appendChild(div);
    scrollToBottom();
  }

  function addBotMessage(text) {
    const messages = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = 'chat-message bot';
    // Simple markdown-like rendering: **bold**
    div.innerHTML = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
    messages.appendChild(div);
    scrollToBottom();
  }

  function addSuggestions() {
    const messages = document.getElementById('chatMessages');
    const container = document.createElement('div');
    container.className = 'chat-suggestions';

    QUICK_SUGGESTIONS.forEach(text => {
      const btn = document.createElement('button');
      btn.className = 'chat-suggestion-btn';
      btn.textContent = text;
      btn.addEventListener('click', () => {
        document.getElementById('chatInput').value = text;
        sendMessage();
        // Remove suggestion buttons after click
        container.remove();
      });
      container.appendChild(btn);
    });

    messages.appendChild(container);
    scrollToBottom();
  }

  function showTyping() {
    const messages = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = 'chat-message bot';
    div.id = 'typingIndicator';
    div.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    messages.appendChild(div);
    scrollToBottom();
  }

  function removeTyping() {
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();
  }

  function scrollToBottom() {
    const messages = document.getElementById('chatMessages');
    messages.scrollTop = messages.scrollHeight;
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createChatbot);
  } else {
    createChatbot();
  }
})();
