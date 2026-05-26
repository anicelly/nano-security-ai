function updateProposal() {
  const fields = {
    summaryClient: document.getElementById('proposalClient').value || 'Cliente selecionado',
    summaryPackage: document.getElementById('proposalPackage').value || 'Pro',
    summarySetup: document.getElementById('proposalSetup').value || 'R$ 2.500',
    summaryMonthly: document.getElementById('proposalMonthly').value || 'R$ 497/mes',
    summaryDeadline: document.getElementById('proposalDeadline').value || '7 dias'
  };

  Object.entries(fields).forEach(([id, value]) => {
    document.getElementById(id).textContent = value;
  });
}

document.getElementById('proposalForm').addEventListener('input', updateProposal);
