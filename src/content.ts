/** Every word on the site. Change the copy here, not in the components. */
export const c = {
  meta: { title: 'Telqai: a free Arabic course in AI agents and automation', join: 'Apply to Telqai' },
  nav: { skip: 'Skip to content', sessions: 'Curriculum', try: 'Try it', partners: 'Partners', contact: 'Contact', menu: 'Menu', close: 'Close', home: 'Telqai home', main: 'Main' },
  cta: { open: 'Apply', closed: 'Next cohort' },

  hero: {
    title: 'Build an agent that does the work',
    body: 'Telqai is a free live course, taught in Arabic. In four weeks, high school and university students learn n8n and AI agents by building automations that run.',
    alt: 'The Telqai letter T in solid indigo metal, with cyan light running through it.',
  },

  tryit: {
    title: 'Give it something boring',
    body: 'Pick a task and watch an example run, step by step, the way you will see it in n8n.',
    again: 'Run again',
    agent: 'Your agent',
    ports: ['Model', 'Memory', 'Tools'],
    tasks: [
      { name: 'Answering the same question', trigger: ['WhatsApp message', '“Are you open on Friday?”'], ports: ['A question about opening hours', 'First time she writes to us', 'Looked up the hours sheet'], result: ['Reply sent', '“Yes, Friday from 2 to 10 pm.”'] },
      { name: 'Copying emails into a sheet', trigger: ['New email', '“Order: 3 mugs, Alexandria”'], ports: ['An order: 3 mugs, Alexandria', 'He has ordered before', 'Opened the orders sheet'], result: ['Row 48 added', 'Youssef, 3 mugs, Alexandria'] },
      { name: 'Reading customer reviews', trigger: ['New review', '“Nice, but it came late”'], ports: ['Likes it, unhappy with delivery', 'Third late delivery this week', 'Wrote it in the reviews sheet'], result: ['Team notified', 'Delivery is late again. Worth a look.'] },
    ],
  },

  build: {
    title: 'What you will build',
    body: 'Four of the projects from the course, running here on made-up data.',
    projects: [
      { title: 'Emails that file themselves', body: 'An email lands, the details are pulled out, and a new row appears in the sheet.' },
      { title: 'It reads every review for you', body: 'Who is happy, who is not, and who needs a call back today.' },
      { title: 'Ask your own PDF', body: 'The agent finds the right line first, then answers from it.' },
      { title: 'A voice note in, a booking out', body: 'The final project. It listens on WhatsApp, understands, and replies. You pick the business.' },
    ],
  },

  demo: {
    columns: ['Name', 'Order', 'City'],
    orders: [
      { name: 'Mariam Adel', text: 'Two notebooks, please. Deliver to Giza.', item: '2 notebooks', city: 'Giza' },
      { name: 'Youssef Nabil', text: 'Can I get 3 mugs sent to Alexandria?', item: '3 mugs', city: 'Alexandria' },
      { name: 'Lina Haddad', text: 'One poster, the blue one. I’m in Amman.', item: '1 poster', city: 'Amman' },
      { name: 'Karim Benali', text: 'Hi! 5 pens and shipping to Casablanca.', item: '5 pens', city: 'Casablanca' },
      { name: 'Sara Omar', text: 'A tote bag for my sister in Jeddah.', item: '1 tote bag', city: 'Jeddah' },
      { name: 'Tarek Ali', text: 'Four stickers to Tunis, thanks.', item: '4 stickers', city: 'Tunis' },
    ],
    reviews: [['Arrived fast, thank you', 'Happy'], ['The box was open', 'Upset'], ['My third order here', 'Happy'], ['Nobody answers the phone', 'Upset'], ['It’s fine, a bit small', 'Unsure'], ['My mum loved it', 'Happy'], ['Still waiting since Sunday', 'Upset']],
    pdf: {
      file: 'biology-ch4.pdf',
      page: 'From page 12',
      lines: ['Photosynthesis takes place in the chloroplast.', 'Its green pigment, chlorophyll, absorbs the light.', 'Carbon dioxide enters the leaf through the stomata.', 'Oxygen leaves the same way, as a by-product.'],
      questions: [
        { ask: 'Where does photosynthesis happen?', answer: 'In the chloroplast.', line: 0 },
        { ask: 'How does carbon dioxide get in?', answer: 'Through the stomata, small openings in the leaf.', line: 2 },
        { ask: 'What absorbs the light?', answer: 'Chlorophyll, the green pigment.', line: 1 },
      ],
    },
    calls: [
      { heard: 'Can I book a table for four tonight?', reply: 'Booked for four at 8:00. See you then!' },
      { heard: 'Is the haircut on Thursday still on?', reply: 'Yes, Thursday at 5:30 with Hany.' },
      { heard: 'Please move my appointment to next week', reply: 'Done. Monday at 11:00 works for you?' },
    ],
  },

  // the parts between asterisks carry the figures
  numbers: '*Two cohorts* done, and the third is next. Around *200 students* from at least *5 Arab countries*, and none of them paid for the course.',

  syllabus: { title: 'Four weeks, step by step', body: 'It starts with what an agent is, and ends with a business that runs on one.', week: 'Week', project: 'You build' },
  sessions: [
    { name: 'AI agents and automation fundamentals', body: 'What separates a chatbot from an agent that acts. You run your first one: it reads a news article and sends back the summary.', topics: ['Static tools and autonomous agents', 'The three parts of an agent: model, memory, tools', 'Traditional workflows and agentic systems', 'How data moves between nodes in n8n'], project: 'A news summary agent' },
    { name: 'APIs and self-hosting n8n', body: 'APIs explained as a restaurant: the menu, the waiter, the kitchen. Then you install n8n with Docker and open it in your browser.', topics: ['APIs: menu, client, waiter, kitchen', 'An OpenAI account and API keys', 'Cloud or self-hosted, and how to choose', 'Docker, environment variables, first setup'], project: 'Your own n8n' },
    { name: 'Building simple automations', body: 'Your first full workflow. An email lands, the details are pulled out, and a new row appears in the sheet.', topics: ['Manual, webhook and scheduled triggers', 'Gmail and Google Sheets', 'A small JavaScript node to pull out data', 'Debugging from the execution history'], project: 'Email to spreadsheet' },
    { name: 'Adding AI to automations', body: 'You add a model to the workflow. It reads customer reviews, marks who is happy and who is not, and writes it back to the sheet.', topics: ['Model nodes inside a workflow', 'Sentiment analysis on reviews', 'Writing prompts that hold up', 'Testing what the AI returns'], project: 'A review reader' },
    { name: 'Memory and model providers', body: 'You give the agent memory and a character, so it keeps the thread from one message to the next.', topics: ['Simple memory and memory buffers', 'Open and closed models', 'Many models through OpenRouter', 'System prompts and personas'], project: 'A chatbot that remembers' },
    { name: 'RAG and vector databases', body: 'Upload a file and ask it anything. The agent finds the right paragraph first, then answers from it.', topics: ['What models do not know, and why RAG helps', 'Embeddings, Pinecone and Weaviate', 'Loading, splitting and searching documents', 'Answers that come from your source'], project: 'A bot that knows your PDFs' },
    { name: 'Deployment and multi-agent systems', body: 'A router reads each request and hands it to the right specialist. You also put your work on a server so it stays up day and night.', topics: ['Hosting on a VPS', 'Reverse proxy, SSL and updates', 'Orchestrators and specialists', 'Sub-workflows and delegation'], project: 'Sales and support agents' },
    { name: 'Voice, WhatsApp and the final project', body: 'A voice note arrives on WhatsApp; the agent listens, understands and replies. You pick the business and present it.', topics: ['Voice to text, and reading images', 'WhatsApp Business API and Meta setup', 'Design patterns for a full solution', 'Presenting and launching it'], project: 'A business, automated' },
  ],

  facts: {
    title: 'What it takes',
    rows: [
      ['Who it is for', 'High school students from grade 9, and undergraduates, aged 12 to 25, in the Arab world and the wider region.'],
      ['Time', 'Four weeks. Two live online sessions a week, two hours each.'],
      ['Language', 'Taught in Arabic. The tools are in English, and we explain the terms as we go.'],
      ['Before you start', 'No programming experience needed. A computer, and internet that can carry a live session.'],
      ['Cost', 'Free. The teaching is volunteer work, and Make gives every student a free account.'],
      ['At the end', 'Projects you built yourself, and a certificate.'],
    ],
  },

  partners: {
    title: 'Who makes it free',
    make: 'Gives every Telqai student a free account on its automation platform.',
    clubName: 'STEM Computer Science Club',
    club: 'Student club.',
    sponsorTitle: 'Want to back the next cohort?',
    sponsorBody: 'Tell us how you would like to help. We will write back with what the next group of students needs.',
    sponsorCta: 'Write to us',
  },

  contact: {
    title: 'Ask us anything',
    body: 'Students, parents, schools, sponsors. We read every message.',
    as: 'Who is writing?',
    roles: [
      { value: 'Student', label: 'Student', example: 'When does the next cohort start? I have never written code before.' },
      { value: 'Parent or teacher', label: 'Parent or teacher', example: 'My daughter is in grade 10. Is the course right for her?' },
      { value: 'Sponsor or partner', label: 'Sponsor', example: 'We would like to support the next cohort. What do you need?' },
      { value: 'Something else', label: 'Someone else', example: 'Hi Telqai,' },
    ],
    first: 'First name', last: 'Last name', email: 'Email', phone: 'Phone (optional)', message: 'Your message',
    send: 'Send', sending: 'Sending', ok: 'Got it. We will reply to your email.', another: 'Write another message', fail: 'It did not go through. Please email us at',
    required: 'This one is empty', badEmail: 'This email looks incomplete',
  },

  footer: { run: 'A free live course in AI agents, taught in Arabic.', follow: 'Follow us' },

  waiting: {
    title: 'Cohort three is next',
    body: 'This is the email you will get when applications open. Put your address on it.',
    more: 'See what you will learn',
    to: 'To', placeholder: 'your email',
    subjectLabel: 'Subject', subject: 'You can apply now',
    lines: ['Hi,', 'Applications for Telqai’s third cohort are open.', 'It is four weeks, live, in Arabic, and free. The form takes around twenty minutes.', 'See you in class,', 'Telqai'],
    send: 'Send me this when it opens', sending: 'Saving your address',
    bad: 'This email looks incomplete', fail: 'It did not go through. Please email us at',
    ok: 'Your address is on it. It goes out when cohort three opens.',
  },

  join: {
    title: 'Apply to cohort',
    back: 'Back to the course',
    until: 'Open until',
    intro: 'Four short parts, around twenty minutes. What you type is saved on this device until you send it.',
    parts: ['You', 'Why', 'Experience', 'Commitment'], part: 'Part', of: 'of',
    fields: {
      fullName: 'Full name', dateOfBirth: 'Date of birth', email: 'Email', city: 'City', country: 'Country', phone: 'Phone', currentSchool: 'School or university', grade: 'Grade',
      motivation: 'Why do you want to join, and what are your goals?',
      problemSolving: 'Describe a problem in your school or community that AI and automation could help with.',
      usedAITools: 'Have you used AI automations before?',
      aiExperience: 'Tell us briefly about your experience with AI or programming',
      reliableInternet: 'Is your internet reliable enough for live sessions?',
      programCommitment: 'Can you attend all eight sessions, about 16 hours?',
      additionalInformation: 'Anything else we should know? (optional)',
      acceptProgramEmails: 'I agree to get emails about my application and the course',
      subscribeNewsletter: 'Send me news about future programs (optional)',
    },
    choose: 'Choose', yes: 'Yes', no: 'No',
    grades: { '9': 'Grade 9', '10': 'Grade 10', '11': 'Grade 11', '12': 'Grade 12', undergraduate: 'Undergraduate' },
    net: ['Yes, it is reliable', 'No, it is unstable'],
    commit: ['Yes, all of them', 'Most of them (6 or 7)', 'I am not sure yet'],
    words: 'words, 150 to 250', wordsMax: 'words, up to 1000',
    next: 'Next', prev: 'Back', send: 'Send application', sending: 'Sending',
    privacy: 'We do not share your data with anyone. Write to us at any time and we will delete it.',
    doneTitle: 'Your application is in',
    doneBody: 'We will email you the result, with the details if you are selected.',
    failed: 'It was not sent. Your answers are still here, so you can try again.',
    duplicate: 'There is already an application with this email.',
    errors: {
      required: 'This one is empty', name: 'First and last name, letters only', young: 'The course starts from age 12', old: 'The course is for ages 12 to 25',
      email: 'This email looks incomplete', temp: 'Please use a permanent email, so we can reach you', phone: 'This number looks incomplete',
      few: 'A little more: at least 150 words', many: 'A little less: up to 250 words', max: 'Up to 1000 words', accept: 'We need this to tell you the result',
    },
  },
}
