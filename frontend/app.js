const REGIMES = {
  LR:  { nome: 'Lucro Real',                 cor: 'regime-LR'  },
  LP:  { nome: 'Lucro Presumido',             cor: 'regime-LP'  },
  SNC: { nome: 'Simples c/ Crédito',          cor: 'regime-SNC' },
  SNS: { nome: 'Simples s/ Crédito',          cor: 'regime-SNS' },
};

const fmtBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });
const fmtPct = v => v.toFixed(2).replace('.', ',') + '%';
const pct = id => (parseFloat(document.getElementById(id).value) || 0) / 100;
const val = id => parseFloat(document.getElementById(id).value) || 0;

function toggleDesp(mode) {
  const isPct = mode === 'pct';
  document.getElementById('desp-pct-wrap').classList.toggle('hidden', !isPct);
  document.getElementById('desp-rs-wrap').classList.toggle('hidden', isPct);
  document.getElementById('desp-pct-btn').classList.toggle('active', isPct);
  document.getElementById('desp-rs-btn').classList.toggle('active', !isPct);
  document.getElementById('desp-hint').textContent = isPct ? '(% s/ fat. total)' : '(valor fixo)';
}

function toggleAccordion(id) {
  const header = document.querySelector(`#acc-${id} .accordion-header`);
  const body   = document.getElementById(`body-${id}`);
  header.classList.toggle('open');
  body.classList.toggle('open');
}

function expandAll() {
  ['empresa','reforma','lr','lp','snc','sns'].forEach(id => {
    document.querySelector(`#acc-${id} .accordion-header`).classList.add('open');
    document.getElementById(`body-${id}`).classList.add('open');
  });
}

function collapseAll() {
  ['empresa','reforma','lr','lp','snc','sns'].forEach(id => {
    document.querySelector(`#acc-${id} .accordion-header`).classList.remove('open');
    document.getElementById(`body-${id}`).classList.remove('open');
  });
}

function collectInput() {
  const despPctMode = document.getElementById('desp-pct-wrap').classList.contains('hidden') === false;
  return {
    fatProduto: val('fatProduto'),
    fatServico: val('fatServico'),
    pctCmv:     pct('pctCmv'),
    pctCsv:     pct('pctCsv'),
    pctDespesas:    despPctMode ? pct('pctDespesas') : 0,
    valorDespesas:  despPctMode ? null : val('valorDespesas'),
    pctDirCredito:  pct('pctDirCredito'),

    aliqIbsCbs:          pct('aliqIbsCbs'),
    aliqExtintosServDesp: pct('aliqExtintosServDesp'),
    aliqExtitosCmv:       pct('aliqExtitosCmv'),

    lrAliqExtintosReceita: pct('lrAliqExtintosReceita'),
    lrAliqIrpjCsll:        pct('lrAliqIrpjCsll'),

    lpAliqExtintosReceita: pct('lpAliqExtintosReceita'),
    lpPctPresuncaoProd:    pct('lpPctPresuncaoProd'),
    lpPctPresuncaoServ:    pct('lpPctPresuncaoServ'),
    lpAliqIrpj:            pct('lpAliqIrpj'),
    lpAliqCsll:            pct('lpAliqCsll'),

    snAliqExtintosReceita: pct('snAliqExtintosReceita'),
    snAliqIrpjDas:         pct('snAliqIrpjDas'),
    snAliqCsllDas:         pct('snAliqCsllDas'),
    snAliqCppDas:          pct('snAliqCppDas'),

    snsAliqExtintosReceita: pct('snsAliqExtintosReceita'),
    snsAliqIbsCbsDas:       pct('snsAliqIbsCbsDas'),
    snsAliqIbsCbsCompras:   pct('snsAliqIbsCbsCompras'),
    snsAliqIrpjDas:         pct('snsAliqIrpjDas'),
    snsAliqCsllDas:         pct('snsAliqCsllDas'),
  };
}

async function simular() {
  const alertEl = document.getElementById('alert-global');
  alertEl.innerHTML = '';

  const fat = (parseFloat(document.getElementById('fatProduto').value) || 0)
            + (parseFloat(document.getElementById('fatServico').value) || 0);
  if (fat <= 0) {
    alertEl.innerHTML = '<div class="alert alert-warning">Informe pelo menos um valor de faturamento.</div>';
    return;
  }

  const btns = [document.getElementById('btn-simular'), document.getElementById('btn-simular2')];
  btns.forEach(b => { b.disabled = true; b.innerHTML = '<span class="spinner"></span> Calculando…'; });

  try {
    const body = collectInput();
    const res = await authFetch(`${API}/api/simular`, {
      method: 'POST',
      body: JSON.stringify(body)
    });
    if (!res) return;
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      alertEl.innerHTML = `<div class="alert alert-error">${d.erro || 'Erro ao calcular. Verifique os dados.'}</div>`;
      return;
    }
    const data = await res.json();
    renderResultados(data);
  } catch {
    alertEl.innerHTML = '<div class="alert alert-error">Não foi possível conectar ao servidor.</div>';
  } finally {
    btns.forEach(b => {
      b.disabled = false;
      b.innerHTML = b.id === 'btn-simular'
        ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15"><polygon points="5 3 19 12 5 21 5 3"/></svg> Simular'
        : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><polygon points="5 3 19 12 5 21 5 3"/></svg> Calcular Simulação';
    });
  }
}

