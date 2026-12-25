export async function judgeInterview(context, record) {
  const questions = await context.questions(record);
  let answers;
  if (questions.length) {
    const keys = questions.map(({ id }) => id);
    const { content } = await context.requestModel({
      outputFormat: 'json_schema',
      schema: {
        type: 'object',
        required: keys,
        properties: Object.fromEntries(keys.map(id => [id, { type: 'boolean' }])),
        additionalProperties: false,
      },
      messages: [
        { role: 'system', content: '按每道问题的原文逐项核对实际录用标准和问答记录。以题目 ID 为键，返回布尔值。' },
        { role: 'user', content: JSON.stringify({ params: context.params, turns: record.turns, questions }) },
      ],
    });
    answers = JSON.parse(content);
    if (!answers || Array.isArray(answers) || Object.keys(answers).length !== keys.length ||
      keys.some(id => typeof answers[id] !== 'boolean')) {
      throw new Error('模型须按题目 ID 回答全部判据。');
    }
  }
  return context.judge(record, answers);
}

export async function requestInterviewQuestion(context, firstQuestion, answer) {
  const { content } = await context.requestModel({
    outputFormat: 'json_schema',
    schema: {
      type: 'object',
      required: ['question'],
      properties: { question: { type: 'string', minLength: 1 } },
      additionalProperties: false,
    },
    messages: [
      {
        role: 'system',
        content: '你是仓库岗位的面试官。根据第一问和应聘者的答复，追问一个核实库存的具体细节，例如先核对什么单据或怎样重新清点。不询问如何向主管汇报，不评价或替应聘者作答。返回 JSON 对象，question 只填一句中文问话。',
      },
      { role: 'user', content: JSON.stringify({ firstQuestion, answer }) },
    ],
  });
  const text = content.replace(/^\s*<!--[\s\S]*?-->/, '').trim();
  const question = text && JSON.parse(text)?.question;
  if (typeof question !== 'string' || !question.trim()) throw new Error('面试官未给出问题');
  return question.trim();
}

