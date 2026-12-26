/* بنك الدعوات — بيستخدمه التطبيق والـ service worker */
(function (root) {
  var DUAS = [
    /* ---------- عامة ---------- */
    { t: 'ربنا يكرمك يا {name} ويرضى عنك', en: 'May our Lord honour you, {name}, and be pleased with you.', tag: 'common' },
    { t: 'ربنا يبارك فيك وفي أهلك', en: 'May our Lord bless you and your family.', tag: 'common' },
    { t: 'ربنا يخليك للي بيحبوك', en: 'May our Lord keep you safe for the people who love you.', tag: 'common' },
    { t: 'ربنا يوفقك لكل خير', en: 'May our Lord guide you to every good thing.', tag: 'common' },
    { t: 'ربنا ييسّر لك أمرك كله', en: 'May our Lord make all your affairs easy.', tag: 'common' },
    { t: 'ربنا يشرح صدرك ويطمّن قلبك', en: 'May our Lord open your heart and give it peace.', tag: 'common' },
    { t: 'ربنا يحفظك من كل سوء', en: 'May our Lord protect you from every harm.', tag: 'common' },
    { t: 'ربنا يرزقك من حيث لا تحتسب', en: 'May our Lord provide for you from where you never expected.', tag: 'common' },
    { t: 'ربنا يعافيك في بدنك وسمعك وبصرك', en: 'May our Lord keep your body, hearing and sight healthy.', tag: 'common' },
    { t: 'ربنا يتقبل منك صالح الأعمال', en: 'May our Lord accept your good deeds.', tag: 'common' },
    { t: 'ربنا يفرّج همّك ويقضي دينك', en: 'May our Lord lift your worry and settle your debts.', tag: 'common' },
    { t: 'ربنا يرزقك السعادة في الدنيا والآخرة', en: 'May our Lord give you happiness in this life and the next.', tag: 'common' },
    { t: 'ربنا يبارك في عمرك وعملك', en: 'May our Lord bless your life and your work.', tag: 'common' },
    { t: 'ربنا يستجيب لدعواتك', en: 'May our Lord answer your prayers.', tag: 'common' },
    { t: 'ربنا يجعل لك من كل ضيق مخرجًا', en: 'May our Lord give you a way out of every tight place.', tag: 'common' },
    { t: 'ربنا يثبّتك على الحق', en: 'May our Lord keep you firm on the truth.', tag: 'common' },
    { t: 'ربنا يجعل يومك كله خير وبركة', en: 'May our Lord make your whole day good and blessed.', tag: 'common' },
    { t: 'ربنا يجعلك من اللي يفرحوا غيرك', en: 'May our Lord make you a reason for other people to smile.', tag: 'common' },

    /* ---------- دراسة ---------- */
    { t: 'ربنا يوفقك في دراستك ويفتح عليك', en: 'May our Lord help you in your studies and open things up for you.', tag: 'study' },
    { t: 'ربنا يبارك في علمك وينفع بيك', en: 'May our Lord bless your knowledge and make you useful through it.', tag: 'study' },
    { t: 'ربنا يسهّل عليك المذاكرة ويثبّت اللي حفظته', en: 'May our Lord make studying easy and keep what you memorised firm.', tag: 'study' },
    { t: 'ربنا يرزقك الفهم والحفظ وسرعة التحصيل', en: 'May our Lord give you understanding, memory and quick learning.', tag: 'study' },
    { t: 'ربنا يعينك في امتحاناتك ويكتب لك النجاح', en: 'May our Lord help you in your exams and write success for you.', tag: 'study' },
    { t: 'ربنا يجعل تعبك في الدراسة في ميزان حسناتك', en: 'May our Lord count your study effort among your good deeds.', tag: 'study' },
    { t: 'ربنا يفتح عليك فتوح العارفين', en: 'May our Lord grant you deep and true understanding.', tag: 'study' },
    { t: 'ربنا يوفقك وتوصل للي نفسك فيه يا {name}', en: 'May our Lord help you reach what you are hoping for, {name}.', tag: 'study' },

    /* ---------- شغل ---------- */
    { t: 'ربنا يبارك في رزقك ويوسّع عليك', en: 'May our Lord bless your income and make it wider.', tag: 'work' },
    { t: 'ربنا يوفقك في شغلك ويعينك على تعبه', en: 'May our Lord help you at work and lighten its load.', tag: 'work' },
    { t: 'ربنا يرزقك الحلال الطيب ويغنيك بحلاله عن حرامه', en: 'May our Lord give you good, lawful provision and make it enough.', tag: 'work' },
    { t: 'ربنا يجعلك نافعًا حيث كنت', en: 'May our Lord make you a benefit wherever you are.', tag: 'work' },
    { t: 'ربنا يعينك على ضغط الشغل ويريّح بالك', en: 'May our Lord help you with work pressure and calm your mind.', tag: 'work' },
    { t: 'ربنا يفتح لك أبواب الرزق من حيث لا تدري', en: 'May our Lord open doors of provision you never knew about.', tag: 'work' },
    { t: 'ربنا يبارك في جهدك ويجعل التوفيق حليفك', en: 'May our Lord bless your effort and keep success with you.', tag: 'work' },
    { t: 'ربنا يجعل شغلك خطوة للي أحسن منه', en: 'May our Lord make this job a step towards something better.', tag: 'work' },

    /* ---------- متجوز ---------- */
    { t: 'ربنا يبارك لك في بيتك ويجعله عامرًا بالخير', en: 'May our Lord bless your home and fill it with good.', tag: 'married' },
    { t: 'ربنا يديم المودة والرحمة بينك وبين شريك حياتك', en: 'May our Lord keep love and mercy between you and your partner.', tag: 'married' },
    { t: 'ربنا يخليكم لبعض ويحفظكم من كل سوء', en: 'May our Lord keep you for each other and protect you both.', tag: 'married' },
    { t: 'ربنا يرزق بيتك السكينة والطمأنينة', en: 'May our Lord give your home calm and peace of heart.', tag: 'married' },
    { t: 'ربنا يصلح ما بينكم ويبعد عنكم الشقاق', en: 'May our Lord mend what is between you and keep discord away.', tag: 'married' },
    { t: 'ربنا يجعل بيتك راحة لك بعد يوم طويل', en: 'May our Lord make your home your rest after a long day.', tag: 'married' },

    /* ---------- أولاد ---------- */
    { t: 'ربنا يخليلك أولادك ويحفظهم لك', en: 'May our Lord keep your children safe for you.', tag: 'kids' },
    { t: 'ربنا يبارك في أولادك ويجعلهم من الصالحين', en: 'May our Lord bless your children and make them righteous.', tag: 'kids' },
    { t: 'ربنا يصلحهم لك ويقرّ عينك بيهم', en: 'May our Lord set them right and make your eyes happy with them.', tag: 'kids' },
    { t: 'ربنا يرزقهم الصحة والعافية والهداية', en: 'May our Lord give them health, wellbeing and guidance.', tag: 'kids' },
    { t: 'ربنا يجعلهم ذرية طيبة وقرة عين', en: 'May our Lord make them good offspring and a joy to your eyes.', tag: 'kids' },

    /* ---------- لسه متجوزش ---------- */
    { t: 'ربنا يرزقك بالشريك الصالح اللي يسعدك', en: 'May our Lord grant you a good partner who makes you happy.', tag: 'single' },
    { t: 'ربنا ييسّر لك الزواج الصالح في الوقت اللي فيه خير لك', en: 'May our Lord make a good marriage easy for you at the best time.', tag: 'single' },
    { t: 'ربنا يرزقك بيتًا فيه مودة ورحمة', en: 'May our Lord grant you a home built on love and mercy.', tag: 'single' },

    /* ---------- وقت اليوم ---------- */
    { t: 'صباح الخير يا {name}، ربنا يبارك في يومك', en: 'Good morning, {name}. May our Lord bless your day.', tag: 'common', when: 'morning' },
    { t: 'ربنا يرزقك خير هذا اليوم ويكفيك شره', en: 'May our Lord give you the good of this day and spare you its harm.', tag: 'common', when: 'morning' },
    { t: 'ربنا يبدأ يومك برضا ويرزقك فيه توفيق', en: 'May our Lord start your day with His pleasure and success.', tag: 'common', when: 'morning' },
    { t: 'تصبح على خير يا {name}، ربنا يحفظك في ليلك', en: 'Good night, {name}. May our Lord keep you safe tonight.', tag: 'common', when: 'night' },
    { t: 'ربنا يجعلك من اللي ينامون مطمئنين ويصحون معافين', en: 'May our Lord let you sleep in peace and wake up well.', tag: 'common', when: 'night' },
    { t: 'ربنا يريح بالك الليلة ويرزقك نوم هادي', en: 'May our Lord calm your heart tonight and give you quiet sleep.', tag: 'common', when: 'night' },
    { t: 'جمعة مباركة يا {name}، ربنا يتقبل منك', en: 'A blessed Friday, {name}. May our Lord accept from you.', tag: 'common', when: 'friday' },
    { t: 'ربنا يجعل جمعتك مليانة رحمة واستجابة', en: 'May our Lord fill your Friday with mercy and answered prayers.', tag: 'common', when: 'friday' }
  ];

  DUAS.forEach(function (d, i) { d.id = i; });

  function tagsFor(profile) {
    var tags = ['common'];
    if (!profile) return tags;
    if (profile.status === 'study' || profile.status === 'both') tags.push('study');
    if (profile.status === 'work' || profile.status === 'both') tags.push('work');
    if (profile.married === 'yes') tags.push('married');
    if (profile.married === 'no') tags.push('single');
    if (profile.kids === 'yes') tags.push('kids');
    return tags;
  }

  function whenNow(date) {
    var d = date || new Date();
    var out = [];
    var h = d.getHours();
    if (h >= 5 && h < 12) out.push('morning');
    if (h >= 20 || h < 2) out.push('night');
    if (d.getDay() === 5) out.push('friday');
    return out;
  }

  function fill(text, profile) {
    var name = (profile && profile.name ? String(profile.name).trim() : '');
    if (!name) return text.replace(/،?\s*يا \{name\}/g, '').replace(/\{name\}/g, '').replace(/\s{2,}/g, ' ').trim();
    return text.replace(/\{name\}/g, name);
  }

  /* يختار دعوة مناسبة، ويبعد عن آخر ١٠ استخدمهم */
  function pickDua(profile, history, date) {
    var tags = tagsFor(profile);
    var whens = whenNow(date);
    var recent = {};
    (history || []).slice(-10).forEach(function (h) { recent[h.id] = true; });

    var pool = DUAS.filter(function (d) {
      if (d.when && whens.indexOf(d.when) === -1) return false;
      return tags.indexOf(d.tag) !== -1;
    });
    var fresh = pool.filter(function (d) { return !recent[d.id]; });
    var list = fresh.length ? fresh : pool;
    var chosen = list[Math.floor(Math.random() * list.length)] || DUAS[0];
    return { id: chosen.id, t: fill(chosen.t, profile), en: fill(chosen.en, profile), tag: chosen.tag, when: chosen.when || null };
  }

  root.DUAS = DUAS;
  root.pickDua = pickDua;
  root.duaFill = fill;
})(typeof self !== 'undefined' ? self : window);