function renderResultados(data) {
  const empresa  = (document.getElementById('nomeEmpresa').value || '').trim() || '(não informado)';
  const fatProd  = parseFloat(document.getElementById('fatProduto').value) || 0;
  const fatServ  = parseFloat(document.getElementById('fatServico').value) || 0;
  const fatTotal = fatProd + fatServ;

  const despPctMode = !document.getElementById('desp-pct-wrap').classList.contains('hidden');
  const despStr = despPctMode
    ? fmtPct(parseFloat(document.getElementById('pctDespesas').value) || 0)
    : fmtBRL.format(parseFloat(document.getElementById('valorDespesas').value) || 0);

  document.getElementById('print-empresa').textContent  = empresa;
  document.getElementById('print-fat-prod').textContent = fmtBRL.format(fatProd);
  document.getElementById('print-fat-serv').textContent = fmtBRL.format(fatServ);
  document.getElementById('print-fat').textContent      = fmtBRL.format(fatTotal);
  document.getElementById('print-cmv').textContent      = fmtPct(parseFloat(document.getElementById('pctCmv').value) || 0);
  document.getElementById('print-csv').textContent      = fmtPct(parseFloat(document.getElementById('pctCsv').value) || 0);
  document.getElementById('print-desp').textContent     = despStr;
  document.getElementById('print-cred').textContent     = fmtPct(parseFloat(document.getElementById('pctDirCredito').value) || 0);
  document.getElementById('print-data').textContent     = new Date().toLocaleDateString('pt-BR');

  document.getElementById('resultados').classList.remove('hidden');
  renderResumo(data.resumo);
  renderDREs(data.regimes);
  document.getElementById('resultados').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderResumo(resumo) {
  const minImpostos = Math.min(...resumo.map(r => r.totalImpostosDepois));
  const maxLucro    = Math.max(...resumo.map(r => r.lucroLiquidoDepois));

  const rows = resumo.map(r => {
    const isBestImp = r.totalImpostosDepois === minImpostos;
    const isBestLL  = r.lucroLiquidoDepois  === maxLucro;
    const cls = isBestImp ? 'row-best-impostos' : (isBestLL ? 'row-best-lucro' : '');
    const varImp = r.variacaoImpostos;
    const varLL  = r.variacaoLucro;
    return `<tr class="${cls}">
      <td><span class="regime-tag ${REGIMES[r.regime]?.cor || ''}">${r.regime}</span> ${REGIMES[r.regime]?.nome || r.regime}</td>
      <td class="td-num">${fmtBRL.format(r.totalImpostosAntes)}</td>
      <td class="td-num">${fmtBRL.format(r.totalImpostosDepois)}</td>
      <td class="td-num ${varImp < 0 ? 'var-tax-down' : 'var-tax-up'}">${varImp < 0 ? '↓ ' : '↑ '}${fmtBRL.format(Math.abs(varImp))}</td>
      <td class="td-num">${fmtBRL.format(r.lucroLiquidoAntes)}</td>
      <td class="td-num">${fmtBRL.format(r.lucroLiquidoDepois)}</td>
      <td class="td-num ${varLL >= 0 ? 'var-profit-up' : 'var-profit-down'}">${varLL >= 0 ? '↑ ' : '↓ '}${fmtBRL.format(Math.abs(varLL))}</td>
    </tr>`;
  }).join('');

  document.getElementById('tabela-resumo').innerHTML = `
    <thead>
      <tr>
        <th>Regime</th>
        <th class="th-right">Impostos Antes</th>
        <th class="th-right">Impostos Depois</th>
        <th class="th-right">Variação Impostos</th>
        <th class="th-right">Lucro Liq. Antes</th>
        <th class="th-right">Lucro Liq. Depois</th>
        <th class="th-right">Variação Lucro</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>`;
}

function renderDREs(regimes) {
  const container = document.getElementById('dre-container');
  container.innerHTML = regimes.map(r => {
    const info = REGIMES[r.regime] || { nome: r.regime, cor: '' };
    const linhas = r.dre.map((l, i) => {
      const isProfit = l.descricao.toLowerCase().includes('lucro líquido');
      const isTotal  = l.descricao.startsWith('(=)');
      const rowCls   = isProfit ? 'dre-row-profit' : (isTotal ? 'dre-row-total' : '');
      const varVal   = l.valorDepois - l.valorAntes;
      const varCls   = varVal < 0 ? 'var-down' : (varVal > 0 ? 'var-up' : '');
      return `<tr class="${rowCls}">
        <td class="td-mono" style="font-size:.8rem">${l.descricao}</td>
        <td class="td-num" style="font-size:.8rem">${fmtBRL.format(l.valorAntes)}</td>
        <td class="td-num text-secondary" style="font-size:.75rem">${fmtPct(l.pctAntes)}</td>
        <td class="td-num" style="font-size:.8rem">${fmtBRL.format(l.valorDepois)}</td>
        <td class="td-num text-secondary" style="font-size:.75rem">${fmtPct(l.pctDepois)}</td>
        <td class="td-num ${varCls}" style="font-size:.8rem">${varVal !== 0 ? (varVal > 0 ? '+' : '') + fmtBRL.format(varVal) : '—'}</td>
      </tr>`;
    }).join('');

    return `<div class="dre-card">
      <div class="dre-card-header">
        <span class="regime-tag ${info.cor}">${r.regime}</span>
        <span class="dre-card-title">${info.nome}</span>
      </div>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Linha DRE</th>
              <th class="th-right">Antes R$</th>
              <th class="th-right">%</th>
              <th class="th-right">Depois R$</th>
              <th class="th-right">%</th>
              <th class="th-right">Variação R$</th>
            </tr>
          </thead>
          <tbody>${linhas}</tbody>
        </table>
      </div>
    </div>`;
  }).join('');
}
