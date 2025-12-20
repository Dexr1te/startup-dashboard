
$(document).ready(async function() {
    const product = JSON.parse(localStorage.getItem('product'));

  // ===== Features Progress =====
  const progressPercent = product.totalFeatures > 0 
    ? Math.round((product.completedFeatures / product.totalFeatures) * 100) 
    : 0;

  $('#completedFeatures').text(product.completedFeatures);
  $('#totalFeatures').text(product.totalFeatures);
  $('#featuresProgress').css('width', progressPercent + '%');
  $('#progressPercentage').text(progressPercent + '%');

  // ===== Features List (Visual Only) =====
  const featuresContainer = $('.features-container');
  if(featuresContainer.length){
    featuresContainer.empty();
    product.tasks.forEach(task => {
      const priorityColor = getPriorityColor(task.priority);
      featuresContainer.append(`
        <div class="bg-gray-600 rounded-lg p-2 text-gray-100 flex justify-between items-center">
          <span>${task.title}</span>
          <span class="text-xs ${priorityColor} px-2 py-0.5 rounded-full capitalize">${task.priority}</span>
        </div>
      `);
    });
  }

  // ===== Team Tasks =====
  const taskList = $('#taskList');
  taskList.empty();
  let totalTasks = 0, inProgress = 0, completed = 0;

  product.tasks.forEach(task => {
    totalTasks++;
    if(task.status === 'inProgress') inProgress++;
    if(task.status === 'completed') completed++;

    const priorityColor = getPriorityColor(task.priority);
    taskList.append(`
      <div class="bg-gray-600 rounded-lg p-2 text-gray-100 flex justify-between items-center">
        <span>${task.title}</span>
        <span class="text-xs ${priorityColor} px-2 py-0.5 rounded-full capitalize">${task.priority}</span>
      </div>
    `);
  });

  $('#totalTasks').text(totalTasks);
  $('#inProgressTasks').text(inProgress);
  $('#completedTasks').text(completed);

});

// Функция для определения цвета приоритета
function getPriorityColor(priority) {
  switch(priority) {
    case 'low': return 'bg-blue-500';
    case 'medium': return 'bg-yellow-400';
    case 'high': return 'bg-red-500';
    default: return 'bg-gray-400';
  }
}
