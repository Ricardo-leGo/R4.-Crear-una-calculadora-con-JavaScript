
      const botonesConfig = [
            { texto: 'C', clase: 'btn-clear', accion: () => clearAll() },
            { texto: '(', clase: 'btn-function', accion: () => appendToken('(') },
            { texto: ')', clase: 'btn-function', accion: () => appendToken(')') },
            { texto: '√', clase: 'btn-function', accion: () => appendFunction('sqrt') },

            { texto: '^', clase: 'btn-function', accion: () => appendOperator('^') },
            { texto: '/', clase: 'btn-operator', accion: () => appendOperator('/') },
            { texto: '*', clase: 'btn-operator', accion: () => appendOperator('*') },
            { texto: '-', clase: 'btn-operator', accion: () => appendOperator('-') },

            { texto: '7', clase: 'btn-number', accion: () => appendToken('7') },
            { texto: '8', clase: 'btn-number', accion: () => appendToken('8') },
            { texto: '9', clase: 'btn-number', accion: () => appendToken('9') },
            { texto: '+', clase: 'btn-operator', accion: () => appendOperator('+') },

            { texto: '4', clase: 'btn-number', accion: () => appendToken('4') },
            { texto: '5', clase: 'btn-number', accion: () => appendToken('5') },
            { texto: '6', clase: 'btn-number', accion: () => appendToken('6') },
            { texto: '.', clase: 'btn-number', accion: () => appendToken('.') },

            { texto: '1', clase: 'btn-number', accion: () => appendToken('1') },
            { texto: '2', clase: 'btn-number', accion: () => appendToken('2') },
            { texto: '3', clase: 'btn-number', accion: () => appendToken('3') },
            { texto: '0', clase: 'btn-number', accion: () => appendToken('0') },

            { texto: '=', clase: 'btn-equal', accion: () => calculateResult() }
        ];

        const contenedor = document.getElementById('grid-contenedor');
        botonesConfig.forEach(config => {
            const boton = document.createElement('button');
            boton.textContent = config.texto;
            boton.className = `btn ${config.clase}`;
            boton.addEventListener('click', config.accion);
            contenedor.appendChild(boton);
        });

        let currentExpression = ''; 
        let shouldReset = false;    

        const expressionDisplay = document.getElementById('expression');
        const resultDisplay = document.getElementById('result');
        const historyList = document.getElementById('history-list');
        const emptyMsg = document.getElementById('empty-msg');

        document.addEventListener('keydown', function(event) {
            const key = event.key;

            if (/[0-9.]/.test(key)) {
                appendToken(key);
            }
            else if (['+', '-', '*', '/', '^', '(', ')'].test(key)) {
                if (['+', '-', '*', '/', '^'].includes(key)) {
                    appendOperator(key);
                } else {
                    appendToken(key);
                }
            }
            else if (key === 'Enter' || key === '=') {
                event.preventDefault(); 
                calculateResult();
            }
            else if (key === 'Escape' || key.toLowerCase() === 'c') {
                clearAll();
            }
            else if (key === 'Backspace') {
                if (!shouldReset && currentExpression.length > 0) {
                    if (currentExpression.endsWith('sqrt(')) {
                        currentExpression = currentExpression.slice(0, -5);
                    } else {
                        currentExpression = currentExpression.slice(0, -1);
                    }
                    updateDisplay();
                }
            }
        });

        function appendToken(token) {
            if (shouldReset) {
                if (token === '(' || token === ')') currentExpression = token;
                else if (token === '.') currentExpression = '0.';
                else currentExpression = token;
                shouldReset = false;
            } else {
                currentExpression += token;
            }
            updateDisplay();
        }

        function appendOperator(op) {
            if (shouldReset) {
                let prevResult = resultDisplay.innerText;
                if (prevResult !== 'Error') currentExpression = prevResult + op;
                else currentExpression = '0' + op;
                shouldReset = false;
            } else {
                currentExpression += op;
            }
            updateDisplay();
        }

        function appendFunction(func) {
            if (shouldReset) {
                currentExpression = func + '(';
                shouldReset = false;
            } else {
                currentExpression += func + '(';
            }
            updateDisplay();
        }

        function clearAll() {
            currentExpression = '';
            expressionDisplay.innerText = '';
            resultDisplay.innerText = '0';
            shouldReset = false;
        }

        function updateDisplay() {
            let viewExpr = currentExpression
                .replace(/\*/g, ' × ')
                .replace(/\//g, ' ÷ ')
                .replace(/\^/g, ' ^ ')
                .replace(/sqrt\(/g, '√( ');
            expressionDisplay.innerText = viewExpr;
        }

function calculateResult() {
    if (!currentExpression) return;
    let parsedExpression = currentExpression.trim();
    
    try {
        parsedExpression = parsedExpression.replace(/\)\s*\(/g, ')*('); 
        parsedExpression = parsedExpression.replace(/(\d)\s*\(/g, '$1*(');
        parsedExpression = parsedExpression.replace(/\)\s*(\d)/g, ')*$1'); 

        parsedExpression = parsedExpression.replace(/sqrt\(/g, 'Math.sqrt(');
        parsedExpression = parsedExpression.replace(/\^/g, '**');

        if (/[^0-9\+\-\*\/\.\(\)\sMath\.sqrt\*\*]/.test(parsedExpression)) {
            throw new Error("Caracteres no válidos");
        }

        let evalResult = Function('"use strict"; return (' + parsedExpression + ')')();

        if (evalResult === undefined || isNaN(evalResult) || !isFinite(evalResult)) {
            throw new Error("Cálculo indefinido");
        }

        let finalResult = Number(evalResult.toFixed(8));
        finalResult = parseFloat(finalResult);

        resultDisplay.innerText = finalResult;
        addHistoryItem(currentExpression, finalResult);
        shouldReset = true;

 
        activarEfectoMatrix();

    } catch (error) {
        resultDisplay.innerText = 'Error';
        shouldReset = true;
    }
}

function addHistoryItem(expr, res) {
    if (emptyMsg) emptyMsg.style.display = 'none';

    const opciones = {
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: true,
        timeZone: 'America/Mexico_City'
    };

    const fechaFormateada = new Intl.DateTimeFormat('es-MX', opciones).format(new Date())
        .replace(' a. m.', ' a.m.')
        .replace(' p. m.', ' p.m.');

    let viewExpr = expr
        .replace(/\*/g, ' × ')
        .replace(/\//g, ' ÷ ')
        .replace(/\^/g, ' ^ ')
        .replace(/sqrt\(/g, '√( ');

    const li = document.createElement('li');
    li.className = 'history-item';
    li.innerHTML = `
        <div class="history-expr"><small>${viewExpr} = </small>  <small> ${fechaFormateada} </small></div>
        <div class="history-res">${res}</div>
    `;

    li.onclick = function() {
        currentExpression = res.toString();
        resultDisplay.innerText = res;
        expressionDisplay.innerText = '';
        shouldReset = false;
    };

    historyList.insertBefore(li, historyList.firstChild);
}

function clearHistory() {
    historyList.innerHTML = '<li class="empty-history" id="empty-msg">No hay operaciones recientes</li>';
    document.getElementById('empty-msg').style.display = 'block';
}
