export default {
  mount(container, context) {
    const doc = container.ownerDocument;
    const panel = doc.createElement('div');
    panel.style.cssText = 'max-width:42rem;margin-inline:auto;padding:clamp(0.7rem,2vw,1.25rem);border:1px solid #53575c;border-radius:0.7rem;background:#24272b;color:#f2f3f4;box-sizing:border-box';
    const heading = doc.createElement('h3');
    heading.textContent = '商店购物';
    const list = doc.createElement('ul');
    list.style.cssText = 'padding:0;list-style:none;display:grid;gap:0.55rem;text-align:left';
    const summary = doc.createElement('p');
    summary.setAttribute('aria-live', 'polite');
    summary.style.cssText = 'text-align:right;font-weight:600';
    const actions = doc.createElement('div');
    actions.style.cssText = 'display:flex;justify-content:flex-end;gap:0.5rem;flex-wrap:wrap';
    const confirm = doc.createElement('button');
    confirm.className = 'menu_button';
    confirm.type = 'button';
    confirm.textContent = '确认购买';
    const cancel = doc.createElement('button');
    cancel.className = 'menu_button';
    cancel.type = 'button';
    cancel.textContent = '暂离';
    const status = doc.createElement('p');
    status.setAttribute('role', 'alert');
    const rows = [];
    const draft = context.draft.read();
    const previous = new Map(draft?.items?.map(item => [item.name, item.quantity]));
    let confirmed = draft?.confirmed;
    let pending = false;

    for (const product of context.params.products) {
      const row = doc.createElement('li');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap';
      const item = doc.createElement('label');
      item.style.cssText = 'display:flex;align-items:center;gap:0.4rem';
      const checked = doc.createElement('input');
      checked.type = 'checkbox';
      checked.checked = previous.has(product.name);
      checked.setAttribute('aria-label', '选择' + product.name);
      const title = doc.createElement('span');
      title.textContent = product.name + ' · ' + product.price + ' 元';
      item.append(checked, title);

      const count = doc.createElement('label');
      count.style.cssText = 'display:flex;align-items:center;gap:0.35rem';
      count.textContent = '数量';
      const quantity = doc.createElement('input');
      quantity.type = 'number';
      quantity.min = '1';
      quantity.step = '1';
      quantity.value = String(previous.get(product.name) ?? 1);
      quantity.disabled = !checked.checked;
      quantity.setAttribute('aria-label', product.name + '数量');
      quantity.className = 'text_pole';
      quantity.style.width = '4.5rem';
      count.append(quantity);
      checked.onchange = update;
      quantity.oninput = update;
      row.append(item, count);
      list.append(row);
      rows.push({ product, checked, quantity });
    }

    function selectedItems() {
      return rows.filter(row => row.checked.checked).map(({ product, quantity }) => ({
        name: product.name,
        price: product.price,
        quantity: quantity.valueAsNumber,
      }));
    }

    function sum(items) {
      return items.reduce((total, item) => total + item.price * item.quantity, 0);
    }

    function refresh() {
      const items = selectedItems();
      const valid = items.every(item => Number.isSafeInteger(item.quantity) && item.quantity >= 1);
      const total = sum(items);
      summary.textContent = !valid ? '请输入有效的商品数量'
        : !Number.isSafeInteger(total) ? '成交总额超出可结算范围，请减少选购数量'
        : '合计：' + total + ' 元';
      confirm.disabled = pending || !items.length || !valid || !Number.isSafeInteger(total);
      list.inert = pending || !!confirmed;
      for (const { checked, quantity } of rows) quantity.disabled = !checked.checked;
    }

    function update() {
      context.draft.write({
        stage: 'interaction',
        progress: '正在选购',
        items: rows.filter(row => row.checked.checked).map(({ product, quantity }) => ({
          name: product.name,
          quantity: quantity.value,
        })),
      });
      refresh();
    }

    confirm.onclick = async () => {
      if (pending || confirm.disabled) return;
      pending = true;
      status.textContent = '';
      refresh();
      try {
        if (!confirmed) {
          const items = selectedItems();
          const record = { items, total: sum(items) };
          const judgment = await context.judge(record);
          if (context.signal.aborted) return;
          confirmed = { record, ...judgment };
          context.draft.write({ stage: 'review', progress: '待保存订单', items, confirmed });
        }
        await context.complete(confirmed);
      } catch (error) {
        if (!context.signal.aborted) {
          status.textContent = (confirmed ? '订单保存失败，请重试保存。' : '订单判定失败，请核对金额后重试。') +
            ' ' + (error?.message ?? String(error));
        }
      } finally {
        pending = false;
        if (!context.signal.aborted) {
          confirm.textContent = confirmed ? '重试保存' : '确认购买';
          refresh();
        }
      }
    };
    cancel.onclick = () => context.cancel();
    for (const button of [confirm, cancel]) button.style.cssText = 'width:auto;min-width:max-content;white-space:nowrap;padding:0.4em 0.7em';
    actions.append(confirm, cancel);
    panel.append(heading, list, summary, actions, status);
    container.append(panel);
    refresh();
    if (confirmed) confirm.textContent = '重试保存';
    return () => panel.remove();
  },

  mountResult(container, result) {
    const doc = container.ownerDocument;
    const receipt = doc.createElement('div');
    receipt.setAttribute('aria-label', '已确认购物清单');
    const list = doc.createElement('ul');
    for (const item of result.items) {
      const line = doc.createElement('li');
      line.textContent = item.name + ' × ' + item.quantity + '（单价 ' + item.price + ' 元）';
      list.append(line);
    }
    const total = doc.createElement('p');
    total.textContent = '成交总额：' + result.total + ' 元';
    receipt.append(list, total);
    container.append(receipt);
    return () => receipt.remove();
  },

  toPrompt(result) {
    const detail = result.items.map(item => item.name + ' × ' + item.quantity).join('、');
    return '玩家已确认购买' + detail + '，成交总额 ' + result.total + ' 元。请从购买完成后接写。';
  },
};