export default {
  mount(container, context) {
    const doc = container.ownerDocument;
    const panel = doc.createElement('div');
    panel.style.cssText = 'max-width:42rem;margin-inline:auto;padding:clamp(0.7rem,2vw,1.25rem);border:1px solid #53575c;border-radius:0.7rem;background:#24272b;color:#f2f3f4;box-sizing:border-box';
    const heading = doc.createElement('h3');
    heading.textContent = '应聘者面试';
    const transcript = doc.createElement('div');
    transcript.setAttribute('aria-live', 'polite');
    transcript.style.cssText = 'display:grid;gap:0.35rem;max-height:35vh;overflow:auto;text-align:left';
    const reply = doc.createElement('textarea');
    reply.setAttribute('aria-label', '应聘者答复');
    reply.placeholder = '填写你对面试官的答复';
    reply.className = 'text_pole';
    reply.rows = 3;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const actions = doc.createElement('div');
    actions.style.cssText = 'display:flex;justify-content:flex-end;gap:0.5rem;flex-wrap:wrap';
    const answer = doc.createElement('button');
    answer.className = 'menu_button';
    answer.type = 'button';
    answer.textContent = '提交答复';
    const finish = doc.createElement('button');
    finish.className = 'menu_button';
    finish.type = 'button';
    finish.textContent = '确认面试记录';
    const cancel = doc.createElement('button');
    cancel.className = 'menu_button';
    cancel.type = 'button';
    cancel.textContent = '暂离';
    for (const button of [answer, finish, cancel]) button.style.cssText = 'width:auto;min-width:max-content;white-space:nowrap;padding:0.4em 0.7em';
    actions.append(answer, finish, cancel);
    panel.append(heading, transcript, reply, status, actions);
    container.append(panel);

    const firstQuestion = '仓库系统显示还有库存，货架上的数量却对不上。你会怎么核实库存？';
    const draft = context.draft.read();
    const turns = draft?.turns?.map(turn => ({ ...turn })) ?? [];
    let question = draft?.question ?? firstQuestion;
    let confirmed = draft?.confirmed;
    let requesting = false;

    function saveDraft() {
      context.draft.write({
        stage: question ? 'conversation' : 'review',
        progress: question ? '已答 ' + turns.length + ' 问' : confirmed ? '待保存面试记录' : '待核对面试记录',
        question,
        turns,
        ...(confirmed && { confirmed }),
      });
    }

    function line(speaker, text) {
      const item = doc.createElement('p');
      item.style.margin = '0';
      item.textContent = speaker + '：' + text;
      transcript.append(item);
    }

    function render() {
      transcript.replaceChildren();
      for (const [index, turn] of turns.entries()) {
        line('面试官', turn.question);
        line('应聘者', turn.answer);
        if (!question && !confirmed) {
          const revise = doc.createElement('button');
          revise.className = 'menu_button';
          revise.style.cssText = 'width:auto;min-width:max-content;white-space:nowrap;padding:0.4em 0.7em';
          revise.type = 'button';
          revise.disabled = requesting;
          revise.textContent = '重答第 ' + (index + 1) + ' 问';
          revise.onclick = () => {
            question = turn.question;
            turns.splice(index);
            reply.value = turn.answer;
            status.textContent = '';
            saveDraft();
            render();
            reply.focus();
          };
          transcript.append(revise);
        }
      }
      if (question) line('面试官', question);
      reply.style.display = question ? '' : 'none';
      reply.readOnly = requesting;
      answer.style.display = question ? '' : 'none';
      answer.disabled = requesting || !reply.value.trim();
      finish.disabled = turns.length < 2 || !!question || requesting;
      finish.textContent = confirmed ? '重试保存' : '确认面试记录';
      transcript.scrollTop = transcript.scrollHeight;
    }

    reply.oninput = () => {
      answer.disabled = requesting || !reply.value.trim();
    };
    answer.onclick = async () => {
      const response = reply.value.trim();
      if (requesting || !question || !response) return;
      if (turns.length) {
        turns.push({ question, answer: response });
        question = '';
        reply.value = '';
        status.textContent = '面试官收起记录，问答结束。';
        saveDraft();
        render();
        return;
      }

      requesting = true;
      status.textContent = '面试官正在准备追问…';
      render();
      try {
        const followUp = await requestInterviewQuestion(context, firstQuestion, response);
        if (context.signal.aborted) return;
        turns.push({ question, answer: response });
        question = followUp;
        reply.value = '';
        status.textContent = '';
        saveDraft();
      } catch (error) {
        if (!context.signal.aborted)
          status.textContent = '追问生成失败，可以重新提交这条答复。 ' + (error?.message ?? String(error));
      } finally {
        requesting = false;
        if (!context.signal.aborted) {
          render();
          if (turns.length === 1) reply.focus();
        }
      }
    };
    finish.onclick = async () => {
      if (finish.disabled) return;
      requesting = true;
      status.textContent = confirmed ? '正在保存面试记录…' : '正在核对录用标准…';
      render();
      try {
        if (!confirmed) {
          const record = { turns };
          const judgment = await judgeInterview(context, record);
          if (context.signal.aborted) return;
          confirmed = { record, ...judgment };
          saveDraft();
        }
        await context.complete(confirmed);
      } catch (error) {
        if (!context.signal.aborted) {
          status.textContent = (confirmed ? '面试记录保存失败，请重试保存。' : '面试判定失败，可以重试。') +
            ' ' + (error?.message ?? String(error));
        }
      } finally {
        requesting = false;
        if (!context.signal.aborted) render();
      }
    };
    cancel.onclick = () => context.cancel();
    render();
    return () => panel.remove();
  },

  mountResult(container, result) {
    const doc = container.ownerDocument;
    const list = doc.createElement('dl');
    list.setAttribute('aria-label', '已确认面试问答');
    for (const turn of result.turns) {
      const question = doc.createElement('dt');
      question.textContent = '面试官：' + turn.question;
      const answer = doc.createElement('dd');
      answer.textContent = '应聘者：' + turn.answer;
      list.append(question, answer);
    }
    container.append(list);
    return () => list.remove();
  },

  toPrompt(result) {
    return '面试已经结束。已确认的原问答如下，请从收场之后接写：\n' +
      result.turns.map(turn => '面试官：' + turn.question + '\n应聘者：' + turn.answer).join('\n');
  },
};
