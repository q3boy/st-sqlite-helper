(async () => {
  await waitGlobalInitialized('DVS');
  const dispose = await DVS.register({
    scriptId: getScriptId(),
    dvsTableOptions: { 人物: { keys: ['姓名'] }, 场景: { keys: ['编号'] }, 物品: { keys: ['名称'] } },
    narrativePrepare: ({ tables }) => tables,
    beforeGen: (_state, tables) => tables,
  });
  $(window).on('pagehide', dispose);
})();
