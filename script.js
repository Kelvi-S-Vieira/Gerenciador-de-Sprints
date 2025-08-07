// script.js

const form = document.getElementById('sprintForm');
const sprintList = document.getElementById('sprintList');
const filterStatus = document.getElementById('filterStatus');
const exportBtn = document.getElementById('exportBtn');

function loadSprints() {
  return JSON.parse(localStorage.getItem('sprints')) || [];
}

function saveSprints(sprints) {
  localStorage.setItem('sprints', JSON.stringify(sprints));
}

function renderSprints(filter = '') {
  const sprints = loadSprints();
  const filtered = filter ? sprints.filter(s => s.status === filter) : sprints;

  if (filtered.length === 0) {
    sprintList.innerHTML = '<p>Nenhum sprint encontrado.</p>';
    return;
  }

  let tableHTML = `
    <table>
      <thead>
        <tr>
          <th>Nome</th>
          <th>Período</th>
          <th>Status</th>
          <th>Impacto</th>
          <th>Evolução</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
  `;

  filtered.forEach((sprint, index) => {
    tableHTML += `
      <tr>
        <td contenteditable="true" data-index="${index}" data-field="name">${sprint.name}</td>
        <td contenteditable="true" data-index="${index}" data-field="dueDate">${sprint.dueDate}</td>
        <td>
          <select data-index="${index}" data-field="status">
            <option value="Em andamento" ${sprint.status === 'Em andamento' ? 'selected' : ''}>Em andamento</option>
            <option value="Concluído" ${sprint.status === 'Concluído' ? 'selected' : ''}>Concluído</option>
            <option value="Pendente" ${sprint.status === 'Pendente' ? 'selected' : ''}>Pendente</option>
          </select>
        </td>
        <td contenteditable="true" data-index="${index}" data-field="impacto">${sprint.impacto}</td>
        <td contenteditable="true" data-index="${index}" data-field="evolucao">${sprint.evolucao}</td>
        <td><button data-index="${index}" class="deleteBtn">Excluir</button></td>
      </tr>
    `;
  });

  tableHTML += '</tbody></table>';
  sprintList.innerHTML = tableHTML;

  addInlineEditEvents();
  addDeleteEvents();
}

function addInlineEditEvents() {
  const editableCells = sprintList.querySelectorAll('td[contenteditable="true"]');
  editableCells.forEach(cell => {
    cell.addEventListener('blur', (e) => {
      const index = e.target.dataset.index;
      const field = e.target.dataset.field;
      const sprints = loadSprints();
      sprints[index][field] = e.target.textContent.trim();
      saveSprints(sprints);
      renderSprints(filterStatus.value);
    });
  });

  const selects = sprintList.querySelectorAll('select');
  selects.forEach(select => {
    select.addEventListener('change', (e) => {
      const index = e.target.dataset.index;
      const field = e.target.dataset.field;
      const sprints = loadSprints();
      sprints[index][field] = e.target.value;
      saveSprints(sprints);
      renderSprints(filterStatus.value);
    });
  });
}

function addDeleteEvents() {
  const deleteButtons = sprintList.querySelectorAll('.deleteBtn');
  deleteButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = e.target.dataset.index;
      const sprints = loadSprints();
      sprints.splice(index, 1);
      saveSprints(sprints);
      renderSprints(filterStatus.value);
    });
  });
}

form.addEventListener('submit', e => {
  e.preventDefault();

  const name = document.getElementById('nomeSprint').value.trim();
  const dataInicio = document.getElementById('dataInicio').value.trim();
  const dataFim = document.getElementById('dataFim').value.trim();
  const status = document.getElementById('status').value;
  const impacto = document.getElementById('impacto').value.trim();
  const evolucao = document.getElementById('evolucao').value.trim();

  if (!name || !dataInicio || !dataFim || !impacto || !evolucao) {
    alert('Por favor, preencha todos os campos.');
    return;
  }

  addSprint(name, `${dataInicio} até ${dataFim}`, status, impacto, evolucao);

  form.reset();
});

function addSprint(name, dueDate, status, impacto, evolucao) {
  const sprints = loadSprints();
  sprints.push({ name, dueDate, status, impacto, evolucao });
  saveSprints(sprints);
  renderSprints(filterStatus.value);
}

filterStatus.addEventListener('change', () => {
  renderSprints(filterStatus.value);
});

exportBtn.addEventListener('click', () => {
  const sprints = loadSprints();
  if (sprints.length === 0) {
    alert('Nenhum sprint para exportar.');
    return;
  }

  let csvContent = 'Nome,Período,Status,Impacto,Evolução\n';
  sprints.forEach(sprint => {
    csvContent += `"${sprint.name}","${sprint.dueDate}","${sprint.status}","${sprint.impacto}","${sprint.evolucao}"\n`;
  });

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'sprints.csv';
  link.click();
  URL.revokeObjectURL(link.href);
});

// Inicializa a lista na abertura da página
renderSprints();
