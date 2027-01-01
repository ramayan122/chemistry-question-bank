(() => {
  const chapters = Array.isArray(window.CHEMISTRY_DATA) ? window.CHEMISTRY_DATA : [];
  const chapterFilter = document.getElementById('chapter-filter');
  const questionSearch = document.getElementById('question-search');
  const questionList = document.getElementById('question-list');
  const questionCount = document.getElementById('question-count');
  const noMatches = document.getElementById('no-matches');
  const numberAr = value => new Intl.NumberFormat('ar-SA').format(value);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function normalize(value) {
    return String(value || '').trim().toLowerCase()
      .replace(/[\u064b-\u065f\u0670]/g, '')
      .replace(/\s+/g, ' ');
  }

  function populateChapterFilter() {
    chapterFilter.insertAdjacentHTML('beforeend', chapters.map((chapter, index) =>
      `<option value="${safe(chapter.id)}">الفصل ${numberAr(index + 1)} · ${safe(chapter.title)}</option>`
    ).join(''));
  }

  function questionCard(question, chapter, chapterIndex, questionIndex) {
    const id = question.id || `${chapter.id}-q${questionIndex + 1}`;
    const needsReview = question.status === 'مراجعة';
    const options = Array.isArray(question.options) ? question.options : [];
    const optionsHtml = options.length
      ? `<ol class="question-options">${options.map(option => `<li>${safe(option)}</li>`).join('')}</ol>`
      : '';
    const answerHtml = needsReview
      ? `<div class="review-note"><strong>تحتاج مراجعة</strong><p>${safe(question.unresolved_note || question.explanation || 'تعذر حسم السؤال من الملف المتاح؛ لا نعتمد له إجابة بالتخمين.')}</p></div>`
      : `<details class="answer-details"><summary>الإجابة والتعزيز</summary><div class="answer-content"><p><strong>الإجابة الصحيحة:</strong> ${safe(question.answer)}</p><p><strong>التعزيز:</strong> ${safe(question.explanation)}</p></div></details>`;
    const page = question.source_page && question.source_page !== 'غير محدد'
      ? `#page=${encodeURIComponent(question.source_page)}` : '';
    const source = chapter.pdf
      ? `<a class="source-link" href="${safe(chapter.pdf)}${page}" target="_blank" rel="noopener">المصدر · صفحة ${safe(question.source_page || 'غير محددة')}</a>`
      : '';
    const chapterLabel = `الفصل ${numberAr(chapterIndex + 1)} · ${chapter.title}`;
    const searchableText = normalize(`${question.prompt || ''} ${chapter.title || ''} ${question.type || ''}`);

    return `<article class="question-card${needsReview ? ' review' : ''}" data-question-card data-search="${safe(searchableText)}">
      <div class="question-meta"><span class="question-number">السؤال ${numberAr(questionIndex + 1)}</span><span class="type-label">${safe(question.type || 'سؤال')}</span>${needsReview ? '<span class="review-label">تحتاج مراجعة</span>' : ''}</div>
      <h3>${safe(question.prompt)}</h3>
      ${optionsHtml}
      <div class="card-footer">${answerHtml}${source}</div>
      <span class="visually-hidden">${safe(chapterLabel)}</span>
    </article>`;
  }

  function renderQuestionBank() {
    const selectedId = chapterFilter.value;
    const term = normalize(questionSearch.value);
    const visibleChapters = chapters.filter(chapter => selectedId === 'all' || chapter.id === selectedId);
    let totalVisible = 0;

    questionList.innerHTML = visibleChapters.map(chapter => {
      const chapterIndex = chapters.indexOf(chapter);
      const allQuestions = Array.isArray(chapter.questions) ? chapter.questions : [];
      const matchingQuestions = allQuestions
        .map((question, questionIndex) => ({ question, questionIndex }))
        .filter(({ question }) => !term || normalize(`${question.prompt || ''} ${chapter.title || ''} ${question.type || ''}`).includes(term));

      totalVisible += matchingQuestions.length;
      if (!matchingQuestions.length) return '';

      const cards = matchingQuestions.map(({ question, questionIndex }) =>
        questionCard(question, chapter, chapterIndex, questionIndex)
      ).join('');
      const heading = selectedId === 'all'
        ? `<div class="chapter-heading"><div><span>الفصل ${numberAr(chapterIndex + 1)}</span><h2>${safe(chapter.title)}</h2></div><small>${numberAr(matchingQuestions.length)} سؤالًا</small></div>`
        : '';
      return `<section class="chapter-group">${heading}<div class="chapter-questions">${cards}</div></section>`;
    }).join('');

    questionCount.textContent = `يعرض ${numberAr(totalVisible)} سؤالًا`;
    noMatches.hidden = totalVisible > 0;
  }

  chapterFilter.addEventListener('change', renderQuestionBank);
  questionSearch.addEventListener('input', renderQuestionBank);
  populateChapterFilter();
  renderQuestionBank();
})();
