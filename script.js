document.addEventListener('DOMContentLoaded', () => {
    const display = document.getElementById('display');
    const formulaDisplay = document.getElementById('formula-display');
    const buttons = document.querySelectorAll('button');

    // Calculator State
    let currentFormula = ''; // The full expression string (e.g., "5*2.5+3")
    let currentDisplay = '0'; // The number currently being entered or the result
    let evaluated = false; // Flag for whether the previous button press was '='

    // Helper function to update the DOM displays
    const updateDisplay = () => {
        display.textContent = currentDisplay;
        formulaDisplay.textContent = currentFormula;
    };

    // US #15: Precision Helper
    const preciseEval = (expression) => {
        // 1. Clean up formula for evaluation
        // Replace consecutive operators (excluding the negative sign) with the last one (US #13)
        // Regex: Finds an operator, followed by zero or more non-dot/digit characters, followed by a final operator.
        // This is a simplified approach for JS eval, matching the core requirement: last operator wins.
        let sanitizedExpression = expression.replace(/([+\-*/])(?:\s*[+\-*/]){2,}/g, '$1');
        
        // Replace 'x' with '*'
        sanitizedExpression = sanitizedExpression.replace(/x/g, '*');

        // Remove a trailing operator (if not a negative sign)
        sanitizedExpression = sanitizedExpression.replace(/([+\/*])\s*$/, '');
        
        try {
            // Formula Logic evaluation
            let result = eval(sanitizedExpression);

            // US #15: Handle precision for floating point arithmetic
            if (result === Infinity || result === -Infinity) {
                return 'Error';
            }
            
            // Limit precision to 10 decimal places and then convert back to remove trailing zeros
            if (String(result).includes('.')) {
                result = parseFloat(result.toFixed(10));
            }
            
            return String(result);

        } catch (e) {
            return 'Error';
        }
    };

    // US #5, #7: Clear Handler
    const handleClear = () => {
        currentFormula = '';
        currentDisplay = '0';
        evaluated = false;
        updateDisplay();
    };

    // US #2, #8, #10: Number Handler
    const handleNumber = (value) => {
        if (evaluated) {
            // US #14: Start a new calculation immediately after '='
            currentFormula = value;
            currentDisplay = value;
            evaluated = false;
        } else if (currentDisplay.match(/[+\-*/x]/)) {
            // Start a new number after an operator
            currentDisplay = value;
            currentFormula += value;
        } else {
            // US #10: Prevent multiple leading zeros
            if (currentDisplay === '0' && value === '0') return;

            // Replace initial '0' unless it's a decimal
            if (currentDisplay === '0' && value !== '0') {
                // If replacing '0', check if it was at the end of the formula and replace it there too
                if (currentFormula.endsWith('0') && !currentFormula.match(/[+\-*/x]\s*0$/)) {
                    currentFormula = currentFormula.slice(0, -1) + value;
                } else {
                    currentFormula += value;
                }
                currentDisplay = value;
            } else {
                currentDisplay += value;
                currentFormula += value;
            }
        }
        updateDisplay();
    };

    // US #3, #13, #14: Operator Handler
    const handleOperator = (value) => {
        if (evaluated) {
            // US #14: Use the previous result as the start of a new formula
            currentFormula = currentDisplay + value;
            evaluated = false;
        } else {
            const lastChar = currentFormula.slice(-1);
            
            if (lastChar.match(/[+\-*/x]/)) {
                // US #13: Operator chaining
                if (value === '-') {
                    // Allow negative sign after any operator (e.g., 5 * - 5)
                    currentFormula += value;
                } else {
                    // If the previous character was an operator, replace it (e.g., 5 * + -> 5 +)
                    // If it was a negative sign, replace the operator *before* the negative (e.g., 5 * - / -> 5 / -)
                    currentFormula = currentFormula.replace(/[+\-*/x]-?$/, value);
                }
            } else {
                // Normal append
                currentFormula += value;
            }
        }
        
        currentDisplay = value; // Display the operator
        updateDisplay();
    };

    // US #4, #11, #12: Decimal Handler
    const handleDecimal = () => {
        if (evaluated) {
            // Start new calculation with '0.'
            currentFormula = '0.';
            currentDisplay = '0.';
            evaluated = false;
        } else if (currentDisplay.match(/[+\-*/x]/)) {
            // Start a new number '0.' after an operator
            currentDisplay = '0.';
            currentFormula += '0.';
        } else if (!currentDisplay.includes('.')) {
            // US #11: Append decimal only if one doesn't exist in the current number
            currentDisplay += '.';
            currentFormula += '.';
        }
        updateDisplay();
    };

    // US #1, #9, #15: Equals Handler
    const handleEquals = () => {
        if (evaluated || currentFormula === '') return;
        
        const result = preciseEval(currentFormula);

        if (result === 'Error') {
             currentDisplay = result;
             currentFormula = '';
        } else {
            // Update formula to show the full equation and result
            currentFormula += '=' + result;
            currentDisplay = result;
            evaluated = true;
        }
        
        updateDisplay();
    };

    // Attach Event Listeners to all buttons
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const value = button.textContent;
            
            if (button.id === 'clear') {
                handleClear();
            } else if (button.classList.contains('number')) {
                handleNumber(value);
            } else if (button.classList.contains('operator')) {
                handleOperator(value);
            } else if (button.id === 'decimal') {
                handleDecimal();
            } else if (button.id === 'equals') {
                handleEquals();
            }
        });
    });

    // Initialize display on load
    updateDisplay();
});
